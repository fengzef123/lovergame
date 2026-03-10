// 💕 同心岛 - 后端服务器

require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// 数据存储（简化版，用 JSON 文件存储）
const DATA_FILE = path.join(__dirname, 'data', 'database.json');

// 确保数据目录存在
if (!fs.existsSync(path.join(__dirname, 'data'))) {
    fs.mkdirSync(path.join(__dirname, 'data'), { recursive: true });
}

// 初始化数据库
function initDatabase() {
    if (!fs.existsSync(DATA_FILE)) {
        const initialData = {
            users: [],
            couples: [],
            tasks: [],
            letters: [],
            messages: []
        };
        fs.writeFileSync(DATA_FILE, JSON.stringify(initialData, null, 2));
        return initialData;
    }
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

// 保存数据库
function saveDatabase(data) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// 加载数据库
let db = initDatabase();

// ========== API 路由 ==========

// 用户注册
app.post('/api/register', async (req, res) => {
    try {
        const { username, password, partnerCode } = req.body;
        
        if (!username || !password) {
            return res.status(400).json({ error: '用户名和密码不能为空' });
        }

        // 检查用户名是否已存在
        if (db.users.find(u => u.username === username)) {
            return res.status(400).json({ error: '用户名已存在' });
        }

        // 创建用户
        const userId = uuidv4();
        const hashedPassword = await bcrypt.hash(password, 10);
        
        const user = {
            id: userId,
            username,
            password: hashedPassword,
            partnerCode: partnerCode || uuidv4().substring(0, 6).toUpperCase(),
            coupleId: null,
            createdAt: new Date().toISOString()
        };

        db.users.push(user);
        saveDatabase(db);

        res.json({
            success: true,
            user: {
                id: user.id,
                username: user.username,
                partnerCode: user.partnerCode
            }
        });
    } catch (error) {
        console.error('注册错误:', error);
        res.status(500).json({ error: '注册失败' });
    }
});

// 用户登录
app.post('/api/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        
        const user = db.users.find(u => u.username === username);
        if (!user) {
            return res.status(400).json({ error: '用户不存在' });
        }

        const valid = await bcrypt.compare(password, user.password);
        if (!valid) {
            return res.status(400).json({ error: '密码错误' });
        }

        res.json({
            success: true,
            user: {
                id: user.id,
                username: user.username,
                partnerCode: user.partnerCode,
                coupleId: user.coupleId
            }
        });
    } catch (error) {
        console.error('登录错误:', error);
        res.status(500).json({ error: '登录失败' });
    }
});

// 通过配对码绑定情侣
app.post('/api/couple/bind', (req, res) => {
    try {
        const { userId, partnerCode } = req.body;
        
        const user = db.users.find(u => u.id === userId);
        if (!user) {
            return res.status(400).json({ error: '用户不存在' });
        }

        const partner = db.users.find(u => u.partnerCode === partnerCode.toUpperCase());
        if (!partner) {
            return res.status(400).json({ error: '配对码错误' });
        }

        if (user.id === partner.id) {
            return res.status(400).json({ error: '不能和自己绑定' });
        }

        if (user.coupleId || partner.coupleId) {
            return res.status(400).json({ error: '一方已有绑定关系' });
        }

        // 创建情侣关系
        const coupleId = uuidv4();
        const couple = {
            id: coupleId,
            user1: user.id,
            user2: partner.id,
            createdAt: new Date().toISOString(),
            loveScore: 0,
            homeItems: [],
            photos: []
        };

        db.couples.push(couple);
        user.coupleId = coupleId;
        partner.coupleId = coupleId;

        saveDatabase(db);

        res.json({
            success: true,
            couple: {
                id: coupleId,
                partner: {
                    id: partner.id,
                    username: partner.username
                }
            }
        });
    } catch (error) {
        console.error('绑定错误:', error);
        res.status(500).json({ error: '绑定失败' });
    }
});

// 获取用户数据
app.get('/api/user/:userId', (req, res) => {
    try {
        const user = db.users.find(u => u.id === req.params.userId);
        if (!user) {
            return res.status(400).json({ error: '用户不存在' });
        }

        let coupleData = null;
        let partnerData = null;

        if (user.coupleId) {
            const couple = db.couples.find(c => c.id === user.coupleId);
            if (couple) {
                coupleData = {
                    id: couple.id,
                    loveScore: couple.loveScore,
                    homeItems: couple.homeItems,
                    photos: couple.photos,
                    createdAt: couple.createdAt
                };

                const partnerId = couple.user1 === user.id ? couple.user2 : couple.user1;
                partnerData = db.users.find(u => u.id === partnerId);
                if (partnerData) {
                    partnerData = {
                        id: partnerData.id,
                        username: partnerData.username
                    };
                }
            }
        }

        // 获取用户的任务
        const tasks = db.tasks.filter(t => t.receiverId === user.id);
        const sentTasks = db.tasks.filter(t => t.senderId === user.id);

        // 获取用户的信件
        const letters = db.letters.filter(l => l.receiverId === user.id);

        res.json({
            user: {
                id: user.id,
                username: user.username,
                partnerCode: user.partnerCode
            },
            couple: coupleData,
            partner: partnerData,
            tasks,
            sentTasks,
            letters
        });
    } catch (error) {
        console.error('获取用户数据错误:', error);
        res.status(500).json({ error: '获取数据失败' });
    }
});

// 签到
app.post('/api/checkin', (req, res) => {
    try {
        const { userId } = req.body;
        const user = db.users.find(u => u.id === userId);
        
        if (!user) {
            return res.status(400).json({ error: '用户不存在' });
        }

        const today = new Date().toDateString();
        
        // 检查是否已签到
        if (user.lastCheckIn === today) {
            return res.status(400).json({ error: '今日已签到' });
        }

        // 计算连续签到
        let streak = user.streak || 0;
        if (user.lastCheckIn) {
            const lastDate = new Date(user.lastCheckIn);
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            
            if (lastDate.toDateString() === yesterday.toDateString()) {
                streak++;
            } else {
                streak = 1;
            }
        } else {
            streak = 1;
        }

        user.lastCheckIn = today;
        user.streak = streak;
        user.coins = (user.coins || 0) + 20;

        // 更新情侣爱心值
        if (user.coupleId) {
            const couple = db.couples.find(c => c.id === user.coupleId);
            if (couple) {
                couple.loveScore = (couple.loveScore || 0) + 10;
                
                // 连续签到奖励
                if (streak >= 7) {
                    user.coins += 50;
                }
            }
        }

        saveDatabase(db);

        res.json({
            success: true,
            streak,
            coins: user.coins,
            loveScore: user.coupleId ? db.couples.find(c => c.id === user.coupleId)?.loveScore : 0
        });
    } catch (error) {
        console.error('签到错误:', error);
        res.status(500).json({ error: '签到失败' });
    }
});

// 发送任务
app.post('/api/task/send', (req, res) => {
    try {
        const { senderId, content, type, stars } = req.body;
        
        const sender = db.users.find(u => u.id === senderId);
        if (!sender || !sender.coupleId) {
            return res.status(400).json({ error: '无效用户' });
        }

        const couple = db.couples.find(c => c.id === sender.coupleId);
        const receiverId = couple.user1 === senderId ? couple.user2 : couple.user1;

        const task = {
            id: uuidv4(),
            senderId,
            receiverId,
            content,
            type,
            stars: parseInt(stars),
            completed: false,
            createdAt: new Date().toISOString()
        };

        db.tasks.push(task);
        saveDatabase(db);

        // 通知对方
        io.to(receiverId).emit('new_task', task);

        res.json({ success: true, task });
    } catch (error) {
        console.error('发送任务错误:', error);
        res.status(500).json({ error: '发送任务失败' });
    }
});

// 完成任务
app.post('/api/task/complete', (req, res) => {
    try {
        const { taskId, userId } = req.body;
        
        const task = db.tasks.find(t => t.id === taskId);
        if (!task || task.receiverId !== userId) {
            return res.status(400).json({ error: '无效任务' });
        }

        task.completed = true;
        task.completedAt = new Date().toISOString();

        // 奖励
        const user = db.users.find(u => u.id === userId);
        const reward = task.stars * 10;
        user.coins = (user.coins || 0) + reward;

        // 增加爱心值
        if (user.coupleId) {
            const couple = db.couples.find(c => c.id === user.coupleId);
            if (couple) {
                couple.loveScore = (couple.loveScore || 0) + 5;
            }
        }

        saveDatabase(db);

        // 通知对方
        io.to(task.senderId).emit('task_completed', { taskId, reward });

        res.json({ success: true, reward, coins: user.coins });
    } catch (error) {
        console.error('完成任务错误:', error);
        res.status(500).json({ error: '完成任务失败' });
    }
});

// 设置心情
app.post('/api/mood/set', (req, res) => {
    try {
        const { userId, mood } = req.body;
        
        const user = db.users.find(u => u.id === userId);
        if (!user) {
            return res.status(400).json({ error: '用户不存在' });
        }

        user.mood = mood;
        user.moodUpdatedAt = new Date().toISOString();
        saveDatabase(db);

        // 通知对方
        if (user.coupleId) {
            const couple = db.couples.find(c => c.id === user.coupleId);
            if (couple) {
                const partnerId = couple.user1 === userId ? couple.user2 : couple.user1;
                io.to(partnerId).emit('partner_mood', { mood, userId });
            }
        }

        res.json({ success: true, mood });
    } catch (error) {
        console.error('设置心情错误:', error);
        res.status(500).json({ error: '设置心情失败' });
    }
});

// 购买家具
app.post('/api/home/buy', (req, res) => {
    try {
        const { userId, item } = req.body;
        
        const user = db.users.find(u => u.id === userId);
        if (!user || !user.coupleId) {
            return res.status(400).json({ error: '无效用户' });
        }

        const couple = db.couples.find(c => c.id === user.coupleId);
        
        if (user.coins < item.price) {
            return res.status(400).json({ error: '金币不足' });
        }

        user.coins -= item.price;
        couple.homeItems = couple.homeItems || [];
        couple.homeItems.push({
            ...item,
            addedBy: userId,
            addedAt: new Date().toISOString()
        });

        saveDatabase(db);

        // 通知对方
        const partnerId = couple.user1 === userId ? couple.user2 : couple.user1;
        io.to(partnerId).emit('home_updated', { homeItems: couple.homeItems });

        res.json({ success: true, coins: user.coins, homeItems: couple.homeItems });
    } catch (error) {
        console.error('购买家具错误:', error);
        res.status(500).json({ error: '购买失败' });
    }
});

// 发送信件
app.post('/api/letter/send', (req, res) => {
    try {
        const { senderId, receiverId, content, sendTime } = req.body;
        
        const letter = {
            id: uuidv4(),
            senderId,
            receiverId,
            content,
            sendTime,
            read: false,
            createdAt: new Date().toISOString()
        };

        db.letters.push(letter);
        saveDatabase(db);

        res.json({ success: true, letter });
    } catch (error) {
        console.error('发送信件错误:', error);
        res.status(500).json({ error: '发送信件失败' });
    }
});

// 发送关怀（送伞/抱抱）
app.post('/api/care/send', (req, res) => {
    try {
        const { senderId, type } = req.body;
        
        const sender = db.users.find(u => u.id === senderId);
        if (!sender || !sender.coupleId) {
            return res.status(400).json({ error: '无效用户' });
        }

        const couple = db.couples.find(c => c.id === sender.coupleId);
        const partnerId = couple.user1 === senderId ? couple.user2 : couple.user1;

        // 扣除金币
        const cost = type === 'umbrella' ? 10 : 15;
        const loveBonus = type === 'umbrella' ? 5 : 8;
        
        sender.coins = (sender.coins || 0) - cost;
        couple.loveScore = (couple.loveScore || 0) + loveBonus;

        saveDatabase(db);

        // 通知对方
        io.to(partnerId).emit('care_received', { 
            type, 
            senderName: sender.username,
            loveBonus 
        });

        res.json({ success: true, coins: sender.coins, loveScore: couple.loveScore });
    } catch (error) {
        console.error('发送关怀错误:', error);
        res.status(500).json({ error: '发送关怀失败' });
    }
});

// ========== Socket.IO 实时通信 ==========

io.on('connection', (socket) => {
    console.log('用户连接:', socket.id);

    // 用户加入房间（用用户 ID 作为房间）
    socket.on('join', (userId) => {
        socket.join(userId);
        console.log(`用户 ${userId} 加入房间`);
    });

    // 实时消息
    socket.on('send_message', (data) => {
        const { senderId, receiverId, message } = data;
        io.to(receiverId).emit('new_message', {
            senderId,
            message,
            timestamp: new Date().toISOString()
        });
    });

    socket.on('disconnect', () => {
        console.log('用户断开连接:', socket.id);
    });
});

// 启动服务器
server.listen(PORT, () => {
    console.log(`💕 同心岛服务器运行在 http://localhost:${PORT}`);
});
