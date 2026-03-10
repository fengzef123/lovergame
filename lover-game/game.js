// 💕 同心岛 - 游戏逻辑

class LoveIslandGame {
    constructor() {
        // 游戏数据
        this.player = {
            name: '',
            partnerName: '',
            islandColor: '#FFB6C1',
            level: 1,
            loveScore: 0,
            coins: 100,
            checkInDays: 0,
            streak: 0,
            lastCheckIn: null,
            mood: null,
            furniture: [],
            photos: []
        };

        this.partner = {
            mood: null,
            level: 1,
            weather: '☁️ 阴'
        };

        this.tasks = {
            sent: [],
            received: []
        };

        this.letters = [];
        
        this.currentQuiz = 0;
        this.quizScore = 0;

        // 默契问答题库
        this.quizQuestions = [
            {
                question: "第一次见面时，我穿的是什么颜色的衣服？",
                options: ["白色", "黑色", "蓝色", "红色"],
                answer: 0
            },
            {
                question: "我最喜欢的季节是？",
                options: ["春天", "夏天", "秋天", "冬天"],
                answer: 2
            },
            {
                question: "我们第一次约会的地点是？",
                options: ["电影院", "餐厅", "公园", "咖啡厅"],
                answer: 3
            },
            {
                question: "我最爱吃的食物是？",
                options: ["火锅", "日料", "西餐", "中餐"],
                answer: 0
            },
            {
                question: "我最想去旅行的地方是？",
                options: ["海边", "山区", "城市", "乡村"],
                answer: 0
            },
            {
                question: "我平时最喜欢的休闲活动是？",
                options: ["看电影", "读书", "运动", "打游戏"],
                answer: 0
            },
            {
                question: "我的生日在哪个季节？",
                options: ["春", "夏", "秋", "冬"],
                answer: 1
            },
            {
                question: "我最喜欢的颜色是？",
                options: ["粉色", "蓝色", "绿色", "紫色"],
                answer: 0
            },
            {
                question: "早上我通常是？",
                options: ["早起鸟", "夜猫子", "看心情", "被闹钟叫醒"],
                answer: 3
            },
            {
                question: "我最喜欢的沟通方式是？",
                options: ["文字", "语音", "视频", "见面"],
                answer: 3
            }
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
    }

    // 初始化游戏
    init() {
        this.loadData();
        this.updateUI();
    }

    // 登录
    login() {
        const username = document.getElementById('username').value.trim();
        const partnerName = document.getElementById('partner-name').value.trim();
        const islandColor = document.getElementById('island-color').value;

        if (!username || !partnerName) {
            this.showModal('提示', '请填写你和 TA 的名字哦~ 💕');
            return;
        }

        this.player.name = username;
        this.player.partnerName = partnerName;
        this.player.islandColor = islandColor;

        // 保存到本地存储
        this.saveData();

        // 切换页面
        document.getElementById('login-page').classList.remove('active');
        document.getElementById('game-page').classList.add('active');

        // 更新 UI
        this.updateUI();
        this.showTab('checkin');

        console.log('🎮 游戏开始！玩家：' + username + ', TA: ' + partnerName);
    }

    // 更新 UI
    updateUI() {
        // 玩家信息
        document.getElementById('display-name').textContent = this.player.name || '玩家';
        document.getElementById('partner-display').textContent = this.player.partnerName ? this.player.partnerName + '的岛屿' : 'TA 的岛屿';
        
        // 统计数据
        document.getElementById('love-score').textContent = this.player.loveScore;
        document.getElementById('checkin-days').textContent = this.player.checkInDays;
        document.getElementById('coins').textContent = this.player.coins;
        document.getElementById('user-level').textContent = this.player.level;
        document.getElementById('partner-level').textContent = this.partner.level;
        document.getElementById('streak-count').textContent = this.player.streak;

        // 心情
        if (this.player.mood) {
            const moodInfo = this.moodMap[this.player.mood];
            document.getElementById('user-weather').textContent = `${moodInfo.emoji} ${moodInfo.label}`;
            document.getElementById('current-mood').textContent = moodInfo.label;
        }

        if (this.partner.mood) {
            const moodInfo = this.moodMap[this.partner.mood];
            document.getElementById('partner-weather').textContent = `${moodInfo.emoji} ${moodInfo.label}`;
            document.getElementById('partner-mood').textContent = moodInfo.label;

            // 显示关怀按钮
            if (this.partner.mood === 'rainy' || this.partner.mood === 'thunder') {
                document.getElementById('mood-actions').style.display = 'flex';
            }
        }

        // 签到状态
        this.updateCheckInStatus();

        // 任务列表
        this.renderTasks();

        // 家具
        this.renderFurniture();

        // 照片墙
        this.renderPhotos();

        // 信件
        this.renderLetters();
    }

    // 签到
    checkIn() {
        const today = new Date().toDateString();
        
        if (this.player.lastCheckIn === today) {
            this.showModal('提示', '今天已经签到过啦~ 明天再来哦！🌅');
            return;
        }

        // 检查连续签到
        if (this.player.lastCheckIn) {
            const lastDate = new Date(this.player.lastCheckIn);
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            
            if (lastDate.toDateString() === yesterday.toDateString()) {
                this.player.streak++;
            } else {
                this.player.streak = 1;
            }
        } else {
            this.player.streak = 1;
        }

        this.player.lastCheckIn = today;
        this.player.checkInDays++;
        this.player.loveScore += 10;
        this.player.coins += 20;

        // 连续签到奖励
        if (this.player.streak >= 7) {
            this.player.coins += 50;
            this.showModal('🎉 连续签到奖励', `连续签到${this.player.streak}天！获得 50 金币奖励！`);
        }

        this.saveData();
        this.updateUI();

        // 播放动画
        const btn = document.getElementById('checkin-btn');
        btn.textContent = '已签到 ✓';
        btn.disabled = true;

        setTimeout(() => {
            this.updateCheckInStatus();
        }, 2000);
    }

    // 更新签到状态
    updateCheckInStatus() {
        const today = new Date().toDateString();
        const statusDiv = document.getElementById('checkin-status');
        const btn = document.getElementById('checkin-btn');

        if (this.player.lastCheckIn === today) {
            statusDiv.innerHTML = `
                <div class="checkin-icon">✅</div>
                <div class="checkin-text">今日已签到</div>
            `;
            btn.textContent = '已签到 ✓';
            btn.disabled = true;
        } else {
            statusDiv.innerHTML = `
                <div class="checkin-icon">🌅</div>
                <div class="checkin-text">今日尚未签到</div>
            `;
            btn.textContent = '心跳签到 💓';
            btn.disabled = false;
        }

        // 生成日历
        this.renderCalendar();
    }

    // 渲染日历
    renderCalendar() {
        const calendar = document.getElementById('checkin-calendar');
        const today = new Date();
        const year = today.getFullYear();
        const month = today.getMonth();
        
        // 获取当月第一天和最后一天
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const startDay = firstDay.getDay();
        const totalDays = lastDay.getDate();

        let html = '';
        
        // 空白天数
        for (let i = 0; i < startDay; i++) {
            html += '<div class="calendar-day"></div>';
        }

        // 日期
        for (let day = 1; day <= totalDays; day++) {
            const date = new Date(year, month, day);
            const dateStr = date.toDateString();
            const isToday = dateStr === today.toDateString();
            const isChecked = this.player.lastCheckIn === dateStr;

            html += `
                <div class="calendar-day ${isChecked ? 'checked' : ''} ${isToday ? 'today' : ''}">
                    ${day}
                </div>
            `;
        }

        calendar.innerHTML = html;
    }

    // 发送任务
    sendTask() {
        const type = document.getElementById('task-type').value;
        const content = document.getElementById('task-content').value.trim();
        const stars = document.getElementById('task-stars').value;

        if (!content) {
            this.showModal('提示', '请填写任务内容哦~ 📝');
            return;
        }

        const typeMap = {
            'photo': '📷',
            'voice': '🎤',
            'text': '✍️',
            'action': '💪'
        };

        const task = {
            id: Date.now(),
            type: type,
            typeEmoji: typeMap[type],
            content: content,
            stars: stars,
            createdAt: new Date().toLocaleString(),
            completed: false
        };

        this.tasks.sent.push(task);
        this.saveData();
        this.renderTasks();

        // 清空表单
        document.getElementById('task-content').value = '';

        this.showModal('任务已发送', `任务已发送给${this.player.partnerName}！完成后可获得 ${stars * 10} 金币~`);
    }

    // 完成任务
    completeTask(taskId) {
        const task = this.tasks.received.find(t => t.id === taskId);
        if (task && !task.completed) {
            task.completed = true;
            const reward = task.stars * 10;
            this.player.coins += reward;
            this.player.loveScore += 5;
            
            this.saveData();
            this.renderTasks();
            this.updateUI();

            this.showModal('任务完成！', `太棒了！获得 ${reward} 金币奖励！🎉`);
        }
    }

    // 渲染任务列表
    renderTasks() {
        const receivedDiv = document.getElementById('received-tasks');
        
        if (this.tasks.received.length === 0) {
            receivedDiv.innerHTML = '<div class="empty-state">暂无任务，快去给 TA 布置一个吧~</div>';
            return;
        }

        let html = '';
        this.tasks.received.forEach(task => {
            const stars = '⭐'.repeat(task.stars);
            html += `
                <div class="task-item ${task.completed ? 'completed' : ''}">
                    <div>
                        <div>${task.typeEmoji} ${task.content}</div>
                        <div class="task-stars">${stars}</div>
                        <div style="font-size:0.8rem;color:#999">${task.createdAt}</div>
                    </div>
                    ${!task.completed ? 
                        `<button onclick="game.completeTask(${task.id})" class="btn-primary" style="padding:8px 15px;font-size:0.9rem">完成 ✓</button>` : 
                        '<span style="color:#4CAF50">已完成 ✓</span>'
                    }
                </div>
            `;
        });

        receivedDiv.innerHTML = html;
    }

    // 加载默契问答
    loadQuiz() {
        const question = this.quizQuestions[this.currentQuiz % this.quizQuestions.length];
        document.getElementById('quiz-question').textContent = question.question;

        const optionsDiv = document.getElementById('quiz-options');
        let html = '';
        question.options.forEach((option, index) => {
            html += `<div class="quiz-option" onclick="game.answerQuiz(${index})">${option}</div>`;
        });
        optionsDiv.innerHTML = html;

        document.getElementById('quiz-result').style.display = 'none';
        document.getElementById('next-quiz-btn').style.display = 'none';
        document.getElementById('quiz-card').style.display = 'block';
    }

    // 回答问答
    answerQuiz(selectedIndex) {
        const question = this.quizQuestions[this.currentQuiz % this.quizQuestions.length];
        const isCorrect = selectedIndex === question.answer;

        // 高亮选择
        const options = document.querySelectorAll('.quiz-option');
        options.forEach((opt, idx) => {
            if (idx === selectedIndex) {
                opt.classList.add('selected');
            }
        });

        // 显示结果
        setTimeout(() => {
            document.getElementById('quiz-card').style.display = 'none';
            const resultDiv = document.getElementById('quiz-result');
            const emoji = document.getElementById('result-emoji');
            const text = document.getElementById('result-text');

            if (isCorrect) {
                emoji.textContent = '🎉';
                text.textContent = '太默契了！+10 默契度';
                this.player.loveScore += 10;
                this.player.coins += 15;
            } else {
                emoji.textContent = '💪';
                text.textContent = '继续加油！下次一定对~';
                this.player.loveScore += 2;
            }

            this.saveData();
            this.updateUI();

            resultDiv.style.display = 'block';
            document.getElementById('next-quiz-btn').style.display = 'block';
        }, 500);
    }

    // 下一题
    nextQuiz() {
        this.currentQuiz++;
        this.loadQuiz();
    }

    // 设置心情
    setMood(mood) {
        this.player.mood = mood;
        this.saveData();
        this.updateUI();

        const moodInfo = this.moodMap[mood];
        this.showModal('心情已更新', `今天的心情是：${moodInfo.emoji} ${moodInfo.label}`);
    }

    // 送伞
    sendComfort() {
        this.player.coins -= 10;
        this.player.loveScore += 5;
        this.saveData();
        this.updateUI();
        this.showModal('🌂 伞已送达', '你给 TA 送了一把温暖的伞~ TA 的心情变好了！');
    }

    // 送抱抱
    sendHug() {
        this.player.coins -= 15;
        this.player.loveScore += 8;
        this.saveData();
        this.updateUI();
        this.showModal('🤗 抱抱已送达', '你给了 TA 一个大大的拥抱~ 爱意 +8！');
    }

    // 购买家具
    buyFurniture() {
        let html = '<div class="furniture-grid">';
        this.furnitureStore.forEach((item, index) => {
            html += `
                <div class="furniture-item" onclick="game.purchaseFurniture(${index})">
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
    purchaseFurniture(index) {
        const item = this.furnitureStore[index];
        
        if (this.player.coins < item.price) {
            this.showModal('金币不足', '还需要努力赚金币哦~ 💪');
            return;
        }

        this.player.coins -= item.price;
        this.player.furniture.push(item);
        this.saveData();
        this.updateUI();
        this.renderFurniture();

        this.showModal('购买成功', `获得了 ${item.emoji} ${item.name}！`);
    }

    // 渲染家具
    renderFurniture() {
        const itemsDiv = document.getElementById('room-items');
        
        if (this.player.furniture.length === 0) {
            itemsDiv.innerHTML = '<div style="color:#999;padding:20px">还没有家具，去商店逛逛吧~</div>';
            return;
        }

        let html = '';
        this.player.furniture.forEach(item => {
            html += `<div class="room-item">${item.emoji}</div>`;
        });
        itemsDiv.innerHTML = html;
    }

    // 添加照片
    addPhoto() {
        // 模拟添加照片
        const photos = ['📷', '🖼️', '🌅', '🌸', '💕', '🎉', '🍰', '✈️'];
        const randomPhoto = photos[Math.floor(Math.random() * photos.length)];
        
        this.player.photos.push({
            emoji: randomPhoto,
            date: new Date().toLocaleDateString()
        });

        this.saveData();
        this.renderPhotos();
        this.showModal('照片已添加', '美好的回忆又增加了一张~ 📷');
    }

    // 渲染照片墙
    renderPhotos() {
        const wallDiv = document.getElementById('photo-wall');
        
        if (this.player.photos.length === 0) {
            wallDiv.innerHTML = '<div style="grid-column:1/-1;text-align:center;color:#999;padding:20px">还没有照片，添加第一张回忆吧~</div>';
            return;
        }

        let html = '';
        this.player.photos.slice(0, 9).forEach(photo => {
            html += `<div class="photo-item">${photo.emoji}</div>`;
        });
        wallDiv.innerHTML = html;
    }

    // 发送定时信
    sendLetter() {
        const content = document.getElementById('letter-content').value.trim();
        const time = document.getElementById('letter-time').value;

        if (!content) {
            this.showModal('提示', '写点什么吧~ 💌');
            return;
        }

        if (!time) {
            this.showModal('提示', '请选择送达时间哦~ ⏰');
            return;
        }

        const letter = {
            id: Date.now(),
            content: content,
            sendTime: new Date(time).toLocaleString(),
            read: false
        };

        this.letters.push(letter);
        this.saveData();
        this.renderLetters();

        document.getElementById('letter-content').value = '';
        document.getElementById('letter-time').value = '';

        this.showModal('信件已发送', `定时信将在 ${letter.sendTime} 送达给 TA~ 💕`);
    }

    // 渲染信件
    renderLetters() {
        const listDiv = document.getElementById('letter-list');
        
        if (this.letters.length === 0) {
            listDiv.innerHTML = '<div class="empty-state">暂无信件</div>';
            return;
        }

        let html = '';
        this.letters.forEach(letter => {
            html += `
                <div class="letter-item">
                    <div>${letter.content.substring(0, 50)}${letter.content.length > 50 ? '...' : ''}</div>
                    <div class="letter-time">📅 ${letter.sendTime}</div>
                </div>
            `;
        });
        listDiv.innerHTML = html;
    }

    // 切换标签页
    showTab(tabName) {
        // 隐藏所有标签
        document.querySelectorAll('.tab-content').forEach(tab => {
            tab.classList.remove('active');
        });

        // 显示选中的标签
        document.getElementById(`tab-${tabName}`).classList.add('active');

        // 更新底部导航
        document.querySelectorAll('.nav-btn').forEach((btn, index) => {
            btn.classList.remove('active');
        });
        
        const tabIndex = ['checkin', 'tasks', 'quiz', 'home', 'mood', 'letters'].indexOf(tabName);
        if (tabIndex >= 0) {
            document.querySelectorAll('.nav-btn')[tabIndex].classList.add('active');
        }

        // 特殊处理
        if (tabName === 'quiz') {
            this.loadQuiz();
        }
    }

    // 显示弹窗
    showModal(title, content) {
        document.getElementById('modal-title').textContent = title;
        document.getElementById('modal-body').innerHTML = content;
        document.getElementById('modal').style.display = 'flex';
    }

    // 关闭弹窗
    closeModal() {
        document.getElementById('modal').style.display = 'none';
    }

    // 保存数据
    saveData() {
        localStorage.setItem('loveIsland_player', JSON.stringify(this.player));
        localStorage.setItem('loveIsland_tasks', JSON.stringify(this.tasks));
        localStorage.setItem('loveIsland_letters', JSON.stringify(this.letters));
    }

    // 加载数据
    loadData() {
        const playerData = localStorage.getItem('loveIsland_player');
        const tasksData = localStorage.getItem('loveIsland_tasks');
        const lettersData = localStorage.getItem('loveIsland_letters');

        if (playerData) {
            this.player = JSON.parse(playerData);
        }
        if (tasksData) {
            this.tasks = JSON.parse(tasksData);
        }
        if (lettersData) {
            this.letters = JSON.parse(lettersData);
        }

        // 模拟对方数据
        const moods = ['sunny', 'cloudy', 'rainy', 'happy'];
        this.partner.mood = moods[Math.floor(Math.random() * moods.length)];
    }
}

// 初始化游戏
const game = new LoveIslandGame();

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    game.init();
});
