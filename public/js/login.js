// public/js/login.js

let mode = "signin"; // 或 "signup"

const tabSignIn = document.getElementById("tabSignIn");
const tabSignUp = document.getElementById("tabSignUp");
const authForm = document.getElementById("authForm");
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const feedback = document.getElementById("feedback");
const modeHint = document.getElementById("modeHint");
const submitLabel = document.getElementById("submitLabel");

// 如果之前已经登录过，直接跳转主应用
const cachedUser = localStorage.getItem("mb_username");
if (cachedUser) {
  window.location.href = "/app.html";
}

function setMode(newMode) {
  mode = newMode;
  if (mode === "signin") {
    tabSignIn.classList.add("active");
    tabSignUp.classList.remove("active");
    submitLabel.textContent = "登录";
    modeHint.textContent = "没有账号？切换到注册模式先创建一个。";
  } else {
    tabSignIn.classList.remove("active");
    tabSignUp.classList.add("active");
    submitLabel.textContent = "注册并登录";
    modeHint.textContent = "注册成功后会自动为你登录。";
  }
  feedback.textContent = "";
  feedback.className = "login-msg";
}

tabSignIn.addEventListener("click", () => setMode("signin"));
tabSignUp.addEventListener("click", () => setMode("signup"));

authForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  feedback.textContent = "";
  feedback.className = "login-msg";

  const username = usernameInput.value.trim();
  const password = passwordInput.value;

  if (!username || !password) {
    feedback.textContent = "用户名和密码不能为空";
    feedback.classList.add("error");
    return;
  }

  try {
    if (mode === "signup") {
      // 先注册
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!data.ok) {
        feedback.textContent = data.msg || "注册失败";
        feedback.classList.add("error");
        return;
      }
      feedback.textContent = "注册成功，正在为你自动登录…";
      feedback.classList.add("success");
    }

    // 再登录
    const resLogin = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const dataLogin = await resLogin.json();

    if (!dataLogin.ok) {
      feedback.textContent = dataLogin.msg || "登录失败";
      feedback.classList.add("error");
      return;
    }

    localStorage.setItem("mb_username", dataLogin.username);
    feedback.textContent = "登录成功，正在进入空间…";
    feedback.classList.add("success");

    setTimeout(() => {
      window.location.href = "/app.html";
    }, 600);
  } catch (err) {
    console.error(err);
    feedback.textContent = "请求失败，请检查服务器是否已启动";
    feedback.classList.add("error");
  }
});

// ===== 登录页视差效果 =====
(function setupLoginParallax() {
  const orbit = document.querySelector(".login-bg-orbit");
  const glow = document.querySelector(".login-bg-glow");
  const card = document.querySelector(".login-card");

  if (!orbit || !glow || !card) return;
  if (window.innerWidth < 768) return; // 小屏幕就不要搞这些动效

  window.addEventListener("pointermove", (e) => {
    const x = e.clientX / window.innerWidth - 0.5; // -0.5 ~ 0.5
    const y = e.clientY / window.innerHeight - 0.5;

    const strengthOrbit = 26;
    const strengthGlow = 14;
    const tilt = 6; // 卡片倾斜角度

    orbit.style.transform = `translate3d(${x * -strengthOrbit}px, ${y * -strengthOrbit}px, 0)`;
    glow.style.transform = `translate3d(${x * strengthGlow}px, ${y * strengthGlow}px, 0)`;

    card.style.transform = `translate3d(${x * 8}px, ${y * 8}px, 0) rotateY(${x * -tilt}deg) rotateX(${y * tilt}deg)`;
    card.style.boxShadow =
      "0 22px 40px rgba(15, 23, 42, 0.16)";
  });

  // 鼠标离开窗口恢复
  window.addEventListener("mouseleave", () => {
    orbit.style.transform = "translate3d(0,0,0)";
    glow.style.transform = "translate3d(0,0,0)";
    card.style.transform = "translate3d(0,0,0) rotateY(0deg) rotateX(0deg)";
    card.style.boxShadow =
      "0 18px 32px rgba(15, 23, 42, 0.12)";
  });
})();
