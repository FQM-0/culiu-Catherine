(() => {
  "use strict";

  const form = document.getElementById("auth-form");
  const usernameInput = document.getElementById("auth-username");
  const passwordInput = document.getElementById("auth-password");
  const confirmInput = document.getElementById("auth-confirm");
  const confirmWrap = document.getElementById("confirm-wrap");
  const errorBox = document.getElementById("auth-error");
  const submitButton = document.getElementById("auth-submit");
  const tabs = Array.from(document.querySelectorAll(".auth-tabs button"));

  let mode = "login";
  let submitting = false;

  function setError(message) {
    if (!message) {
      errorBox.textContent = "";
      errorBox.classList.add("hidden");
      return;
    }
    errorBox.textContent = message;
    errorBox.classList.remove("hidden");
  }

  function setMode(nextMode) {
    if (submitting || nextMode === mode) return;
    mode = nextMode;
    setError("");

    tabs.forEach((tab) => {
      const active = tab.dataset.mode === mode;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
    });

    const isRegister = mode === "register";
    confirmWrap.classList.toggle("hidden", !isRegister);
    confirmInput.required = isRegister;
    passwordInput.autocomplete = isRegister ? "new-password" : "current-password";
    submitButton.textContent = isRegister ? "注册并进入" : "登录并进入";
    document.title = isRegister ? "注册 · 太阳系探索" : "登录 · 太阳系探索";

    if (!isRegister) {
      confirmInput.value = "";
    }
    usernameInput.focus();
  }

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => setMode(tab.dataset.mode));
  });

  function validate() {
    const username = usernameInput.value.trim();
    const password = passwordInput.value;

    if (!/^[A-Za-z0-9_\u4e00-\u9fff]{2,20}$/.test(username)) {
      return "用户名需为 2-20 位字母、数字、下划线或中文";
    }
    if (password.length < 6) {
      return "密码至少需要 6 位";
    }
    if (mode === "register" && password !== confirmInput.value) {
      return "两次输入的密码不一致";
    }
    return "";
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (submitting) return;

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError("");
    submitting = true;
    submitButton.disabled = true;
    const originalText = submitButton.textContent;
    submitButton.textContent = mode === "register" ? "正在创建账号…" : "正在登录…";

    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: usernameInput.value.trim(),
          password: passwordInput.value
        })
      });

      let data = {};
      try {
        data = await response.json();
      } catch (error) {
        data = {};
      }

      if (!response.ok) {
        throw new Error(data.error || "操作失败，请稍后重试");
      }

      const next = new URLSearchParams(window.location.search).get("next");
      const safeNext =
        next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
      window.location.href = safeNext;
    } catch (error) {
      setError(error.message || "网络异常，请稍后重试");
      submitting = false;
      submitButton.disabled = false;
      submitButton.textContent = originalText;
    }
  });

  usernameInput.addEventListener("input", () => setError(""));
  passwordInput.addEventListener("input", () => setError(""));
  confirmInput.addEventListener("input", () => setError(""));

  usernameInput.focus();
})();
