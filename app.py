import json
import os
import re
import secrets
import ssl
import threading
import urllib.error
import urllib.request
from datetime import datetime, timezone
from functools import wraps
from pathlib import Path

from flask import Flask, jsonify, redirect, render_template, request, session, url_for
from werkzeug.security import check_password_hash, generate_password_hash

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = Path(os.environ.get("DATA_DIR", BASE_DIR / "data"))
DATA_DIR.mkdir(parents=True, exist_ok=True)
USERS_FILE = DATA_DIR / "users.json"
SECRET_KEY_FILE = DATA_DIR / ".secret_key"
USERS_LOCK = threading.Lock()

app = Flask(__name__)
app.config.update(
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE="Lax",
)


def migrate_legacy():
    legacy_users = BASE_DIR / "users.json"
    if legacy_users.exists() and not USERS_FILE.exists():
        USERS_FILE.write_bytes(legacy_users.read_bytes())
    legacy_key = BASE_DIR / ".secret_key"
    if legacy_key.exists() and not SECRET_KEY_FILE.exists():
        SECRET_KEY_FILE.write_bytes(legacy_key.read_bytes())
        try:
            os.chmod(SECRET_KEY_FILE, 0o600)
        except OSError:
            pass


def load_secret_key():
    env_key = os.environ.get("SECRET_KEY")
    if env_key:
        return env_key
    if SECRET_KEY_FILE.exists():
        with SECRET_KEY_FILE.open("r", encoding="utf-8") as handle:
            key = handle.read().strip()
            if key:
                return key
    key = secrets.token_hex(32)
    with SECRET_KEY_FILE.open("w", encoding="utf-8") as handle:
        handle.write(key)
    try:
        os.chmod(SECRET_KEY_FILE, 0o600)
    except OSError:
        pass
    return key


migrate_legacy()
app.secret_key = load_secret_key()


def load_users():
    if not USERS_FILE.exists():
        return {}
    try:
        with USERS_FILE.open("r", encoding="utf-8") as handle:
            data = json.load(handle)
    except (OSError, json.JSONDecodeError):
        return {}
    users = data.get("users") if isinstance(data, dict) else None
    return users if isinstance(users, dict) else {}


def save_users(users):
    temp_file = Path(f"{USERS_FILE}.{os.getpid()}.{threading.get_ident()}.tmp")
    try:
        with temp_file.open("w", encoding="utf-8") as handle:
            json.dump({"users": users}, handle, ensure_ascii=False, indent=2)
            handle.flush()
            os.fsync(handle.fileno())
        os.replace(temp_file, USERS_FILE)
    finally:
        if temp_file.exists():
            try:
                temp_file.unlink()
            except OSError:
                pass
    try:
        os.chmod(USERS_FILE, 0o600)
    except OSError:
        pass


def normalize_progress(record):
    progress = record.get("progress") if isinstance(record, dict) else None
    if not isinstance(progress, dict):
        progress = {}
    level = progress.get("level", 1)
    if not isinstance(level, int):
        level = 1
    level = max(1, min(MAX_LEVEL, level))
    passed_sets = progress.get("passed_sets", 0)
    if not isinstance(passed_sets, int):
        passed_sets = 0
    passed_sets = max(0, passed_sets)
    total_passed_sets = progress.get("total_passed_sets", 0)
    if not isinstance(total_passed_sets, int):
        total_passed_sets = 0
    total_passed_sets = max(0, total_passed_sets)
    attempts = progress.get("attempts", 0)
    if not isinstance(attempts, int):
        attempts = 0
    best_score = progress.get("best_score", 0)
    if not isinstance(best_score, int):
        best_score = 0
    return {
        "level": level,
        "passed_sets": passed_sets,
        "total_passed_sets": total_passed_sets,
        "attempts": max(0, attempts),
        "best_score": max(0, min(SET_SIZE, best_score)),
    }


def progress_payload(record, admin_unlocked=False):
    progress = normalize_progress(record)
    universe_unlocked = bool(admin_unlocked or progress["level"] >= MAX_LEVEL)
    return {
        **progress,
        "level_name": LEVEL_NAMES.get(progress["level"], "太阳系探索者"),
        "max_level": MAX_LEVEL,
        "sets_per_level": SETS_PER_LEVEL,
        "set_size": SET_SIZE,
        "pass_score": PASS_SCORE,
        "universe_unlocked": universe_unlocked,
        "admin_unlocked": bool(admin_unlocked),
    }


def login_required(view):
    @wraps(view)
    def wrapped(*args, **kwargs):
        if "user_key" not in session:
            if request.path.startswith("/api/"):
                return jsonify({"error": "请先登录"}), 401
            return redirect(url_for("login"))
        return view(*args, **kwargs)

    return wrapped

DEEPSEEK_API_URL = "https://api.deepseek.com/chat/completions"
DEEPSEEK_API_KEY = os.environ.get("DEEPSEEK_API_KEY", "")
DEEPSEEK_MODEL = os.environ.get("DEEPSEEK_MODEL", "deepseek-v4-flash")

MAX_LEVEL = 3
SETS_PER_LEVEL = 5
SET_SIZE = 10
PASS_SCORE = 7
LEVEL_NAMES = {
    1: "太阳系探索者",
    2: "星际探索者",
    3: "宇宙领航员",
}
ADMIN_UNLOCK_PASSWORD = os.environ.get("ADMIN_UNLOCK_PASSWORD", "771220")
DEFAULT_PROGRESS = {
    "level": 1,
    "passed_sets": 0,
    "total_passed_sets": 0,
    "attempts": 0,
    "best_score": 0,
}


def build_ssl_context():
    for path in ("/etc/ssl/cert.pem", "/private/etc/ssl/cert.pem"):
        if os.path.exists(path):
            return ssl.create_default_context(cafile=path)
    return ssl.create_default_context()


SSL_CONTEXT = build_ssl_context()

SYSTEM_PROMPT = (
    "你是一个知识渊博、表达清晰的中文 AI 助手。"
    "你可以回答任何领域的问题，不限于天文。"
    "回答要求：直接、准确、条理清楚；需要时用分点；避免冗长套话。"
)

QUIZ_SYSTEM_PROMPT = (
    "你是一名严谨的中文知识问答出题老师。"
    "请围绕用户给出的主题，出一道四选一单选题，适合对天文和科学感兴趣的普通读者。"
    "题目必须有明确且唯一的正确答案，不要出有争议的题。"
    "只输出一个 JSON 对象，不要输出 Markdown 代码块或任何额外文字。"
    'JSON 结构：{"question":"题干","options":["选项A","选项B","选项C","选项D"],'
    '"answer":0,"explanation":"40字以内的解释"}。'
    "answer 是正确选项从 0 开始的序号。"
)


def call_model(messages, max_tokens=1600, temperature=0.7):
    if not DEEPSEEK_API_KEY:
        return None, "未配置 DEEPSEEK_API_KEY 环境变量，AI 功能暂不可用"
    body = {
        "model": DEEPSEEK_MODEL,
        "messages": messages,
        "temperature": temperature,
        "max_tokens": max_tokens,
        "stream": False,
    }

    req = urllib.request.Request(
        DEEPSEEK_API_URL,
        data=json.dumps(body).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {DEEPSEEK_API_KEY}",
        },
        method="POST",
    )

    try:
        with urllib.request.urlopen(req, timeout=60, context=SSL_CONTEXT) as resp:
            result = json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", "ignore")[:300]
        return None, f"模型接口返回错误：{exc.code} {detail}"
    except Exception as exc:
        return None, f"请求模型失败：{exc}"

    try:
        message = result["choices"][0]["message"]
        reply = (message.get("content") or "").strip()
        if not reply:
            reply = (message.get("reasoning_content") or "").strip()
    except (KeyError, IndexError, TypeError):
        return None, "模型返回格式异常"

    if not reply:
        return None, "模型没有返回内容，请重试"

    return reply, None


@app.get("/healthz")
def healthz():
    return "ok", 200


@app.route("/login")
def login():
    if "user_key" in session:
        return redirect(url_for("index"))
    return render_template("login.html")


@app.route("/api/auth/register", methods=["POST"])
def register():
    payload = request.get_json(silent=True) or {}
    username = str(payload.get("username") or "").strip()
    password = str(payload.get("password") or "")

    if not re.fullmatch(r"[A-Za-z0-9_\u4e00-\u9fff]{2,20}", username):
        return jsonify({"error": "用户名需为 2-20 位字母、数字、下划线或中文"}), 400
    if len(password) < 6 or len(password) > 72:
        return jsonify({"error": "密码长度需为 6-72 位"}), 400

    password_hash = generate_password_hash(password)
    with USERS_LOCK:
        users = load_users()
        key = username.casefold()
        if key in users:
            return jsonify({"error": "这个用户名已经被注册了"}), 409

        users[key] = {
            "display_name": username,
            "password_hash": password_hash,
            "created_at": datetime.now(timezone.utc).isoformat(),
            "progress": dict(DEFAULT_PROGRESS),
        }
        save_users(users)

    session.clear()
    session["user_key"] = key
    session["username"] = username
    return jsonify({"ok": True, "username": username})


@app.route("/api/auth/login", methods=["POST"])
def login_api():
    payload = request.get_json(silent=True) or {}
    username = str(payload.get("username") or "").strip()
    password = str(payload.get("password") or "")

    if not username or not password:
        return jsonify({"error": "请输入用户名和密码"}), 400

    users = load_users()
    key = username.casefold()
    record = users.get(key)
    if not record or not check_password_hash(record.get("password_hash", ""), password):
        return jsonify({"error": "用户名或密码错误"}), 401

    display_name = record.get("display_name") or username
    session.clear()
    session["user_key"] = key
    session["username"] = display_name
    return jsonify({"ok": True, "username": display_name})


@app.route("/api/auth/logout", methods=["POST"])
def logout():
    session.clear()
    return jsonify({"ok": True})


@app.route("/api/auth/me")
def current_user():
    if "user_key" not in session:
        return jsonify({"error": "未登录"}), 401
    return jsonify({"username": session.get("username", "")})


@app.route("/api/progress")
@login_required
def get_progress():
    users = load_users()
    record = users.get(session["user_key"], {})
    return jsonify(progress_payload(record, session.get("admin_unlocked", False)))


@app.route("/api/progress/complete-set", methods=["POST"])
@login_required
def complete_set():
    payload = request.get_json(silent=True) or {}
    score = payload.get("score")
    total = payload.get("total")

    if (
        isinstance(score, bool)
        or not isinstance(score, int)
        or isinstance(total, bool)
        or not isinstance(total, int)
        or total != SET_SIZE
        or not 0 <= score <= SET_SIZE
    ):
        return jsonify({"error": "成绩数据无效"}), 400

    with USERS_LOCK:
        users = load_users()
        record = users.get(session["user_key"])
        if not record:
            return jsonify({"error": "用户不存在，请重新登录"}), 404

        progress = normalize_progress(record)
        passed = score >= PASS_SCORE
        leveled_up = False

        progress["attempts"] += 1
        progress["best_score"] = max(progress["best_score"], score)

        if passed:
            progress["total_passed_sets"] += 1
            progress["passed_sets"] += 1
            if progress["level"] < MAX_LEVEL and progress["passed_sets"] >= SETS_PER_LEVEL:
                progress["level"] += 1
                progress["passed_sets"] = 0
                leveled_up = True

        record["progress"] = progress
        users[session["user_key"]] = record
        save_users(users)

    result = progress_payload(record, session.get("admin_unlocked", False))
    result.update(
        {
            "passed": passed,
            "score": score,
            "total": total,
            "leveled_up": leveled_up,
        }
    )
    return jsonify(result)


@app.route("/api/auth/admin-unlock", methods=["POST"])
@login_required
def admin_unlock():
    payload = request.get_json(silent=True) or {}
    password = str(payload.get("password") or "")
    if not secrets.compare_digest(password.encode("utf-8"), ADMIN_UNLOCK_PASSWORD.encode("utf-8")):
        return jsonify({"error": "密钥错误"}), 403

    session["admin_unlocked"] = True
    users = load_users()
    record = users.get(session["user_key"], {})
    return jsonify(progress_payload(record, True))


@app.route("/")
@login_required
def index():
    return render_template("index.html", username=session.get("username", ""))


@app.route("/api/chat", methods=["POST"])
@login_required
def chat():
    payload = request.get_json(silent=True) or {}
    history = payload.get("messages")

    if not isinstance(history, list) or not history:
        return jsonify({"error": "缺少 messages"}), 400

    cleaned = []
    for item in history[-12:]:
        if not isinstance(item, dict):
            continue
        role = item.get("role")
        content = item.get("content")
        if role not in ("user", "assistant") or not isinstance(content, str):
            continue
        content = content.strip()
        if not content:
            continue
        cleaned.append({"role": role, "content": content[:4000]})

    if not cleaned or cleaned[-1]["role"] != "user":
        return jsonify({"error": "最后一条消息必须来自用户"}), 400

    reply, error = call_model(
        [{"role": "system", "content": SYSTEM_PROMPT}] + cleaned
    )
    if error:
        return jsonify({"error": error}), 502

    return jsonify({"reply": reply})


@app.route("/api/quiz", methods=["POST"])
@login_required
def quiz():
    payload = request.get_json(silent=True) or {}
    topic = str(payload.get("topic") or "太阳").strip()[:40] or "太阳"
    previous = str(payload.get("previous") or "").strip()[:300]

    instruction = (
        f"主题：{topic}。请围绕这个主题出一道四选一的科学知识单选题。"
        "题目要具体、可验证，不要问主观感受。"
    )
    if previous:
        instruction += f"不要与上一题重复，请换一个知识点。上一题：{previous}"

    reply, error = call_model(
        [
            {"role": "system", "content": QUIZ_SYSTEM_PROMPT},
            {"role": "user", "content": instruction},
        ],
        max_tokens=2000,
        temperature=0.8,
    )
    if error:
        return jsonify({"error": error}), 502

    match = re.search(r"\{.*\}", reply, re.S)
    if not match:
        return jsonify({"error": "题目解析失败，请再点一次在线生成"}), 502

    try:
        data = json.loads(match.group(0))
    except json.JSONDecodeError:
        return jsonify({"error": "题目解析失败，请再点一次在线生成"}), 502

    question = str(data.get("question") or "").strip()[:400]
    explanation = str(data.get("explanation") or "").strip()[:500]
    raw_options = data.get("options")

    if not question or not isinstance(raw_options, list):
        return jsonify({"error": "题目内容不完整，请再试一次"}), 502

    options = [str(item).strip()[:160] for item in raw_options if str(item).strip()]
    if len(options) != 4:
        return jsonify({"error": "题目选项数量异常，请再试一次"}), 502

    answer = data.get("answer")
    if isinstance(answer, str):
        token = answer.strip().upper()
        if token and token[0] in "ABCD":
            answer = ord(token[0]) - 65
        else:
            try:
                answer = int(token)
            except ValueError:
                answer = None
    elif isinstance(answer, float):
        answer = int(answer)

    if isinstance(answer, bool) or not isinstance(answer, int) or not 0 <= answer < 4:
        return jsonify({"error": "题目答案格式异常，请再试一次"}), 502

    return jsonify(
        {
            "question": question,
            "options": options,
            "answer": answer,
            "explanation": explanation,
        }
    )


if __name__ == "__main__":
    print("本地调试请运行：flask --app app run --port 8000")
