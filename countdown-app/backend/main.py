"""
倒计时后端 API — FastAPI
管理计时器状态：启动、复位、状态查询
"""

import time
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Countdown Timer API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

TOTAL_SECONDS: int = 60
remaining_seconds: int = TOTAL_SECONDS
is_running: bool = False
start_timestamp: float = 0.0


def _calc_remaining() -> int:
    """根据 start_timestamp 计算当前剩余秒数"""
    if not is_running:
        return remaining_seconds
    elapsed = int(time.time() - start_timestamp)
    current = TOTAL_SECONDS - elapsed
    return max(current, 0)


@app.post("/api/start")
def start_timer():
    """启动倒计时"""
    global remaining_seconds, is_running, start_timestamp
    current = _calc_remaining()
    if is_running and current > 0:
        # 已在运行中，返回当前状态
        remaining_seconds = current
        return {"remaining": remaining_seconds, "running": True}
    remaining_seconds = TOTAL_SECONDS
    is_running = True
    start_timestamp = time.time()
    return {"remaining": TOTAL_SECONDS, "running": True}


@app.post("/api/reset")
def reset_timer():
    """复位倒计时到 60 秒"""
    global remaining_seconds, is_running, start_timestamp
    remaining_seconds = TOTAL_SECONDS
    is_running = False
    start_timestamp = 0.0
    return {"remaining": TOTAL_SECONDS, "running": False}


@app.get("/api/status")
def get_status():
    """获取当前倒计时状态"""
    global remaining_seconds, is_running
    current = _calc_remaining()
    if current == 0 and is_running:
        is_running = False
        remaining_seconds = 0
    elif is_running:
        remaining_seconds = current
    return {"remaining": remaining_seconds, "running": is_running}
