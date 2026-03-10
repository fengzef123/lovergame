# 🚀 Render 部署完整指南

> 5 分钟免费部署，和 TA 一起玩转同心岛！

---

## 📋 准备工作

- [ ] GitHub 账号（没有的话注册一个）
- [ ] Render 账号（用 GitHub 登录）
- [ ] 5 分钟时间

---

## 第 1 步：推送代码到 GitHub

### 1.1 创建 .gitignore

项目根目录创建 `.gitignore` 文件：

```
node_modules/
.env
data/
*.log
.DS_Store
```

### 1.2 推送代码

打开 PowerShell，执行：

```powershell
cd C:\Users\Administrator\.openclaw\workspace-default\lover-game-server

git init
git add .
git commit -m "同心岛 - 准备部署"
```

### 1.3 创建 GitHub 仓库

1. 访问 https://github.com/new
2. 仓库名：`lover-game-server`
3. **Public**（公开，Render 需要）
4. 点击 "Create repository"

### 1.4 推送代码

```powershell
# 替换为你的 GitHub 用户名
git remote add origin https://github.com/你的用户名/lover-game-server.git
git branch -M main
git push -u origin main
```

---

## 第 2 步：部署到 Render

### 2.1 访问 Render

打开 https://render.com

### 2.2 注册/登录

1. 点击 **"Get Started for Free"**
2. 选择 **"Sign up with GitHub"**
3. 授权 Render 访问你的 GitHub

### 2.3 创建 Web Service

1. 登录后，点击 **"New +"** → **"Web Service"**
2. 在 **"Connect a repository"** 页面
3. 找到你的 `lover-game-server` 仓库
4. 点击 **"Connect"**

### 2.4 配置服务

填写以下信息：

| 设置项 | 值 |
|--------|-----|
| **Name** | `lover-game`（自定义） |
| **Region** | `Singapore`（新加坡，离国内近） |
| **Branch** | `main` |
| **Root Directory** | 留空 |
| **Runtime** | `Node` |
| **Build Command** | `npm install` |
| **Start Command** | `npm start` |
| **Instance Type** | **`Free`**（免费套餐） |

### 2.5 开始部署

点击 **"Create Web Service"**

等待 3-5 分钟，看到 **"Live"** 状态表示部署成功！

### 2.6 获取网址

部署完成后，你会看到：

```
https://lover-game-xxxx.onrender.com
```

**复制这个网址！** 这就是你们的游戏地址！

---

## 第 3 步：测试游戏

### 3.1 你先注册

1. 打开网址
2. 点击 **"注册"**
3. 填写用户名和密码
4. **记住你的邀请码**（6 位大写字母）

### 3.2 TA 注册绑定

1. 把网址和邀请码发给 TA
2. TA 打开网址
3. 注册时填写你的邀请码
4. 自动绑定成功！

---

## ⚠️ 重要：数据持久化

Render 免费版重启后**数据会丢失**！有两种解决方案：

### 方案 A：使用 MongoDB Atlas（推荐）

永久免费，数据不丢失。

#### 1. 创建 MongoDB Atlas 集群

1. 访问 https://www.mongodb.com/cloud/atlas/register
2. 注册账号
3. 创建免费集群（M0 Sandbox）
4. 设置数据库用户名和密码
5. 获取连接字符串（类似：`mongodb+srv://user:pass@cluster.xxx.mongodb.net`）

#### 2. 配置 Render

1. Render 控制台 → 你的服务 → **Environment**
2. 添加环境变量：
   - Key: `MONGODB_URI`
   - Value: 你的 MongoDB 连接字符串
3. 点击 **"Save Changes"**

#### 3. 修改启动命令

1. Render 控制台 → **Settings**
2. **Start Command** 改为：
   ```
   node server-mongo.js
   ```
3. 点击 **"Save Changes"**，会自动重启

现在数据会永久保存！

### 方案 B：定期备份（简单但不推荐）

手动备份 `data/database.json` 文件到本地。

---

## 🔧 常见问题

### Q1: 部署失败怎么办？

检查：
1. `package.json` 是否正确
2. `npm start` 能否本地运行
3. 查看 Render 的 **Logs** 标签页，看错误信息

### Q2: 访问速度慢？

- Render 免费版在国内访问确实较慢
- 首次访问需要 30 秒唤醒
- 可以等几秒再刷新

### Q3: 网址太长能不能自定义？

可以绑定自己的域名：
1. 购买域名（约 ¥30/年）
2. Render → Settings → **Custom Domains**
3. 添加域名，按提示配置 DNS

### Q4: 数据真的会丢吗？

Render 免费版：
- 15 分钟无请求会休眠
- 重启后**临时存储会清空**
- **强烈建议配置 MongoDB**

---

## 💰 费用说明

| 服务 | 免费版 | 付费版 |
|------|--------|--------|
| Render | ✅ 免费 | $7/月起 |
| MongoDB Atlas | ✅ 512MB 免费 | $9/月起 |
| GitHub | ✅ 免费 | - |
| **总计** | **¥0** | 约 ¥50/月 |

两个人玩，免费版完全够用！

---

## 🎉 部署完成！

现在你们可以：
- ✅ 随时访问游戏
- ✅ 数据实时同步
- ✅ 互相布置任务
- ✅ 共同装饰小家
- ✅ 发送关怀和信件

**把网址保存好，祝你们玩得开心！** 💕

---

## 📞 需要帮助？

遇到问题可以：
1. 查看 Render 的 **Logs**
2. 检查 MongoDB 连接
3. 重新部署（Render → Manual Deploy）
