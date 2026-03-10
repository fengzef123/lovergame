// 💕 同心岛 - MongoDB 版本服务器

require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');
const { MongoClient } = require('mongodb');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017';

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// MongoDB 连接
let db;
let usersCollection;
let couplesCollection;
let tasksCollection;
let lettersCollection;

async function connectDB() {
    try {
        const client = new MongoClient(MONGODB_URI);
        await client.connect();
        db = client.db('lover-game');
        
        usersCollection = db.collection('users');
        couplesCollection = db.collection('couples');
        tasksCollection = db.collection('tasks');
        lettersCollection = db.collection('letters');
        
        // 创建索引
        await usersCollection.createIndex({ username: 1 }, { unique: true });
        await usersCollection.createIndex({ partnerCode: 1 }, { unique: true });
        
        console.log('✅ MongoDB 连接成功');
    } catch (error) {
        console.error('❌ MongoDB 连接失败:', error);
        console.log('⚠️ 使用内存存储（重启后数据丢失）');
    }
}

connectDB();

// 内存存储（降级方案）
const memoryDB = {
    users: [],
    couples: [],
    tasks: [],
    letters: []
};

// ========== API 路由 ==========

// 用户注册
app.post('/api/register', async (req, res) => {
    try {
        const { username, password, partnerCode } = req.body;
        
        if (!username || !password) {
            return res.status(400).json({ error: '用户名和密码不能为空' });
        }

        // 检查用户名是否已存在
        const existingUser = db 
            ? await usersCollection.findOne({ username })
            : memoryDB.users.find(u => u.username === username);
            
        if (existingUser) {
            return res.status(400).json({ error: '用户名已存在' });
        }

        // 创建用户
        const userId = uuidv4();
        const hashedPassword = await bcrypt.hash(password, 10);
        const userPartnerCode = partnerCode || uuidv4().substring(0, 6).toUpperCase();
        
        const user = {
            id: userId,
            username,
            password: hashedPassword,
            partnerCode: userPartnerCode,
            coupleId: null,
            createdAt: new Date()
        };

        if (db) {
            await usersCollection.insertOne(user);
        } else {
            memoryDB.users.push(user);
        }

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
        
        const user = db 
            ? await usersCollection.findOne({ username })
            : memoryDB.users.find(u => u.username === username);
            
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
app.post('/api/couple/bind', async (req, res) => {
    try {
        const { userId, partnerCode } = req.body;
        
        const user = db 
            ? await usersCollection.findOne({ id: userId })
            : memoryDB.users.find(u => u.id === userId);
            
        if (!user) {
            return res.status(400).json({ error: '用户不存在' });
        }

        const partner = db 
            ? await usersCollection.findOne({ partnerCode: partnerCode.toUpperCase() })
            : memoryDB.users.find(u => u.partnerCode === partnerCode.toUpperCase());
            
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
            createdAt: new Date(),
            loveScore: 0,
            homeItems: [],
            photos: []
        };

        if (db) {
            await couplesCollection.insertOne(couple);
            await usersCollection.updateOne({ id: user.id }, { $set: { coupleId } });
            await usersCollection.updateOne({ id: partner.id }, { $set: { coupleId } });
        } else {
            memoryDB.couples.push(couple);
            user.coupleId = coupleId;
            partner.coupleId = coupleId;
        }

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
app.get('/api/user/:userId', async (req, res) => {
    try {
        const user = db 
            ? await usersCollection.findOne({ id: req.params.userId })
            : memoryDB.users.find(u => u.id === req.params.userId);
            
        if (!user) {
            return res.status(400).json({ error: '用户不存在' });
        }

        let coupleData = null;
        let partnerData = null;

        if (user.coupleId) {
            const couple = db 
                ? await couplesCollection.findOne({ id: user.coupleId })
                : memoryDB.couples.find(c => c.id === user.coupleId);
                
            if (couple) {
                coupleData = {
                    id: couple.id,
                    loveScore: couple.loveScore,
                    homeItems: couple.homeItems,
                    photos: couple.photos,
                    createdAt: couple.createdAt
                };

                const partnerId = couple.user1 === user.id ? couple.user2 : couple.user1;
                partnerData = db 
                    ? await usersCollection.findOne({ id: partnerId })
                    : memoryDB.users.find(u => u.id === partnerId);
                    
                if (partnerData) {
                    partnerData = {
                        id: partnerData.id,
                        username: partnerData.username
                    };
                }
            }
        }

        // 获取用户的任务
        const tasks = db 
            ? await tasksCollection.find({ receiverId: user.id }).toArray()
            : memoryDB.tasks.filter(t => t.receiverId === user.id);
            
        const sentTasks = db 
            ? await tasksCollection.find({ senderId: user.id }).toArray()
            : memoryDB.tasks.filter(t => t.senderId === user.id);

        // 获取用户的信件
        const letters = db 
            ? await lettersCollection.find({ receiverId: user.id }).toArray()
            : memoryDB.letters.filter(l => l.receiverId === user.id);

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
app.post('/api/checkin', async (req, res) => {
    try {
        const { userId } = req.body;
        
        const user = db 
            ? await usersCollection.findOne({ id: userId })
            : memoryDB.users.find(u => u.id === userId);
            
        if (!user) {
            return res.status(400).json({ error: '用户不存在' });
        }

        const today = new Date().toDateString();
        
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

        const update = { lastCheckIn: today, streak };
        let loveScore = 0;

        if (user.coupleId) {
            const couple = db 
                ? await couplesCollection.findOne({ id: user.coupleId })
                : memoryDB.couples.find(c => c.id === user.coupleId);
                
            if (couple) {
                const newLoveScore = (couple.loveScore || 0) + 10;
                
                if (db) {
                    await couplesCollection.updateOne({ id: user.coupleId }, { $set: { loveScore: newLoveScore } });
                } else {
                    couple.loveScore = newLoveScore;
                }
                
                loveScore = newLoveScore;
                
                if (streak >= 7) {
                    update.coins = (user.coins || 0) + 70;
                } else {
                    update.coins = (user.coins || 0) + 20;
                }
            }
        }

        if (db) {
            await usersCollection.updateOne({ id: userId }, { $set: update });
        } else {
            Object.assign(user, update);
        }

        res.json({
            success: true,
            streak,
            coins: update.coins || user.coins,
            loveScore
        });
    } catch (error) {
        console.error('签到错误:', error);
        res.status(500).json({ error: '签到失败' });
    }
});

// 发送任务
app.post('/api/task/send', async (req, res) => {
    try {
        const { senderId, content, type, stars } = req.body;
        
        const sender = db 
            ? await usersCollection.findOne({ id: senderId })
            : memoryDB.users.find(u => u.id === senderId);
            
        if (!sender || !sender.coupleId) {
            return res.status(400).json({ error: '无效用户' });
        }

        const couple = db 
            ? await couplesCollection.findOne({ id: sender.coupleId })
            : memoryDB.couples.find(c => c.id === sender.coupleId);
            
        const receiverId = couple.user1 === senderId ? couple.user2 : couple.user1;

        const task = {
            id: uuidv4(),
            senderId,
            receiverId,
            content,
            type,
            stars: parseInt(stars),
            completed: false,
            createdAt: new Date()
        };

        if (db) {
            await tasksCollection.insertOne(task);
        } else {
            memoryDB.tasks.push(task);
        }

        io.to(receiverId).emit('new_task', task);

        res.json({ success: true, task });
    } catch (error) {
        console.error('发送任务错误:', error);
        res.status(500).json({ error: '发送任务失败' });
    }
});

// 完成任务
app.post('/api/task/complete', async (req, res) => {
    try {
        const { taskId, userId } = req.body;
        
        const task = db 
            ? await tasksCollection.findOne({ id: taskId })
            : memoryDB.tasks.find(t => t.id === taskId);
            
        if (!task || task.receiverId !== userId) {
            return res.status(400).json({ error: '无效任务' });
        }

        task.completed = true;
        task.completedAt = new Date();

        const user = db 
            ? await usersCollection.findOne({ id: userId })
            : memoryDB.users.find(u => u.id === userId);
            
        const reward = task.stars * 10;
        const newCoins = (user.coins || 0) + reward;

        if (db) {
            await tasksCollection.updateOne({ id: taskId }, { $set: { completed: true, completedAt: task.completedAt } });
            await usersCollection.updateOne({ id: userId }, { $set: { coins: newCoins } });
            
            if (user.coupleId) {
                await couplesCollection.updateOne({ id: user.coupleId }, { $inc: { loveScore: 5 } });
            }
        } else {
            task.completed = true;
            user.coins = newCoins;
            if (user.coupleId) {
                const couple = memoryDB.couples.find(c => c.id === user.coupleId);
                if (couple) couple.loveScore += 5;
            }
        }

        io.to(task.senderId).emit('task_completed', { taskId, reward });

        res.json({ success: true, reward, coins: newCoins });
    } catch (error) {
        console.error('完成任务错误:', error);
        res.status(500).json({ error: '完成任务失败' });
    }
});

// 设置心情
app.post('/api/mood/set', async (req, res) => {
    try {
        const { userId, mood } = req.body;
        
        const user = db 
            ? await usersCollection.findOne({ id: userId })
            : memoryDB.users.find(u => u.id === userId);
            
        if (!user) {
            return res.status(400).json({ error: '用户不存在' });
        }

        if (db) {
            await usersCollection.updateOne({ id: userId }, { $set: { mood, moodUpdatedAt: new Date() } });
        } else {
            user.mood = mood;
            user.moodUpdatedAt = new Date();
        }

        if (user.coupleId) {
            const couple = db 
                ? await couplesCollection.findOne({ id: user.coupleId })
                : memoryDB.couples.find(c => c.id === user.coupleId);
                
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
app.post('/api/home/buy', async (req, res) => {
    try {
        const { userId, item } = req.body;
        
        const user = db 
            ? await usersCollection.findOne({ id: userId })
            : memoryDB.users.find(u => u.id === userId);
            
        if (!user || !user.coupleId) {
            return res.status(400).json({ error: '无效用户' });
        }

        const couple = db 
            ? await couplesCollection.findOne({ id: user.coupleId })
            : memoryDB.couples.find(c => c.id === user.coupleId);
        
        if (user.coins < item.price) {
            return res.status(400).json({ error: '金币不足' });
        }

        const newCoins = user.coins - item.price;
        
        if (db) {
            await usersCollection.updateOne({ id: userId }, { $set: { coins: newCoins } });
            await couplesCollection.updateOne({ id: user.coupleId }, { $push: { homeItems: { ...item, addedBy: userId, addedAt: new Date() } } });
        } else {
            user.coins = newCoins;
            couple.homeItems = couple.homeItems || [];
            couple.homeItems.push({ ...item, addedBy: userId, addedAt: new Date() });
        }

        const partnerId = couple.user1 === userId ? couple.user2 : couple.user1;
        const updatedHomeItems = db 
            ? (await couplesCollection.findOne({ id: user.coupleId })).homeItems
            : couple.homeItems;
            
        io.to(partnerId).emit('home_updated', { homeItems: updatedHomeItems });

        res.json({ success: true, coins: newCoins, homeItems: updatedHomeItems });
    } catch (error) {
        console.error('购买家具错误:', error);
        res.status(500).json({ error: '购买失败' });
    }
});

// 发送信件
app.post('/api/letter/send', async (req, res) => {
    try {
        const { senderId, receiverId, content, sendTime } = req.body;
        
        const letter = {
            id: uuidv4(),
            senderId,
            receiverId,
            content,
            sendTime: sendTime ? new Date(sendTime) : new Date(),
            read: false,
            createdAt: new Date()
        };

        if (db) {
            await lettersCollection.insertOne(letter);
        } else {
            memoryDB.letters.push(letter);
        }

        res.json({ success: true, letter });
    } catch (error) {
        console.error('发送信件错误:', error);
        res.status(500).json({ error: '发送信件失败' });
    }
});

// 发送关怀
app.post('/api/care/send', async (req, res) => {
    try {
        const { senderId, type } = req.body;
        
        const sender = db 
            ? await usersCollection.findOne({ id: senderId })
            : memoryDB.users.find(u => u.id === senderId);
            
        if (!sender || !sender.coupleId) {
            return res.status(400).json({ error: '无效用户' });
        }

        const couple = db 
            ? await couplesCollection.findOne({ id: sender.coupleId })
            : memoryDB.couples.find(c => c.id === sender.coupleId);
            
        const partnerId = couple.user1 === senderId ? couple.user2 : couple.user1;

        const cost = type === 'umbrella' ? 10 : 15;
        const loveBonus = type === 'umbrella' ? 5 : 8;
        
        const newCoins = (sender.coins || 0) - cost;
        const newLoveScore = (couple.loveScore || 0) + loveBonus;

        if (db) {
            await usersCollection.updateOne({ id: senderId }, { $set: { coins: newCoins } });
            await couplesCollection.updateOne({ id: sender.coupleId }, { $set: { loveScore: newLoveScore } });
        } else {
            sender.coins = newCoins;
            couple.loveScore = newLoveScore;
        }

        io.to(partnerId).emit('care_received', { type, senderName: sender.username, loveBonus });

        res.json({ success: true, coins: newCoins, loveScore: newLoveScore });
    } catch (error) {
        console.error('发送关怀错误:', error);
        res.status(500).json({ error: '发送关怀失败' });
    }
});

// Socket.IO
io.on('connection', (socket) => {
    console.log('用户连接:', socket.id);

    socket.on('join', (userId) => {
        socket.join(userId);
        console.log(`用户 ${userId} 加入房间`);
    });

    socket.on('send_message', (data) => {
        const { senderId, receiverId, message } = data;
        io.to(receiverId).emit('new_message', { senderId, message, timestamp: new Date() });
    });

    socket.on('disconnect', () => {
        console.log('用户断开连接:', socket.id);
    });
});

// 启动服务器
server.listen(PORT, () => {
    console.log(`💕 同心岛服务器运行在 http://localhost:${PORT}`);
});
