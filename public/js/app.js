// public/js/app.js

// 登录检查
const currentUser = localStorage.getItem("mb_username");
if (!currentUser) {
  window.location.href = "/";
}

let currentFeedFilter = "all"; // "all" | "follow"

const statFollows = document.getElementById("statFollows");
const statFans = document.getElementById("statFans");


// ===== 点赞状态：按用户名单独存 =====
const likeKey = `mb_liked_${currentUser}`;

function loadLikedIds() {
  try {
    const raw = localStorage.getItem(likeKey);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function saveLikedIds(arr) {
  localStorage.setItem(likeKey, JSON.stringify(arr));
}

let likedIds = loadLikedIds(); // 当前用户点过赞的留言 id 列表

// ====== 关注系统 ======
const followKey = `mb_follows_${currentUser}`;

function loadFollows() {
  try {
    const raw = localStorage.getItem(followKey);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function saveFollows(arr) {
  localStorage.setItem(followKey, JSON.stringify(arr));
}

let myFollows = loadFollows();  // 当前用户关注的人列表


function generateTags(messages, projects) {
  const tags = [];

  if (messages.length > 10) tags.push("活跃用户");
  if (messages.length > 20) tags.push("核心贡献者");

  // 情绪分析
  const moodCount = { positive: 0, neutral: 0, negative: 0, thinking: 0 };
  messages.forEach(m => moodCount[m.mood]++);

  if (moodCount.positive > moodCount.negative) tags.push("积极向上");
  if (moodCount.thinking > 3) tags.push("爱思考");
  if (moodCount.negative > 5) tags.push("感性表达者");

  // 关键词检查
  const allText = messages.map(m => m.content).join(" ");

  if (allText.includes("项目")) tags.push("项目爱好者");
  if (allText.includes("bug")) tags.push("技术探索者");
  if (allText.includes("学习")) tags.push("学习型人格");
  if (allText.includes("设计")) tags.push("设计兴趣者");
  if (allText.includes("想法")) tags.push("创意表达者");

  // 项目数量
  if (projects.length > 0) tags.push("协作参与者");
  if (projects.length > 2) tags.push("项目领导者");

  return tags.slice(0, 6); // 最多展示 6 个
}

// 顶部用户信息 + 头像元素
const userNameEl = document.getElementById("userName");
const heroNameEl = document.getElementById("heroName");
const heroSubEl = document.getElementById("heroSub");
const statPostsEl = document.getElementById("statPosts");
const statLikesEl = document.getElementById("statLikes");
const statProjectsEl = document.getElementById("statProjects");
const userAvatarEl = document.getElementById("userAvatar");
const heroAvatarEl = document.getElementById("heroAvatar");
const btnRandomAvatar = document.getElementById("btnRandomAvatar");
const btnUploadAvatar = document.getElementById("btnUploadAvatar");
const avatarFileInput = document.getElementById("avatarFile");



userNameEl.textContent = currentUser;
heroNameEl.textContent = currentUser;
heroSubEl.textContent = "你的个性标签会随着留言内容慢慢形成。";
// 为当前用户准备一个头像 key（不同用户用不同 key）
const avatarEmojiKey = `mb_avatar_${currentUser}`;
const avatarImageKey = `mb_avatar_img_${currentUser}`;

const avatarChoices = ["🛰️", "🪐", "🚀", "📚", "🎧", "💡", "🌈", "🍎"];

function getOrInitAvatarEmoji() {
  let avatar = localStorage.getItem(avatarEmojiKey);
  if (!avatar) {
    avatar = avatarChoices[Math.floor(Math.random() * avatarChoices.length)];
    localStorage.setItem(avatarEmojiKey, avatar);
  }
  return avatar;
}

// 根据当前存储的内容，把头像渲染到页面上
function applyAvatar() {
  const imgData = localStorage.getItem(avatarImageKey);

  // 如果有图片，就用图片当头像
  if (imgData) {
    [userAvatarEl, heroAvatarEl].forEach((el) => {
      if (!el) return;
      el.style.backgroundImage = `url(${imgData})`;
      el.style.backgroundSize = "cover";
      el.style.backgroundPosition = "center";
      el.style.backgroundColor = "#e5e7eb";
      el.textContent = ""; // 不显示 emoji
    });
  } else {
    // 否则使用 emoji
    const emoji = getOrInitAvatarEmoji();
    [userAvatarEl, heroAvatarEl].forEach((el) => {
      if (!el) return;
      el.style.backgroundImage = "none";
      el.style.backgroundColor = "transparent";
      el.textContent = emoji;
    });
  }
}

// 绑定“更换头像”按钮
if (btnRandomAvatar) {
  btnRandomAvatar.addEventListener("click", () => {
    // 清除图片头像，改回 emoji 模式
    localStorage.removeItem(avatarImageKey);

    let newAvatar = getOrInitAvatarEmoji();
    // 尽量换一个不一样的
    let tries = 0;
    while (tries < 5 && avatarChoices.length > 1) {
      const candidate = avatarChoices[Math.floor(Math.random() * avatarChoices.length)];
      if (candidate !== newAvatar) {
        newAvatar = candidate;
        break;
      }
      tries++;
    }
    localStorage.setItem(avatarEmojiKey, newAvatar);
    applyAvatar();
  });
}
// 上传图片作为头像（仅保存在当前设备）
if (btnUploadAvatar && avatarFileInput) {
  btnUploadAvatar.addEventListener("click", () => {
    avatarFileInput.click();
  });

  avatarFileInput.addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("请选择图片文件");
      return;
    }

    // 简单限制一下大小，避免太大：2MB
    const maxSize = 2 * 1024 * 1024;
    if (file.size > maxSize) {
      alert("图片太大了，建议小于 2MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      // 保存 base64 图片，仅当前浏览器可见
      localStorage.setItem(avatarImageKey, dataUrl);
      applyAvatar();
      // 选完一次后清空 input，方便下次选同一张
      avatarFileInput.value = "";
    };
    reader.readAsDataURL(file);
  });
}


userNameEl.textContent = currentUser;
heroNameEl.textContent = currentUser;
heroSubEl.textContent = "你的个性标签会随着留言内容慢慢形成。";

// 初始化头像
applyAvatar();

// 视图切换
const navItems = document.querySelectorAll(".nav-item");
const views = document.querySelectorAll(".view");

navItems.forEach((btn) => {
  btn.addEventListener("click", () => {
    const target = btn.dataset.view;
    navItems.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    views.forEach((v) => {
      v.classList.toggle("active", v.id === `view-${target}`);
    });
  });
});

// ===== Spotlight 全局搜索 =====
const spotlightOverlay = document.getElementById("spotlightOverlay");
const spotlightInput = document.getElementById("spotlightInput");
const spotlightResults = document.getElementById("spotlightResults");
const spotlightCloseBtn = document.getElementById("spotlightCloseBtn");

function openSpotlight() {
  if (!spotlightOverlay) return;
  spotlightOverlay.style.display = "flex";
  spotlightInput.value = "";
  spotlightResults.innerHTML = '<div class="spotlight-empty">输入关键词开始搜索。</div>';
  setTimeout(() => spotlightInput.focus(), 0);
}

function closeSpotlight() {
  if (!spotlightOverlay) return;
  spotlightOverlay.style.display = "none";
}

// 监听 ⌘K / Ctrl+K 打开
document.addEventListener("keydown", (e) => {
  const key = e.key.toLowerCase();
  if ((e.metaKey || e.ctrlKey) && key === "k") {
    e.preventDefault();
    openSpotlight();
  }
  // Esc 关闭
  if (key === "escape" && spotlightOverlay && spotlightOverlay.style.display !== "none") {
    closeSpotlight();
  }
});

if (spotlightCloseBtn) {
  spotlightCloseBtn.addEventListener("click", closeSpotlight);
}

// 点击背景关闭
if (spotlightOverlay) {
  spotlightOverlay.addEventListener("click", (e) => {
    if (e.target === spotlightOverlay) closeSpotlight();
  });
}

// 搜索逻辑：在留言 + 项目中搜索
function runSpotlightSearch(term) {
  const q = term.trim().toLowerCase();
  if (!q) {
    spotlightResults.innerHTML = '<div class="spotlight-empty">输入关键词开始搜索。</div>';
    return;
  }

  const results = [];

  // 搜留言
  allMessages.forEach((m) => {
    const text = `${m.author} ${m.content}`.toLowerCase();
    if (text.includes(q)) {
      results.push({
        type: "message",
        main: `💬 ${m.author}`,
        sub: m.content,
        time: new Date(m.createdAt).toLocaleString("zh-CN"),
      });
    }
  });

  // 搜用户（从留言里抽取作者）
  const userSet = new Set(allMessages.map((m) => m.author));
  Array.from(userSet).forEach((u) => {
    if (u.toLowerCase().includes(q)) {
      results.push({
        type: "user",
        main: `👤 用户：${u}`,
        sub: "点击可在留言中查看该用户的发言（后续可扩展到跳转到个人页）。",
        time: "",
      });
    }
  });

  // 搜项目（从本地 projects）
  if (Array.isArray(projects)) {
    projects.forEach((p) => {
      const text = `${p.title} ${p.desc} ${p.owner}`.toLowerCase();
      if (text.includes(q)) {
        results.push({
          type: "project",
          main: `🚀 项目：${p.title}`,
          sub: p.desc,
          time: p.time || "",
        });
      }
    });
  }

  if (!results.length) {
    spotlightResults.innerHTML = '<div class="spotlight-empty">没有找到匹配的内容。试试换个关键词？</div>';
    return;
  }

  spotlightResults.innerHTML = "";
  results.slice(0, 30).forEach((r) => {
    const item = document.createElement("div");
    item.className = "spotlight-item";

    const line1 = document.createElement("div");
    line1.className = "spotlight-line1";

    const main = document.createElement("span");
    main.className = "spotlight-main";
    main.textContent = r.main;

    const type = document.createElement("span");
    type.className = "spotlight-type";
    type.textContent =
      r.type === "message"
        ? "留言"
        : r.type === "user"
        ? "用户"
        : "项目";

    line1.appendChild(main);
    line1.appendChild(type);

    const line2 = document.createElement("div");
    line2.className = "spotlight-line2";
    line2.textContent = r.sub;

    item.appendChild(line1);
    item.appendChild(line2);

    // 后续可以在这里加 click 跳转行为，例如滚动到对应留言 / 切换到项目页
    item.addEventListener("click", () => {
      closeSpotlight();
      // 简单处理：点击项目时自动切换到项目视图
      if (r.type === "project") {
        const projNav = document.querySelector('.nav-item[data-view="projects"]');
        if (projNav) projNav.click();
      }
      // 点击用户/留言的行为可以以后再细化
    });

    spotlightResults.appendChild(item);
  });
}

// 输入时实时搜索
if (spotlightInput) {
  let searchTimer = null;
  spotlightInput.addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => runSpotlightSearch(spotlightInput.value), 120);
  });
}


// 退出登录
document.getElementById("btnLogout").addEventListener("click", () => {
  localStorage.removeItem("mb_username");
  window.location.href = "/";
});

// 留言相关
const msgInput = document.getElementById("msgInput");
const charCounter = document.getElementById("charCounter");
const btnSend = document.getElementById("btnSend");
const msgError = document.getElementById("msgError");
const feedList = document.getElementById("feedList");
const feedEmpty = document.getElementById("feedEmpty");
const feedCount = document.getElementById("feedCount");
const myList = document.getElementById("myList");
const myEmpty = document.getElementById("myEmpty");

msgInput.addEventListener("input", () => {
  const len = msgInput.value.length;
  charCounter.textContent = `${len} / 200`;
});

async function fetchMessages() {
  try {
    const res = await fetch("/api/messages");
    const list = await res.json();

    const messages = Array.isArray(list) ? list : [];
    allMessages = messages; // Spotlight / 其他地方用

    // ===== 留言广场 =====
    feedList.innerHTML = "";
    let visible = messages;

    if (currentFeedFilter === "follow") {
      visible = messages.filter((m) => myFollows.includes(m.author));
    }

    // 空状态处理：这里还没有留言...
    if (feedEmpty) {
      if (visible.length === 0) {
        feedEmpty.style.display = "block";
      } else {
        feedEmpty.style.display = "none";
      }
    }

    visible.forEach((msg) => {
      const card = createMessageCard(msg);
      feedList.appendChild(card);
    });

    if (feedCount) {
      feedCount.textContent = `${visible.length} 条`;
    }

    // ===== 我的空间：我发布的留言 =====
    const myMessages = messages.filter((m) => m.author === currentUser);

    if (myList) myList.innerHTML = "";
    if (myEmpty) {
      if (myMessages.length === 0) {
        myEmpty.style.display = "block";
      } else {
        myEmpty.style.display = "none";
      }
    }

    myMessages.forEach((msg) => {
      if (!myList) return;
      const card = createMessageCard(msg);
      myList.appendChild(card);
    });

    // ===== 可选：标签 / 统计（如果你之前实现了这些函数） =====
    if (typeof generateTags === "function") {
      const tags = generateTags(myMessages, projects || []);
      const tagContainer = document.getElementById("tagContainer");
      if (tagContainer) {
        tagContainer.innerHTML = "";
        tags.forEach((t) => {
          const el = document.createElement("span");
          el.className = "user-tag-pill";
          el.textContent = t;
          tagContainer.appendChild(el);
        });
      }
    }

    if (typeof renderStats === "function") {
      renderStats();
    }
  } catch (err) {
    console.error("fetchMessages 出错：", err);
    // 这里只在控制台报错，不会在页面上弹“请求失败”
  }
}



function createMessageCard(msg) {
  const card = document.createElement("article");
  card.className = "message-card";
  card.dataset.msgId = msg.id; // 方便后面同步更新所有位置的这条留言

  // 情绪图标
  const moodEmoji = {
    positive: "😊",
    neutral: "😐",
    negative: "😢",
    thinking: "🤔",
  }[msg.mood || "neutral"];

  // ===== 头部：作者 + 时间（+ 可选关注按钮） =====
  const header = document.createElement("div");
  header.className = "msg-header";

  const left = document.createElement("div");
  left.style.display = "flex";
  left.style.alignItems = "center";
  left.style.gap = "6px";

  const author = document.createElement("div");
  author.className = "msg-author";
  author.textContent = `${moodEmoji}  ${msg.author}`;
  left.appendChild(author);

  // 如果你已经实现关注系统，就生效；没有也不会报错
  if (msg.author !== currentUser && typeof toggleFollow === "function") {
    const followBtn = document.createElement("button");
    followBtn.className = "follow-btn";
    const isFollowing =
      Array.isArray(window.myFollows) && myFollows.includes(msg.author);
    followBtn.textContent = isFollowing ? "已关注" : "关注";
    followBtn.addEventListener("click", () => toggleFollow(msg.author));
    left.appendChild(followBtn);
  }

  const time = document.createElement("div");
  time.className = "msg-time";
  time.textContent = new Date(msg.createdAt).toLocaleString("zh-CN");

  header.appendChild(left);
  header.appendChild(time);

  // ===== 中部：内容 =====
  const content = document.createElement("div");
  content.className = "msg-content";
  content.textContent = msg.content;

  // ===== 底部：点赞区 =====
  const footer = document.createElement("div");
  footer.className = "msg-footer";

  // —— 红色爱心按钮 —— //
  const likeBtn = document.createElement("button");
  likeBtn.className = "like-btn";

  const likeIcon = document.createElement("span");
  likeIcon.className = "like-icon";

  const likeText = document.createElement("span");
  likeText.className = "like-text";

  const likeInfo = document.createElement("span");
  likeInfo.className = "like-info";

  function renderLikeState() {
    const isLiked = likedIds.includes(msg.id);
    likeIcon.textContent = isLiked ? "❤️" : "🤍"; // 红心 / 空心
    likeText.textContent = isLiked ? "已点赞" : "点个赞";
    likeInfo.textContent = `${msg.likes || 0} 次点赞`;

    if (isLiked) {
      likeBtn.classList.add("liked");
    } else {
      likeBtn.classList.remove("liked");
    }
  }

  renderLikeState();

  likeBtn.appendChild(likeIcon);
  likeBtn.appendChild(likeText);
  footer.appendChild(likeBtn);
  footer.appendChild(likeInfo);

  // —— 点赞 / 取消逻辑（点一次赞，再点一次取消）—— //
  likeBtn.addEventListener("click", async () => {
    const isLikedNow = likedIds.includes(msg.id);
    const delta = isLikedNow ? -1 : 1; // 点过→取消；没点过→点赞

    try {
      const res = await fetch(`/api/messages/${msg.id}/like`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ delta }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.msg || "点赞失败");
      }

      // 更新这条留言的点赞数
      msg.likes = data.data.likes;

      // 更新本地点赞记录
      if (delta === 1) {
        if (!likedIds.includes(msg.id)) likedIds.push(msg.id);
      } else {
        likedIds = likedIds.filter((id) => id !== msg.id);
      }
      saveLikedIds(likedIds);

      // —— 关键：同步更新“所有位置”的这条留言（广场 + 我的空间）——
      document
        .querySelectorAll(`[data-msg-id="${msg.id}"]`)
        .forEach((cardEl) => {
          const btnEl = cardEl.querySelector(".like-btn");
          const iconEl = cardEl.querySelector(".like-icon");
          const textEl = cardEl.querySelector(".like-text");
          const infoEl = cardEl.querySelector(".like-info");

          if (!btnEl || !iconEl || !textEl || !infoEl) return;

          const liked = likedIds.includes(msg.id);

          iconEl.textContent = liked ? "❤️" : "🤍";
          textEl.textContent = liked ? "已点赞" : "点个赞";
          infoEl.textContent = `${msg.likes} 次点赞`;

          if (liked) {
            btnEl.classList.add("liked");
          } else {
            btnEl.classList.remove("liked");
          }
        });
    } catch (err) {
      console.error(err);
      alert("请求失败，请检查服务器");
    }
  });

  // ===== 组装卡片 =====
  card.appendChild(header);
  card.appendChild(content);
  card.appendChild(footer);

  return card;
}




async function likeMessage(id) {
  try {
    const res = await fetch(`/api/messages/${id}/like`, { method: "POST" });
    const data = await res.json();
    if (!data.ok) {
      alert(data.msg || "点赞失败");
      return;
    }
    await fetchMessages();
  } catch (err) {
    alert("请求失败，请检查服务器");
  }
}

btnSend.addEventListener("click", async () => {
  // 清掉之前的错误提示
  msgError.textContent = "";

  const content = msgInput.value.trim();
  if (!content) {
    msgError.textContent = "留言内容不能为空";
    return;
  }
  if (content.length > 200) {
    msgError.textContent = "留言不能超过 200 字";
    return;
  }

  try {
    const res = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: currentUser, content }),
    });

    let data;
    try {
      // 尝试解析 JSON，如果服务器返回的是 HTML 错页，这里会抛错
      data = await res.json();
    } catch (e) {
      console.error("解析服务器返回数据失败：", e);
      msgError.textContent = "服务器返回了无效数据，请看终端错误信息。";
      return;
    }

    if (!res.ok || !data.ok) {
      // HTTP 状态码不是 200，或者 data.ok 为 false
      msgError.textContent = data.msg || "发布失败";
      console.error("发布失败：", data);
      return;
    }

    // 到这里说明一切正常
    msgInput.value = "";
    charCounter.textContent = "0 / 200";

    // 重新拉取留言（包括“我的空间”的列表）
    await fetchMessages();
  } catch (err) {
    console.error("请求 /api/messages 出错：", err);
    msgError.textContent = "请求失败，请检查服务器";
  }
});


// 项目区域（暂存到 localStorage）

const projTitle = document.getElementById("projTitle");
const projDesc = document.getElementById("projDesc");
const projCounter = document.getElementById("projCounter");
const projError = document.getElementById("projError");
const btnCreateProject = document.getElementById("btnCreateProject");
const projEmpty = document.getElementById("projEmpty");
const projList = document.getElementById("projList");

projDesc.addEventListener("input", () => {
  projCounter.textContent = `${projDesc.value.length} / 280`;
});

function loadProjects() {
  try {
    const raw = localStorage.getItem("mb_projects_v1");
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function toggleFollow(user) {
  if (myFollows.includes(user)) {
    // 取消关注
    myFollows = myFollows.filter(u => u !== user);
  } else {
    // 添加关注
    myFollows.push(user);
  }
  saveFollows(myFollows);
  fetchMessages(); // 重新刷新页面 UI（按钮状态会更新）
  renderStats();   // 更新侧边栏关注/粉丝数
}


function saveProjects(arr) {
  localStorage.setItem("mb_projects_v1", JSON.stringify(arr));
}

let projects = loadProjects();
let allMessages = []; // 保存服务器返回的全部留言，供 Spotlight 搜索用


function renderProjects() {
  projList.innerHTML = "";
  if (!projects.length) {
    projEmpty.style.display = "block";
    statProjectsEl.textContent = "0";
    return;
  }
  projEmpty.style.display = "none";
  statProjectsEl.textContent = String(projects.length);

  projects.forEach((p, idx) => {
    const card = document.createElement("article");
    card.className = "project-card";

    const title = document.createElement("div");
    title.className = "project-title";
    title.textContent = p.title;

    const desc = document.createElement("div");
    desc.className = "msg-content";
    desc.textContent = p.desc;

    const meta = document.createElement("div");
    meta.className = "project-meta";

    const left = document.createElement("span");
    left.textContent = `发起人：${p.owner}`;

    const right = document.createElement("span");
    right.textContent = p.time;

    meta.appendChild(left);
    meta.appendChild(right);

    card.appendChild(title);
    card.appendChild(desc);
    card.appendChild(meta);

    projList.appendChild(card);
  });
}

btnCreateProject.addEventListener("click", () => {
  projError.textContent = "";
  const title = projTitle.value.trim();
  const desc = projDesc.value.trim();

  if (!title || !desc) {
    projError.textContent = "标题和简介都不能为空";
    return;
  }

  const now = new Date().toLocaleString("zh-CN");
  projects.unshift({
    title,
    desc,
    owner: currentUser,
    time: now,
  });
  saveProjects(projects);
  projTitle.value = "";
  projDesc.value = "";
  projCounter.textContent = "0 / 280";
  renderProjects();
});

const filterButtons = document.querySelectorAll(".filter-btn");

filterButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    filterButtons.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");

    currentFeedFilter = btn.dataset.filter;
    fetchMessages();
  });
});

function renderStats() {
  statFollows.textContent = myFollows.length;

  const allUsers = [...new Set(allMessages.map(m => m.author))];
  let fansCount = 0;

  allUsers.forEach(u => {
    const key = `mb_follows_${u}`;
    const raw = localStorage.getItem(key);
    if (!raw) return;
    try {
      const arr = JSON.parse(raw);
      if (arr.includes(currentUser)) fansCount++;
    } catch {}
  });

  statFans.textContent = fansCount;
}

// ===== 主应用视差效果 =====
(function setupAppParallax() {
  const bg = document.querySelector(".app-bg-orbit");
  const header = document.querySelector(".app-header");

  if (!bg || !header) return;
  if (window.innerWidth < 900) return;

  window.addEventListener("pointermove", (e) => {
    const x = e.clientX / window.innerWidth - 0.5;
    const y = e.clientY / window.innerHeight - 0.5;

    const strengthBg = 22;
    const tilt = 3;

    bg.style.transform = `translate3d(${x * -strengthBg}px, ${y * -strengthBg}px, 0)`;

    header.style.transform = `translate3d(${x * 4}px, ${y * 4}px, 0) rotateY(${x * -tilt}deg) rotateX(${y * tilt}deg)`;
  });

  window.addEventListener("mouseleave", () => {
    bg.style.transform = "translate3d(0,0,0)";
    header.style.transform =
      "translate3d(0,0,0) rotateY(0deg) rotateX(0deg)";
  });
})();

// 初始化
fetchMessages();
renderProjects();
