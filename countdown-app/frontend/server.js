/**
 * 倒计时前端静态服务 — Express
 * 托管 public/ 目录，监听 3000 端口
 */

const express = require("express");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(express.static(path.join(__dirname, "public")));

app.listen(PORT, () => {
  console.log(`Frontend server running at http://localhost:${PORT}`);
});
