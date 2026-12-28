# 太阳系 3D 探索平台 · Solar System

> 仓库地址：https://github.com/FQM-0/culiu-Catherine

## 项目简介

一个基于 **Flask + Three.js** 的 3D 太阳系科普与学习平台。用户可以在浏览器中沉浸式浏览太阳系天体，查看行星与卫星的中英文资料，参与等级制知识考核，使用本地题库或 AI 生成题目，并体验星座图鉴、恒星/黑洞资料库与隐藏的「未知宇宙」内容。

项目已完成部署适配（deploy-kit-v1）：入口固定为根目录 `app.py`，支持 `gunicorn app:app` 部署，运行时数据统一写入 `DATA_DIR`。

## 主要功能

- **3D 太阳系总览**：八大行星及其主要卫星、轨道线、真实感贴图（本地 `static/textures/` 约 50 张贴图），支持聚焦/近景观察
- **天体资料与中英文切换**：行星/卫星数据面板，太阳日照演示模块
- **知识考核系统**：3 个等级（太阳系探索者 / 星际探索者 / 宇宙领航员），每级 5 组、每组 10 题，及格 7 分，自动升级并保存进度
- **AI 问答与 AI 出题**：服务端代理调用 DeepSeek API（支持环境变量配置），无 key 时 AI 功能会给出提示而不影响其它功能
- **扩展内容**：88 星座图鉴（`static/data/constellations.js`）、恒星与黑洞资料库、管理员密钥解锁「未知宇宙」
- **账号系统**：注册 / 登录 / 登出、密码哈希存储（Werkzeug）、会话鉴权、学习进度云端保存

## 技术栈

| 层次 | 技术 |
| --- | --- |
| 后端 | Python 3、Flask 3、Werkzeug 安全工具、标准库 `urllib`（调用 DeepSeek） |
| 前端 | 原生 HTML / CSS / JavaScript、Three.js（本地 `three.min.js` + `OrbitControls.js`） |
| 数据存储 | JSON 文件（`DATA_DIR/users.json`）+ 会话密钥文件（`DATA_DIR/.secret_key`） |
| 部署 | gunicorn（`gunicorn app:app`）、`requirements.txt` 版本锁定、`check.py` 自检 |

## 项目架构

```
solar-system/
├─ app.py                  # Flask 入口：页面、鉴权、进度、AI 代理、健康检查
├─ requirements.txt        # flask==3.1.3 / gunicorn==23.0.0
├─ .gitignore              # 忽略 data/、__pycache__ 等
├─ check.py                # deploy-kit-v1 部署自检脚本
├─ templates/
│  ├─ index.html           # 主界面模板（登录后访问）
│  └─ login.html           # 登录 / 注册页
├─ static/
│  ├─ script.js            # 太阳系 3D、题库、考核、图鉴等前端逻辑
│  ├─ style.css            # 主样式
│  ├─ auth.js / auth.css   # 登录注册页脚本与样式
│  ├─ lib/                 # three.min.js、OrbitControls.js
│  ├─ data/constellations.js
│  └─ textures/            # 行星 / 卫星 / 恒星贴图
└─ data/                   # 运行时自动创建（已 gitignore，不提交）
   ├─ users.json           # 用户账号与学习进度
   └─ .secret_key          # Flask session 密钥（或通过 SECRET_KEY 环境变量提供）
```

### 后端结构说明

- **路由层**：`app.py` 中的 Flask 路由，负责页面渲染、JSON API、登录态校验（`login_required` 装饰器）
- **数据层**：`load_users()` / `save_users()` 读写 `DATA_DIR/users.json`，使用线程锁 + 唯一临时文件 + `os.replace` 原子写入；首次启动支持从项目根目录旧 `users.json`、`.secret_key` 一次性迁移
- **AI 代理层**：`call_model()` 使用 `urllib` 请求 DeepSeek Chat Completions，API Key 仅从环境变量 `DEEPSEEK_API_KEY` 读取

### API 一览

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/login` | 登录 / 注册页面 |
| POST | `/api/auth/register` | 注册（`username`、`password`），成功后自动登录 |
| POST | `/api/auth/login` | 登录 |
| POST | `/api/auth/logout` | 登出 |
| GET | `/api/auth/me` | 当前登录用户 |
| GET | `/api/progress` | 获取学习进度（需登录） |
| POST | `/api/progress/complete-set` | 提交一组考核成绩（`score`、`total`，需登录） |
| POST | `/api/auth/admin-unlock` | 输入管理密钥解锁「未知宇宙」（需登录） |
| GET | `/` | 主界面（未登录跳转 `/login`） |
| POST | `/api/chat` | AI 问答（`messages`，需登录，依赖 `DEEPSEEK_API_KEY`） |
| POST | `/api/quiz` | AI 在线出题（`topic`、`previous`，需登录） |
| GET | `/healthz` | 健康检查，返回 `ok` |

## 环境变量

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `DATA_DIR` | 运行数据目录 | 项目下 `data/` |
| `SECRET_KEY` | Flask session 密钥（不设置则从 `DATA_DIR/.secret_key` 读取或生成） | 自动生成 |
| `DEEPSEEK_API_KEY` | DeepSeek API Key（AI 问答/出题必需，**不写入代码**） | 空 |
| `DEEPSEEK_MODEL` | 模型名称 | `deepseek-v4-flash` |
| `ADMIN_UNLOCK_PASSWORD` | 「未知宇宙」解锁密钥 | 代码内默认值（建议上线修改） |

## 本地运行

```powershell
# 1. 安装依赖
pip install -r requirements.txt

# 2. 配置 AI Key（不配置也可运行，只是 AI 问答/出题会提示未配置）
$env:DEEPSEEK_API_KEY = "你的 DeepSeek API Key"

# 3. 启动（原项目端口 8000）
python -m flask --app app run --port 8000
# 打开 http://127.0.0.1:8000/
```

局域网访问时使用 `--host 0.0.0.0`。

## 部署

```bash
pip install -r requirements.txt
gunicorn app:app
```

部署前可运行 `python check.py` 检查是否符合 deploy-kit-v1 规范。

## 备注

- 公开仓库中不包含任何用户数据与密钥：`data/` 被 `.gitignore` 忽略；DeepSeek Key 需通过环境变量注入。
- 旧版本若存在根目录 `users.json` / `.secret_key`，会在首次启动时自动迁移到 `DATA_DIR`，不会覆盖已有数据。
