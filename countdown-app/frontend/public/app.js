/**
 * 倒计时前端交互逻辑
 * 通过后端 API 管理计时器状态，前端驱动 1 秒递减显示
 */

const API_BASE = "http://localhost:8000";

const timerDisplay = document.getElementById("timerDisplay");
const btnStart = document.getElementById("btnStart");
const btnReset = document.getElementById("btnReset");

let countdownInterval = null;

/* ---- 工具函数 ---- */

async function apiCall(method, path) {
  const res = await fetch(`${API_BASE}${path}`, { method });
  if (!res.ok) {
    throw new Error(`API ${method} ${path} failed: ${res.status}`);
  }
  return res.json();
}

function updateDisplay(seconds) {
  timerDisplay.textContent = seconds;
  if (seconds === 0) {
    timerDisplay.classList.add("expired");
  } else {
    timerDisplay.classList.remove("expired");
  }
}

function stopCountdown() {
  if (countdownInterval) {
    clearInterval(countdownInterval);
    countdownInterval = null;
  }
}

function startFrontendCountdown(fromSeconds) {
  stopCountdown();
  updateDisplay(fromSeconds);
  let remaining = fromSeconds;

  countdownInterval = setInterval(() => {
    remaining -= 1;
    updateDisplay(remaining);

    if (remaining <= 0) {
      stopCountdown();
      setUIState(false);
    }
  }, 1000);
}

function setUIState(running) {
  btnStart.disabled = running;
}

/* ---- 事件处理 ---- */

btnStart.addEventListener("click", async () => {
  try {
    const data = await apiCall("POST", "/api/start");
    setUIState(true);
    startFrontendCountdown(data.remaining);
  } catch (err) {
    console.error("启动倒计时失败:", err);
  }
});

btnReset.addEventListener("click", async () => {
  try {
    await apiCall("POST", "/api/reset");
    stopCountdown();
    updateDisplay(60);
    setUIState(false);
  } catch (err) {
    console.error("复位倒计时失败:", err);
  }
});

/* ---- 初始化 ---- */

(async () => {
  try {
    const data = await apiCall("GET", "/api/status");
    updateDisplay(data.remaining);
    if (data.running && data.remaining > 0) {
      setUIState(true);
      startFrontendCountdown(data.remaining);
    }
  } catch (err) {
    // 后端未启动时，使用默认显示值
    updateDisplay(60);
    console.warn("后端未连接，显示默认值:", err.message);
  }
})();
