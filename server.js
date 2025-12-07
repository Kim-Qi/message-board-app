// server.js：静态页面测试版
/*const express = require("express");
const path = require("path");
const app = express();
const PORT = 3000;



// 让 Express 去 public 目录里找静态文件（包含 index.html）
app.use(express.static(path.join(__dirname, "public")));

app.listen(PORT, () => {
  console.log(`静态服务器已启动：http://localhost:${PORT}`);
});
*/
// server.js：留言板后台（含登录 / 留言 / 点赞）
const express = require("express");
const path = require("path");
const app = express();


// 解析 JSON 请求
app.use(express.json());

// 提供静态页面（public 目录）
app.use(express.static(path.join(__dirname, "public")));

// ===== 简易数据库（内存） =====
let users = [];      // { id, username, password }
let messages = [];   // { id, author, content, likes, createdAt }
let nextUserId = 1;
let nextMsgId = 1;

// 注册
app.post("/api/register", (req, res) => {
  const { username, password } = req.body;

  if (!username || !password)
    return res.status(400).json({ ok: false, msg: "用户名和密码不能为空" });

  const exists = users.find((u) => u.username === username);
  if (exists)
    return res.status(400).json({ ok: false, msg: "用户名已存在" });

  users.push({ id: nextUserId++, username, password });
  res.json({ ok: true, msg: "注册成功" });
});

// 登录
app.post("/api/login", (req, res) => {
  const { username, password } = req.body;

  const user = users.find((u) => u.username === username && u.password === password);
  if (!user)
    return res.status(401).json({ ok: false, msg: "用户名或密码错误" });

  res.json({ ok: true, msg: "登录成功", username });
});

// 获取留言列表
app.get("/api/messages", (req, res) => {
  const sorted = [...messages].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );
  res.json(sorted);
});

// 发布留言
app.post("/api/messages", (req, res) => {
  const { username, content } = req.body;

  if (!username)
    return res.status(400).json({ ok: false, msg: "未登录用户不能留言" });

  if (!content || content.trim() === "")
    return res.status(400).json({ ok: false, msg: "留言内容不能为空" });

  if (content.length > 200)
    return res.status(400).json({ ok: false, msg: "留言不能超过 200 字" });

  const msg = {
    id: nextMsgId++,
    author: username,
    content,
    likes: 0,
    createdAt: new Date().toISOString(),
  };

  messages.unshift(msg);

  res.json({ ok: true, msg: "留言成功", data: msg });
});

// 点赞
app.post("/api/messages/:id/like", (req, res) => {
  const id = Number(req.params.id);
  const { delta } = req.body;
  const d = Number(delta);

  if (!Number.isFinite(id)) {
    return res.status(400).json({ ok: false, msg: "无效的留言 ID" });
  }
  if (!Number.isFinite(d) || (d !== 1 && d !== -1)) {
    return res.status(400).json({ ok: false, msg: "无效的点赞操作" });
  }

  const msg = messages.find((m) => m.id === id);
  if (!msg) {
    return res.status(404).json({ ok: false, msg: "留言不存在" });
  }

  msg.likes = Math.max(0, (msg.likes || 0) + d);

  res.json({
    ok: true,
    data: {
      id: msg.id,
      likes: msg.likes,
    },
  });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`服务器已启动，端口：${PORT}`);
});

