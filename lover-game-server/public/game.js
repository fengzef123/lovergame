// 💕 同心岛 - 游戏逻辑（联网版）

class LoveIslandOnline {
    constructor() {
        // 服务器地址（部署时修改）
        this.serverUrl = window.location.origin;
        
        // 用户数据
        this.user = null;
        this.partner = null;
        this.couple = null;
        this.tasks = [];
        this.sentTasks = [];
        this.letters = [];
        
        // Socket 连接
        this.socket = null;
        this.isConnected = false;
        
        // 默契问答
        this.currentQuiz = 0;
        this.quizQuestions = [
            { question: "第一次见面时，我穿的是什么颜色的衣服？", options: ["白色", "黑色", "蓝色", "红色"], answer: 0 },
            { question: "我最喜欢的季节是？", options: ["春天", "夏天", "秋天", "冬天"], answer: 2 },
            { question: "我们第一次约会的地点是？", options: ["电影院", "餐厅", "公园", "咖啡厅"], answer: 3 },
            { question: "我最爱吃的食物是？", options: ["火锅", "日料", "西餐", "中餐"], answer: 0 },
            { question: "我最想去旅行的地方是？", options: ["海边", "山区", "城市", "乡村"], answer: 0 },
            { question: "我平时最喜欢的休闲活动是？", options: ["看电影", "读书", "运动", "打游戏"], answer: 0 },
            { question: "我的生日在哪个季节？", options: ["春", "夏", "秋", "冬"], answer: 1 },
            { question: "我最喜欢的颜色是？", options: ["粉色", "蓝色", "绿色", "紫色"], answer: 0 },
            { question: "早上我通常是？", options: ["早起鸟", "夜猫子", "看心情", "被闹钟叫醒"], answer: 3 },
            { question: "我最喜欢的沟通方式是？", options: ["文字", "语音", "视频", "见面"], answer: 3 }
        ];

        // 家具商店
        this.furnitureStore = [
            { emoji: '🛋️', name: '沙发', price: 50 },
            { emoji: '🪑', name: '椅子', price: 30 },
            { emoji: '🪴', name: '绿植', price: 20 },
            { emoji: '🖼️', name: '挂画', price: 40 },
            { emoji: '📺', name: '电视', price: 80 },
            { emoji: '🛏️', name: '床', price: 100 },
            { emoji: '🪞', name: '镜子', price: 35 },
            { emoji: '🕯️', name: '蜡烛', price: 15 },
            { emoji: '🧸', name: '玩偶', price: 25 },
            { emoji: '📚', name: '书架', price: 45 },
            { emoji: '🎸', name: '吉他', price: 60 },
            { emoji: '🌺', name: '花瓶', price: 30 }
        ];

        // 心情映射
        this.moodMap = {
            'sunny': { emoji: '☀️', label: '晴天' },
            'cloudy': { emoji: '☁️', label: '多云' },
            'rainy': { emoji: '🌧️', label: '雨天' },
            'thunder': { emoji: '⛈️', label: '雷雨' },
            'happy': { emoji: '😄', label: '开心' }
        };

        // 日历状态
        this.currentYear = new Date().getFullYear();
        this.currentMonth = new Date().getMonth();

        // 初始化
        this.init();
    }

    // 初始化
    init() {
        // 检查本地存储的登录状态
        const savedUser = localStorage.getItem('loverGame_user');
        if (savedUser) {
            this.user = JSON.parse(savedUser);
            this.connectSocket();
            this.loadUserData();
        }
    }

    // 连接 Socket
    connectSocket() {
        if (!this.user) return;

        this.socket = io(this.serverUrl);
        
        this.socket.on('connect', () => {
            console.log('✅ 服务器已连接');
            this.isConnected = true;
            this.socket.emit('join', this.user.id);
            this.updateConnectionStatus('已连接');
        });

        this.socket.on('disconnect', () => {
            console.log('❌ 服务器已断开');
            this.isConnected = false;
            this.updateConnectionStatus('已断开');
        });

        // 实时事件
        this.socket.on('new_task', (task) => {
            this.showToast(`📝 TA 给你发了新任务！`);
            this.tasks.push(task);
            this.renderTasks();
        });

        this.socket.on('task_completed', (data) => {
            this.showToast(`🎉 TA 完成了你的任务！爱心 +5`);
            if (this.couple) {
                this.couple.loveScore += 5;
                this.updateUI();
            }
        });

        this.socket.on('partner_mood', (data) => {
            this.partner.mood = data.mood;
            this.updatePartnerMood();
            this.showToast(`${this.partner.username} 更新了心情`);
        });

        this.socket.on('home_updated', (data) => {
            if (this.couple) {
                this.couple.homeItems = data.homeItems;
                this.renderFurniture();
            }
        });

        this.socket.on('care_received', (data) => {
            const emoji = data.type === 'umbrella' ? '🌂' : '🤗';
            this.showToast(`${emoji} 你收到了 ${data.senderName} 的关怀！爱心 +${data.loveBonus}`);
        });

        this.socket.on('new_message', (data) => {
            this.showToast(`💬 收到新消息`);
        });
    }

    // 更新连接状态
    updateConnectionStatus(status) {
        const statusEl = document.getElementById('connection-status');
        if (statusEl) {
            statusEl.textContent = status;
        }
    }

    // 显示注册表单
    showRegister() {
        document.getElementById('login-form').style.display = 'none';
        document.getElementById('register-form').style.display = 'block';
    }

    // 显示登录表单
    showLogin() {
        document.getElementById('register-form').style.display = 'none';
        document.getElementById('login-form').style.display = 'block';
    }

    // 显示绑定表单
    showBind() {
        document.getElementById('register-form').style.display = 'none';
        document.getElementById('bind-form').style.display = 'block';
        document.getElementById('my-partner-code').textContent = this.user.partnerCode;
    }

    // 跳过绑定
    skipBind() {
        document.getElementById('bind-form').style.display = 'none';
        document.getElementById('auth-page').classList.remove('active');
        document.getElementById('game-page').classList.add('active');
        this.updateUI();
        this.showTab('checkin');
    }

    // 注册
    async register() {
        const username = document.getElementById('register-username').value.trim();
        const password = document.getElementById('register-password').value;
        const passwordConfirm = document.getElementById('register-password-confirm').value;
        const partnerCode = document.getElementById('register-partner-code').value.trim().toUpperCase();

        if (!username || !password) {
            this.showModal('提示', '请填写用户名和密码');
            return;
        }

        if (username.length < 4 || username.length > 20) {
            this.showModal('提示', '用户名长度 4-20 字符');
            return;
        }

        if (password.length < 6) {
            this.showModal('提示', '密码至少 6 位');
            return;
        }

        if (password !== passwordConfirm) {
            this.showModal('提示', '两次密码不一致');
            return;
        }

        try {
            const response = await fetch(`${this.serverUrl}/api/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password, partnerCode })
            });

            const data = await response.json();

            if (response.ok) {
                this.user = data.user;
                localStorage.setItem('loverGame_user', JSON.stringify(this.user));
                
                if (data.user.coupleId) {
                    // 已绑定，直接进入游戏
                    this.connectSocket();
                    this.loadUserData();
                } else if (partnerCode) {
                    // 注册时填写了邀请码，自动绑定
                    await this.bindCouple();
                } else {
                    // 未绑定，显示绑定界面
                    this.showBind();
                }
            } else {
                this.showModal('注册失败', data.error);
            }
        } catch (error) {
            console.error('注册错误:', error);
            this.showModal('错误', '网络连接失败，请稍后重试');
        }
    }

    // 登录
    async login() {
        const username = document.getElementById('login-username').value.trim();
        const password = document.getElementById('login-password').value;

        if (!username || !password) {
            this.showModal('提示', '请填写用户名和密码');
            return;
        }

        try {
            const response = await fetch(`${this.serverUrl}/api/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });

            const data = await response.json();

            if (response.ok) {
                this.user = data.user;
                localStorage.setItem('loverGame_user', JSON.stringify(this.user));
                
                this.connectSocket();
                this.loadUserData();
            } else {
                this.showModal('登录失败', data.error);
            }
        } catch (error) {
            console.error('登录错误:', error);
            this.showModal('错误', '网络连接失败，请稍后重试');
        }
    }

    // 绑定情侣
    async bindCouple() {
        const partnerCode = document.getElementById('bind-partner-code').value.trim().toUpperCase();

        if (!partnerCode) {
            this.showModal('提示', '请填写 TA 的邀请码');
            return;
        }

        try {
            const response = await fetch(`${this.serverUrl}/api/couple/bind`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: this.user.id, partnerCode })
            });

            const data = await response.json();

            if (response.ok) {
                this.user.coupleId = data.couple.id;
                this.partner = data.couple.partner;
                localStorage.setItem('loverGame_user', JSON.stringify(this.user));
                
                this.showModal('💑 绑定成功', `你和 ${this.partner.username} 成为情侣啦！`);
                
                setTimeout(() => {
                    document.getElementById('bind-form').style.display = 'none';
                    document.getElementById('auth-page').classList.remove('active');
                    document.getElementById('game-page').classList.add('active');
                    this.loadUserData();
                    this.showTab('checkin');
                }, 1500);
            } else {
                this.showModal('绑定失败', data.error);
            }
        } catch (error) {
            console.error('绑定错误:', error);
            this.showModal('错误', '网络连接失败');
        }
    }

    // 加载用户数据
    async loadUserData() {
        try {
            const response = await fetch(`${this.serverUrl}/api/user/${this.user.id}`);
            const data = await response.json();

            if (response.ok) {
                this.user = { ...this.user, ...data.user };
                this.partner = data.partner;
                this.couple = data.couple;
                this.tasks = data.tasks || [];
                this.sentTasks = data.sentTasks || [];
                this.letters = data.letters || [];

                document.getElementById('auth-page').classList.remove('active');
                document.getElementById('game-page').classList.add('active');
                
                this.updateUI();
                this.showTab('checkin');
            }
        } catch (error) {
            console.error('加载数据错误:', error);
        }
    }

    // 更新 UI
    updateUI() {
        if (!this.user) return;

        // 用户信息
        document.getElementById('display-name').textContent = this.user.username;
        
        // 统计数据
        if (this.couple) {
            document.getElementById('love-score').textContent = this.couple.loveScore || 0;
        }
        
        // 金币和签到
        const coins = localStorage.getItem(`loverGame_coins_${this.user.id}`) || 100;
        document.getElementById('coins').textContent = coins;
        
        const streak = localStorage.getItem(`loverGame_streak_${this.user.id}`) || 0;
        document.getElementById('streak-count').textContent = streak;

        // 对方信息
        if (this.partner) {
            document.getElementById('partner-display').textContent = `${this.partner.username}的岛屿`;
        }

        // 心情
        this.updatePartnerMood();

        // 签到状态
        this.updateCheckInStatus();

        // 任务
        this.renderTasks();

        // 家具
        this.renderFurniture();

        // 照片
        this.renderPhotos();

        // 信件
        this.renderLetters();
    }

    // 更新对方心情
    updatePartnerMood() {
        if (this.partner && this.partner.mood) {
            const moodInfo = this.moodMap[this.partner.mood];
            document.getElementById('partner-weather').textContent = `${moodInfo.emoji} ${moodInfo.label}`;
            document.getElementById('partner-mood').textContent = moodInfo.label;

            if (this.partner.mood === 'rainy' || this.partner.mood === 'thunder') {
                document.getElementById('mood-actions').style.display = 'flex';
            } else {
                document.getElementById('mood-actions').style.display = 'none';
            }
        }
    }

    // 签到
    async checkIn() {
        try {
            const response = await fetch(`${this.serverUrl}/api/checkin`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: this.user.id })
            });

            const data = await response.json();

            if (response.ok) {
                localStorage.setItem(`loverGame_streak_${this.user.id}`, data.streak);
                localStorage.setItem(`loverGame_coins_${this.user.id}`, data.coins);
                
                if (this.couple) {
                    this.couple.loveScore = data.loveScore;
                }

                this.showToast(`✅ 签到成功！连续 ${data.streak} 天，金币 +20`);
                this.updateUI();
                this.updateCheckInStatus();
            } else {
                this.showModal('提示', data.error);
            }
        } catch (error) {
            console.error('签到错误:', error);
            this.showModal('错误', '签到失败');
        }
    }

    // 更新签到状态
    updateCheckInStatus() {
        const today = new Date().toDateString();
        const lastCheckIn = localStorage.getItem(`loverGame_lastCheckIn_${this.user.id}`);
        const btn = document.getElementById('checkin-btn');
        const statusDiv = document.getElementById('checkin-status');

        if (lastCheckIn === today) {
            statusDiv.innerHTML = '<div class="checkin-icon">✅</div><div class="checkin-text">今日已签到</div>';
            btn.textContent = '已签到 ✓';
            btn.disabled = true;
        } else {
            statusDiv.innerHTML = '<div class="checkin-icon">🌅</div><div class="checkin-text">今日尚未签到</div>';
            btn.textContent = '心跳签到 💓';
            btn.disabled = false;
        }

        this.renderCalendar();
    }

    // 渲染日历
    renderCalendar() {
        const calendar = document.getElementById('checkin-calendar');
        const monthDisplay = document.getElementById('checkin-month');
        const year = this.currentYear;
        const month = this.currentMonth;
        
        // 更新月份显示
        monthDisplay.textContent = `${year}年${month + 1}月`;
        
        const today = new Date();
        const totalDays = new Date(year, month + 1, 0).getDate();
        const startDay = new Date(year, month, 1).getDay();

        let html = '';
        // 星期头已经在 HTML 中静态定义了
        
        // 空白天数
        for (let i = 0; i < startDay; i++) {
            html += '<div class="calendar-day" style="background:transparent"></div>';
        }

        const lastCheckIn = localStorage.getItem(`loverGame_lastCheckIn_${this.user.id}`);
        for (let day = 1; day <= totalDays; day++) {
            const date = new Date(year, month, day);
            const isToday = date.toDateString() === today.toDateString();
            const isChecked = lastCheckIn === date.toDateString();
            const isFuture = date > today;

            if (isFuture) {
                html += `<div class="calendar-day" style="opacity:0.4">${day}</div>`;
            } else {
                html += `<div class="calendar-day ${isChecked ? 'checked' : ''} ${isToday ? 'today' : ''}">${day}</div>`;
            }
        }

        calendar.innerHTML = html;
    }

    // 上个月
    prevMonth() {
        this.currentMonth--;
        if (this.currentMonth < 0) {
            this.currentMonth = 11;
            this.currentYear--;
        }
        this.renderCalendar();
    }

    // 下个月
    nextMonth() {
        this.currentMonth++;
        if (this.currentMonth > 11) {
            this.currentMonth = 0;
            this.currentYear++;
        }
        this.renderCalendar();
    }

    // 发送任务
    async sendTask() {
        const type = document.getElementById('task-type').value;
        const content = document.getElementById('task-content').value.trim();
        const stars = document.getElementById('task-stars').value;

        if (!content) {
            this.showModal('提示', '请填写任务内容');
            return;
        }

        if (!this.partner) {
            this.showModal('提示', '请先绑定情侣');
            return;
        }

        try {
            const response = await fetch(`${this.serverUrl}/api/task/send`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    senderId: this.user.id,
                    content,
                    type,
                    stars
                })
            });

            const data = await response.json();

            if (response.ok) {
                this.showToast('✅ 任务已发送给 TA');
                document.getElementById('task-content').value = '';
            } else {
                this.showModal('错误', data.error);
            }
        } catch (error) {
            console.error('发送任务错误:', error);
            this.showModal('错误', '发送失败');
        }
    }

    // 完成任务
    async completeTask(taskId) {
        try {
            const response = await fetch(`${this.serverUrl}/api/task/complete`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ taskId, userId: this.user.id })
            });

            const data = await response.json();

            if (response.ok) {
                localStorage.setItem(`loverGame_coins_${this.user.id}`, data.coins);
                this.showToast(`🎉 任务完成！金币 +${data.reward}`);
                
                const task = this.tasks.find(t => t.id === taskId);
                if (task) task.completed = true;
                
                this.renderTasks();
                this.updateUI();
            } else {
                this.showModal('错误', data.error);
            }
        } catch (error) {
            console.error('完成任务错误:', error);
        }
    }

    // 渲染任务
    renderTasks() {
        const receivedDiv = document.getElementById('received-tasks');
        
        if (!this.tasks || this.tasks.length === 0) {
            receivedDiv.innerHTML = '<div class="empty-state">暂无任务</div>';
            return;
        }

        let html = '';
        this.tasks.forEach(task => {
            const stars = '⭐'.repeat(task.stars);
            html += `
                <div class="task-item ${task.completed ? 'completed' : ''}">
                    <div>
                        <div>${task.content}</div>
                        <div class="task-stars">${stars}</div>
                    </div>
                    ${!task.completed ? 
                        `<button onclick="app.completeTask('${task.id}')" class="btn-primary" style="padding:8px 15px;font-size:0.9rem">完成 ✓</button>` : 
                        '<span style="color:#4CAF50">已完成 ✓</span>'
                    }
                </div>
            `;
        });

        receivedDiv.innerHTML = html;
    }

    // 设置心情
    async setMood(mood) {
        try {
            const response = await fetch(`${this.serverUrl}/api/mood/set`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: this.user.id, mood })
            });

            if (response.ok) {
                this.user.mood = mood;
                const moodInfo = this.moodMap[mood];
                document.getElementById('user-weather').textContent = `${moodInfo.emoji} ${moodInfo.label}`;
                document.getElementById('current-mood').textContent = moodInfo.label;
                this.showToast(`心情已更新：${moodInfo.label}`);
            }
        } catch (error) {
            console.error('设置心情错误:', error);
        }
    }

    // 送伞
    async sendComfort() {
        await this.sendCare('umbrella');
    }

    // 送抱抱
    async sendHug() {
        await this.sendCare('hug');
    }

    // 发送关怀
    async sendCare(type) {
        try {
            const response = await fetch(`${this.serverUrl}/api/care/send`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ senderId: this.user.id, type })
            });

            const data = await response.json();

            if (response.ok) {
                localStorage.setItem(`loverGame_coins_${this.user.id}`, data.coins);
                if (this.couple) this.couple.loveScore = data.loveScore;
                
                const emoji = type === 'umbrella' ? '🌂' : '🤗';
                this.showToast(`${emoji} 关怀已送达！`);
                this.updateUI();
            } else {
                this.showModal('错误', data.error);
            }
        } catch (error) {
            console.error('发送关怀错误:', error);
        }
    }

    // 购买家具
    buyFurniture() {
        let html = '<div class="furniture-grid">';
        this.furnitureStore.forEach((item, index) => {
            html += `
                <div class="furniture-item" onclick="app.purchaseFurniture(${index})">
                    <div class="furniture-emoji">${item.emoji}</div>
                    <div class="furniture-name">${item.name}</div>
                    <div class="furniture-price">🪙 ${item.price}</div>
                </div>
            `;
        });
        html += '</div>';

        this.showModal('🪑 家具商店', html);
    }

    // 购买家具
    async purchaseFurniture(index) {
        const item = this.furnitureStore[index];
        const coins = parseInt(localStorage.getItem(`loverGame_coins_${this.user.id}`) || 100);
        
        if (coins < item.price) {
            this.showModal('金币不足', '还需要努力赚金币哦~ 💪');
            return;
        }

        if (!this.couple) {
            this.showModal('提示', '请先绑定情侣');
            return;
        }

        try {
            const response = await fetch(`${this.serverUrl}/api/home/buy`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: this.user.id, item })
            });

            const data = await response.json();

            if (response.ok) {
                localStorage.setItem(`loverGame_coins_${this.user.id}`, data.coins);
                this.couple.homeItems = data.homeItems;
                this.showToast(`购买了 ${item.emoji} ${item.name}！`);
                this.renderFurniture();
                this.updateUI();
                this.closeModal();
            } else {
                this.showModal('错误', data.error);
            }
        } catch (error) {
            console.error('购买家具错误:', error);
        }
    }

    // 渲染家具
    renderFurniture() {
        const itemsDiv = document.getElementById('room-items');
        
        if (!this.couple || !this.couple.homeItems || this.couple.homeItems.length === 0) {
            itemsDiv.innerHTML = '<div style="color:#999;padding:20px">还没有家具，去商店逛逛吧~</div>';
            return;
        }

        let html = '';
        this.couple.homeItems.forEach(item => {
            html += `<div class="room-item">${item.emoji}</div>`;
        });
        itemsDiv.innerHTML = html;
    }

    // 添加照片
    addPhoto() {
        const photos = ['📷', '🖼️', '🌅', '🌸', '💕', '🎉', '', '✈️'];
        const randomPhoto = photos[Math.floor(Math.random() * photos.length)];
        
        if (!this.couple) {
            this.showModal('提示', '请先绑定情侣');
            return;
        }

        if (!this.couple.photos) this.couple.photos = [];
        this.couple.photos.push({ emoji: randomPhoto, date: new Date().toLocaleDateString() });
        
        this.renderPhotos();
        this.showToast('照片已添加 📷');
    }

    // 渲染照片
    renderPhotos() {
        const wallDiv = document.getElementById('photo-wall');
        
        if (!this.couple || !this.couple.photos || this.couple.photos.length === 0) {
            wallDiv.innerHTML = '<div style="grid-column:1/-1;text-align:center;color:#999;padding:20px">还没有照片</div>';
            return;
        }

        let html = '';
        this.couple.photos.slice(0, 9).forEach(photo => {
            html += `<div class="photo-item">${photo.emoji}</div>`;
        });
        wallDiv.innerHTML = html;
    }

    // 发送信件
    async sendLetter() {
        const content = document.getElementById('letter-content').value.trim();
        const time = document.getElementById('letter-time').value;

        if (!content) {
            this.showModal('提示', '写点什么吧~ 💌');
            return;
        }

        if (!this.partner) {
            this.showModal('提示', '请先绑定情侣');
            return;
        }

        try {
            const response = await fetch(`${this.serverUrl}/api/letter/send`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    senderId: this.user.id,
                    receiverId: this.partner.id,
                    content,
                    sendTime: time ? new Date(time).toISOString() : new Date().toISOString()
                })
            });

            if (response.ok) {
                this.showToast('✉️ 信件已发送');
                document.getElementById('letter-content').value = '';
                document.getElementById('letter-time').value = '';
            }
        } catch (error) {
            console.error('发送信件错误:', error);
        }
    }

    // 渲染信件
    renderLetters() {
        const listDiv = document.getElementById('letter-list');
        
        if (!this.letters || this.letters.length === 0) {
            listDiv.innerHTML = '<div class="empty-state">暂无信件</div>';
            return;
        }

        let html = '';
        this.letters.forEach(letter => {
            html += `
                <div class="letter-item">
                    <div>${letter.content.substring(0, 50)}${letter.content.length > 50 ? '...' : ''}</div>
                    <div class="letter-time">📅 ${new Date(letter.sendTime).toLocaleString()}</div>
                </div>
            `;
        });
        listDiv.innerHTML = html;
    }

    // 默契问答
    loadQuiz() {
        const question = this.quizQuestions[this.currentQuiz % this.quizQuestions.length];
        document.getElementById('quiz-question').textContent = question.question;

        const optionsDiv = document.getElementById('quiz-options');
        let html = '';
        question.options.forEach((option, index) => {
            html += `<div class="quiz-option" onclick="app.answerQuiz(${index})">${option}</div>`;
        });
        optionsDiv.innerHTML = html;

        document.getElementById('quiz-result').style.display = 'none';
        document.getElementById('next-quiz-btn').style.display = 'none';
        document.getElementById('quiz-card').style.display = 'block';
    }

    answerQuiz(selectedIndex) {
        const question = this.quizQuestions[this.currentQuiz % this.quizQuestions.length];
        const isCorrect = selectedIndex === question.answer;

        const options = document.querySelectorAll('.quiz-option');
        options.forEach((opt, idx) => {
            if (idx === selectedIndex) opt.classList.add('selected');
        });

        setTimeout(() => {
            document.getElementById('quiz-card').style.display = 'none';
            const resultDiv = document.getElementById('quiz-result');
            const emoji = document.getElementById('result-emoji');
            const text = document.getElementById('result-text');

            if (isCorrect) {
                emoji.textContent = '🎉';
                text.textContent = '太默契了！+10 爱心';
                if (this.couple) {
                    this.couple.loveScore += 10;
                    const coins = parseInt(localStorage.getItem(`loverGame_coins_${this.user.id}`) || 100) + 15;
                    localStorage.setItem(`loverGame_coins_${this.user.id}`, coins);
                }
            } else {
                emoji.textContent = '💪';
                text.textContent = '继续加油！';
            }

            this.updateUI();
            resultDiv.style.display = 'block';
            document.getElementById('next-quiz-btn').style.display = 'block';
        }, 500);
    }

    nextQuiz() {
        this.currentQuiz++;
        this.loadQuiz();
    }

    // 切换标签
    showTab(tabName) {
        document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
        document.getElementById(`tab-${tabName}`).classList.add('active');

        document.querySelectorAll('.nav-btn').forEach((btn, i) => {
            btn.classList.remove('active');
        });
        const tabIndex = ['checkin', 'tasks', 'quiz', 'home', 'mood', 'letters'].indexOf(tabName);
        if (tabIndex >= 0) document.querySelectorAll('.nav-btn')[tabIndex].classList.add('active');

        if (tabName === 'quiz') this.loadQuiz();
    }

    // 弹窗
    showModal(title, content) {
        document.getElementById('modal-title').textContent = title;
        document.getElementById('modal-body').innerHTML = content;
        document.getElementById('modal').style.display = 'flex';
    }

    closeModal() {
        document.getElementById('modal').style.display = 'none';
    }

    // 提示
    showToast(message) {
        const toast = document.getElementById('toast');
        toast.textContent = message;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3000);
    }

    // 退出登录
    logout() {
        localStorage.removeItem('loverGame_user');
        location.reload();
    }

    // 显示邀请弹窗
    showInvite() {
        const code = this.user.partnerCode || '------';
        const link = `${window.location.origin}?invite=${code}`;
        
        document.getElementById('invite-code-display').textContent = code;
        document.getElementById('invite-link').value = link;
        
        // 检查是否已绑定
        const bindStatus = document.getElementById('bind-status');
        if (this.partner) {
            bindStatus.style.display = 'block';
            bindStatus.innerHTML = `<p>💕 你们已绑定成功！</p><p style="font-size:0.9rem;margin-top:5px;color:#666">TA 是：${this.partner.username}</p>`;
        } else {
            bindStatus.style.display = 'none';
        }
        
        document.getElementById('invite-modal').style.display = 'flex';
    }

    // 关闭邀请弹窗
    closeInviteModal() {
        document.getElementById('invite-modal').style.display = 'none';
    }

    // 复制邀请码
    copyCode() {
        const code = document.getElementById('invite-code-display').textContent;
        navigator.clipboard.writeText(code).then(() => {
            this.showToast('✅ 邀请码已复制');
        }).catch(() => {
            // 降级方案
            const input = document.createElement('input');
            input.value = code;
            document.body.appendChild(input);
            input.select();
            document.execCommand('copy');
            document.body.removeChild(input);
            this.showToast('✅ 邀请码已复制');
        });
    }

    // 复制邀请链接
    copyLink() {
        const link = document.getElementById('invite-link').value;
        navigator.clipboard.writeText(link).then(() => {
            this.showToast('✅ 邀请链接已复制');
        }).catch(() => {
            const input = document.createElement('input');
            input.value = link;
            document.body.appendChild(input);
            input.select();
            document.execCommand('copy');
            document.body.removeChild(input);
            this.showToast('✅ 邀请链接已复制');
        });
    }

    // 微信分享
    shareWechat() {
        const code = this.user.partnerCode;
        const text = `💑 邀请你一起玩《同心岛》！\n\n这是我的邀请码：${code}\n\n复制后打开游戏，注册时填写就能绑定啦~ 💕`;
        
        if (navigator.share) {
            navigator.share({
                title: '同心岛邀请',
                text: text
            }).catch(() => {
                this.copyCode();
                this.showToast('已复制邀请码，粘贴发送给 TA 吧！');
            });
        } else {
            this.copyCode();
            this.showToast('已复制邀请码，粘贴发送给 TA 吧！');
        }
    }

    // QQ 分享
    shareQQ() {
        const code = this.user.partnerCode;
        const link = encodeURIComponent(`${window.location.origin}?invite=${code}`);
        const title = encodeURIComponent('💑 同心岛 - 异地情侣互动游戏');
        const summary = encodeURIComponent(`我的邀请码：${code}，快来一起玩！`);
        
        const qqShareUrl = `https://sns.qzone.qq.com/cgi-bin/qzshare/cgi_qzshare_onekey?url=${link}&title=${title}&summary=${summary}`;
        window.open(qqShareUrl, '_blank');
    }

    // 检查 URL 中的邀请码
    checkInviteFromURL() {
        const urlParams = new URLSearchParams(window.location.search);
        const inviteCode = urlParams.get('invite');
        
        if (inviteCode && !this.partner) {
            // 自动填充到绑定表单
            setTimeout(() => {
                const bindInput = document.getElementById('bind-partner-code');
                if (bindInput) {
                    bindInput.value = inviteCode.toUpperCase();
                    this.showModal('💡 检测到邀请码', `发现邀请码：${inviteCode.toUpperCase()}\n\n注册后自动填写即可绑定 TA！`);
                }
            }, 500);
        }
    }
}

// 初始化应用
const app = new LoveIslandOnline();

// 页面加载时检查 URL 邀请码
window.addEventListener('DOMContentLoaded', () => {
    app.checkInviteFromURL();
});
