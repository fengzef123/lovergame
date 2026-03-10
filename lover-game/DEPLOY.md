# 🚀 同心岛 - 部署指南

让对方也能访问游戏的 3 种方案，**选一个最适合你的**！

---

## 📋 方案对比

| 方案 | 难度 | 费用 | 持久性 | 推荐 |
|------|------|------|--------|------|
| GitHub Pages | ⭐⭐ | 免费 | 永久 | ✅ 最推荐 |
| Vercel/Netlify | ⭐ | 免费 | 永久 | ✅ 最简单 |
| ngrok 内网穿透 | ⭐ | 免费 | 临时 | 仅测试 |

---

## 🥇 方案一：Vercel 部署（最简单！5 分钟搞定）

### 步骤：

1. **打开 Vercel 官网**
   - 访问：https://vercel.com

2. **注册/登录**
   - 用 GitHub 账号一键登录

3. **创建项目**
   - 点击 "Add New Project"
   - 选择 "Deploy"（不需要 Git 仓库）

4. **上传文件**
   - 把 `lover-game` 文件夹里的 4 个文件拖进去：
     - `index.html`
     - `style.css`
     - `game.js`
     - `README.md`

5. **等待部署**
   - 大概 30 秒后，你会得到一个网址
   - 格式：`https://xxx.vercel.app`

6. **分享给 TA**
   - 把网址发给对方，就能一起玩了！

---

## 🥈 方案二：GitHub Pages（永久稳定）

### 步骤：

1. **创建 GitHub 仓库**
   - 访问：https://github.com/new
   - 仓库名：`lover-game`
   - 设为 Public（公开）

2. **配置 Git（首次需要）**
   ```bash
   git config --global user.email "你的邮箱@example.com"
   git config --global user.name "你的名字"
   ```

3. **推送代码**
   ```bash
   cd C:\Users\Administrator\.openclaw\workspace-default\lover-game
   
   git init
   git add .
   git commit -m "同心岛游戏"
   
   git remote add origin https://github.com/你的用户名/lover-game.git
   git branch -M main
   git push -u origin main
   ```

4. **开启 Pages**
   - 进入仓库 → Settings → Pages
   - Source 选择 `main` 分支
   - 保存后等待 2 分钟

5. **获取网址**
   - 格式：`https://你的用户名.github.io/lover-game/`

---

## 🥉 方案三：Netlify（拖拽部署）

### 步骤：

1. **访问 Netlify**
   - https://www.netlify.com

2. **注册登录**
   - 用 GitHub 账号登录

3. **拖拽部署**
   - 直接把 `lover-game` 文件夹拖到部署区域
   - 瞬间获得一个网址！

4. **自定义域名（可选）**
   - 可以绑定自己的域名

---

## ⚡ 方案四：ngrok（临时测试）

适合快速测试，但每次重启网址会变。

```bash
# 安装 ngrok
npm install -g ngrok

# 启动
ngrok http 8888
```

会生成一个临时网址，分享给对方即可。

---

## ⚠️ 重要说明

### 当前版本的数据问题

⚠️ **目前游戏数据存储在各自浏览器本地**

- 你看到的进度，对方看不到
- 对方看到的进度，你也看不到
- 因为还没有后端服务器

### 解决方案

如果要**数据互通**，需要：

1. **后端服务器**（Node.js + WebSocket）
2. **数据库**（MongoDB 或 MySQL）
3. **用户登录系统**

这个需要更多开发工作，如果你们想长期玩，师太可以帮你们升级成联网版！

---

## 🎯 快速建议

| 你的需求 | 推荐方案 |
|----------|----------|
| 只是想先看看效果 | Vercel（5 分钟） |
| 想长期玩，不介意数据不同步 | GitHub Pages |
| 想要数据互通 | 联系师太升级联网版 |

---

## 💕 师太建议

**先用 Vercel 部署一个版本给 TA 玩**，看看 TA 的反应。

如果你们都特别喜欢，师太可以帮你们：
1. 升级成联网版（数据互通）
2. 添加专属功能（纪念日、专属问答等）
3. 部署到服务器（长期运营）

---

**有问题随时问师太！** 🙋‍♀️
