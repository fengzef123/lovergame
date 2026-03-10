# 💕 同心岛 - 联网版部署指南

> 让你和 TA 真正异地互动！数据实时同步，爱意永不掉线。

---

## 📁 项目结构

```
lover-game-server/
├── server.js          # 后端服务器
├── package.json       # 依赖配置
├── .env              # 环境配置
├── data/             # 数据存储（自动创建）
└── public/           # 前端文件
    ├── index.html
    ├── style.css
    └── game.js
```

---

## 🚀 快速开始（本地测试）

### 1. 安装 Node.js

如果还没安装，访问 https://nodejs.org 下载并安装 LTS 版本。

### 2. 安装依赖

```bash
cd C:\Users\Administrator\.openclaw\workspace-default\lover-game-server
npm install
```

### 3. 启动服务器

```bash
npm start
```

看到以下信息表示成功：
```
💕 同心岛服务器运行在 http://localhost:3000
```

### 4. 访问游戏

- 你自己：http://localhost:3000
- 对方访问：需要用内网穿透或部署到公网（见下方）

---

## 🌐 让对方访问（3 种方案）

### 方案一：Ngrok 内网穿透（最快，临时用）

适合快速测试，网址每次重启会变。

```bash
# 安装 ngrok
npm install -g ngrok

# 启动服务器后，另开一个终端运行：
ngrok http 3000
```

会生成一个网址，格式类似：
```
https://abc123.ngrok.io
```

把这个网址发给 TA，TA 就能访问了！

---

### 方案二：Render 免费部署（推荐，永久）

完全免费，自动 HTTPS，适合长期运营。

#### 步骤：

1. **准备 GitHub 仓库**

```bash
cd C:\Users\Administrator\.openclaw\workspace-default\lover-game-server
git init
git add .
git commit -m "同心岛联网版"

# 在 GitHub 创建新仓库后
git remote add origin https://github.com/你的用户名/lover-game-server.git
git push -u origin main
```

2. **部署到 Render**

- 访问 https://render.com
- 用 GitHub 账号登录
- 点击 "New +" → "Web Service"
- 选择你的 `lover-game-server` 仓库
- 配置：
  - Name: `lover-game`
  - Region: 选择离你们近的（如 Singapore）
  - Branch: `main`
  - Root Directory: 留空
  - Runtime: `Node`
  - Build Command: `npm install`
  - Start Command: `npm start`
  - Instance Type: `Free`

3. **等待部署**

大概 3-5 分钟后，你会得到一个网址：
```
https://lover-game-xxx.onrender.com
```

把这个网址发给你和 TA，各自注册账号就能玩了！

---

### 方案三：Vercel 部署

Vercel 主要支持静态网站，但也可以用 Serverless Functions。

1. 访问 https://vercel.com
2. 导入 GitHub 仓库
3. 自动部署

---

## 📱 使用说明

### 注册流程

1. **你先注册**
   - 打开网站
   - 点击"注册"
   - 填写用户名和密码
   - 记住你的**邀请码**（6 位大写字母）

2. **TA 注册**
   - 把网站链接和邀请码发给 TA
   - TA 注册时在"邀请码"框填写你的码
   - 自动绑定成功！

3. **或者后绑定**
   - 你们都注册后
   - 一方输入另一方的邀请码
   - 点击"绑定"即可

### 功能说明

| 功能 | 说明 | 是否实时同步 |
|------|------|-------------|
| 签到 | 每日签到赚金币 | ✅ 是 |
| 任务 | 互相布置任务 | ✅ 实时通知 |
| 默契问答 | 测试默契度 | ❌ 本地 |
| 小家装饰 | 共同布置房间 | ✅ 实时同步 |
| 心情 | 设置今日心情 | ✅ 实时通知 |
| 关怀 | 送伞/送抱抱 | ✅ 实时通知 |
| 信件 | 定时信 | ❌ 本地 |

---

## ⚠️ 注意事项

### 数据持久化

当前版本使用**本地文件存储**（`data/database.json`），适合：
- ✅ 个人部署
- ✅ 小规模使用

如果需要更强大的数据库，可以升级到：
- MongoDB Atlas（免费）
- MySQL
- PostgreSQL

### 安全性

生产环境建议：
1. 启用 HTTPS（Render 自动提供）
2. 添加密码强度验证
3. 限制请求频率
4. 添加邮箱验证

---

## 🛠️ 常见问题

### Q: 对方打不开网址？
A: 检查：
1. 服务器是否在运行
2. 防火墙是否开放端口
3. 如果用 ngrok，网址是否正确

### Q: 数据会丢失吗？
A: 
- 本地运行：删除 `data/` 文件夹会丢失
- Render 部署：重启不会丢失（除非手动清除）

### Q: 可以自定义内容吗？
A: 当然！
- 修改 `public/game.js` 中的 `quizQuestions` 添加专属问题
- 修改 `furnitureStore` 添加喜欢的家具
- 修改 `style.css` 中的颜色变量换主题色

---

## 💕 师太寄语

> 技术只是工具，真心才是魔法。
> 
> 即使相隔千里，只要心意相通，
> 每一天都能成为你们的小确幸。

---

## 📄 许可证

MIT License - 自由使用、修改、分享

**祝每对异地恋的情侣都能终成眷属！** 💕
