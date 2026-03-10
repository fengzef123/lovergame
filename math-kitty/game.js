// 数学喵乐园 - 游戏逻辑

class MathKittyGame {
    constructor() {
        // 游戏状态
        this.state = {
            pet: {
                name: '小喵',
                level: 1,
                exp: 0,
                expNext: 100,
                happiness: 100,
                hunger: 50,
                health: 100,
                isSleeping: false,
                evolution: 0 // 0: 小猫，1: 大猫，2: 魔法猫
            },
            stats: {
                coins: 100,
                totalProblems: 0,
                correctProblems: 0,
                todayProblems: 0,
                streak: 0,
                lastLogin: null
            },
            achievements: {
                firstProblem: false,      // 第一次答题
                tenCorrect: false,        // 连续答对 10 题
                hundredProblems: false,   // 完成 100 道题
                level5: false,            // 达到 5 级
                level10: false,           // 达到 10 级
                rich: false,              // 拥有 1000 金币
                maxHappiness: false       // 满快乐值
            },
            inventory: {
                food: 5,
                medicine: 2,
                toys: 3
            }
        };

        // 当前题目
        this.currentProblem = null;
        
        // 成就配置
        this.achievementsConfig = [
            { id: 'firstProblem', icon: '🎯', name: '初次尝试' },
            { id: 'tenCorrect', icon: '🔥', name: '连胜高手' },
            { id: 'hundredProblems', icon: '📚', name: '学霸猫咪' },
            { id: 'level5', icon: '⭐', name: '五级达人' },
            { id: 'level10', icon: '👑', name: '十级王者' },
            { id: 'rich', icon: '💰', name: '小富翁' },
            { id: 'maxHappiness', icon: '💖', name: '快乐满满' }
        ];

        // 商店物品
        this.shopItems = [
            { id: 'food', icon: '🍖', name: '猫粮', price: 10, desc: '恢复 30 点饱食度' },
            { id: 'treat', icon: '🐟', name: '小鱼干', price: 20, desc: '恢复 50 点饱食度 +10 快乐' },
            { id: 'medicine', icon: '💊', name: '药水', price: 30, desc: '恢复 50 点生命值' },
            { id: 'toy', icon: '🧶', name: '新玩具', price: 50, desc: '增加 30 点快乐值' },
            { id: 'bed', icon: '🛏️', name: '舒适床', price: 100, desc: '睡觉恢复更多体力' },
            { id: 'crown', icon: '👑', name: '王冠', price: 500, desc: '装饰性道具，超酷！' }
        ];

        // 初始化
        this.init();
    }

    init() {
        this.loadGame();
        this.checkNewDay();
        this.bindEvents();
        this.updateUI();
        this.renderAchievements();
        this.renderShop();
        this.startGameLoop();
        
        // 显示欢迎消息
        this.showNotification('🎉 欢迎来到数学喵乐园！给你的小猫起个名字吧！', 'info');
    }

    // 绑定事件
    bindEvents() {
        // 设置名字
        document.getElementById('setNameBtn').addEventListener('click', () => {
            const name = document.getElementById('petNameInput').value.trim();
            if (name) {
                this.state.pet.name = name;
                this.saveGame();
                this.showNotification(`✨ 小猫的名字叫${name}啦！`, 'success');
            }
        });

        // 标签页切换
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
                e.target.classList.add('active');
                document.getElementById(`${e.target.dataset.tab}-tab`).classList.add('active');
            });
        });

        // 照顾按钮
        document.getElementById('feedBtn').addEventListener('click', () => this.feed());
        document.getElementById('cleanBtn').addEventListener('click', () => this.clean());
        document.getElementById('healBtn').addEventListener('click', () => this.heal());
        document.getElementById('sleepBtn').addEventListener('click', () => this.sleep());

        // 玩耍按钮
        document.getElementById('playBallBtn').addEventListener('click', () => this.play('毛线球', 20, 15));
        document.getElementById('playLaserBtn').addEventListener('click', () => this.play('激光笔', 25, 20));
        document.getElementById('playToyBtn').addEventListener('click', () => this.play('玩具老鼠', 30, 25));
        document.getElementById('petBtn').addEventListener('click', () => this.play('摸摸头', 15, 10));

        // 学习相关
        document.getElementById('submitAnswer').addEventListener('click', () => this.checkAnswer());
        document.getElementById('answerInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.checkAnswer();
        });
        document.getElementById('difficulty').addEventListener('change', () => this.generateProblem());

        // 开始新题目按钮（在题目显示区域点击）
        document.getElementById('problemDisplay').addEventListener('click', () => {
            if (!this.currentProblem) {
                this.generateProblem();
            }
        });
    }

    // 生成数学题
    generateProblem() {
        if (this.state.pet.isSleeping) {
            this.showNotification('😴 小猫正在睡觉，不能学习哦！', 'error');
            return;
        }

        const difficulty = document.getElementById('difficulty').value;
        const operations = [];
        
        if (document.getElementById('op-add').checked) operations.push('+');
        if (document.getElementById('op-sub').checked) operations.push('-');
        if (document.getElementById('op-mul').checked) operations.push('×');
        if (document.getElementById('op-div').checked) operations.push('÷');

        if (operations.length === 0) {
            this.showNotification('请至少选择一种运算类型！', 'error');
            return;
        }

        let maxNum, operation;
        
        switch (difficulty) {
            case 'easy':
                maxNum = 10;
                break;
            case 'medium':
                maxNum = 25;
                break;
            case 'hard':
                maxNum = 50;
                break;
        }

        // 选择合适的运算
        operation = operations[Math.floor(Math.random() * operations.length)];
        
        let num1, num2, answer;
        
        switch (operation) {
            case '+':
                num1 = Math.floor(Math.random() * maxNum) + 1;
                num2 = Math.floor(Math.random() * maxNum) + 1;
                answer = num1 + num2;
                break;
            case '-':
                num1 = Math.floor(Math.random() * maxNum) + 1;
                num2 = Math.floor(Math.random() * num1) + 1; // 确保结果非负
                answer = num1 - num2;
                break;
            case '×':
                num1 = Math.floor(Math.random() * Math.min(maxNum, 12)) + 1; // 乘法限制小一点
                num2 = Math.floor(Math.random() * Math.min(maxNum, 12)) + 1;
                answer = num1 * num2;
                break;
            case '÷':
                num2 = Math.floor(Math.random() * Math.min(maxNum, 12)) + 2;
                answer = Math.floor(Math.random() * 10) + 1;
                num1 = num2 * answer; // 确保整除
                break;
        }

        this.currentProblem = { num1, num2, operation, answer };
        
        document.getElementById('problemDisplay').innerHTML = `${num1} ${operation} ${num2} = ?`;
        document.getElementById('answerArea').style.display = 'flex';
        document.getElementById('answerInput').value = '';
        document.getElementById('answerInput').focus();
        document.getElementById('feedback').textContent = '';
    }

    // 检查答案
    checkAnswer() {
        if (!this.currentProblem) {
            this.generateProblem();
            return;
        }

        const userAnswer = parseInt(document.getElementById('answerInput').value);
        const feedback = document.getElementById('feedback');
        
        this.state.stats.totalProblems++;
        this.state.stats.todayProblems++;

        if (userAnswer === this.currentProblem.answer) {
            // 答对了
            this.state.stats.correctProblems++;
            this.state.stats.streak++;
            
            const coinsEarned = 5 + Math.floor(this.state.pet.level / 2);
            const expEarned = 10 + this.state.pet.level * 2;
            
            this.state.stats.coins += coinsEarned;
            this.state.pet.exp += expEarned;
            this.state.pet.happiness = Math.min(100, this.state.pet.happiness + 5);
            
            feedback.innerHTML = `🎉 太棒了！+${coinsEarned}金币 +${expEarned}经验`;
            feedback.className = 'feedback correct';
            
            this.showNotification(`✅ 答对了！获得${coinsEarned}金币和${expEarned}经验！`, 'success');
            
            this.checkLevelUp();
            this.checkAchievements();
            
        } else {
            // 答错了
            this.state.stats.streak = 0;
            feedback.innerHTML = `💪 继续加油！正确答案是 ${this.currentProblem.answer}`;
            feedback.className = 'feedback wrong';
            
            this.showNotification(`❌ 答错了，正确答案是 ${this.currentProblem.answer}`, 'error');
        }

        this.currentProblem = null;
        document.getElementById('answerArea').style.display = 'none';
        document.getElementById('problemDisplay').innerHTML = '<div class="welcome-msg"><p>👍 做得很好！</p><p>点击这里开始新题目</p></div>';
        
        this.saveGame();
        this.updateUI();
    }

    // 检查升级
    checkLevelUp() {
        while (this.state.pet.exp >= this.state.pet.expNext) {
            this.state.pet.exp -= this.state.pet.expNext;
            this.state.pet.level++;
            this.state.pet.expNext = Math.floor(this.state.pet.expNext * 1.5);
            
            // 升级奖励
            this.state.pet.health = 100;
            this.state.pet.happiness = 100;
            
            this.showNotification(`🎊 恭喜升级！小猫达到了${this.state.pet.level}级！`, 'success');
            
            // 检查进化
            if (this.state.pet.level >= 5 && this.state.pet.evolution === 0) {
                this.state.pet.evolution = 1;
                this.showNotification('🌟 小猫进化成大猫了！', 'success');
            }
            if (this.state.pet.level >= 10 && this.state.pet.evolution === 1) {
                this.state.pet.evolution = 2;
                this.showNotification('✨ 大猫进化成魔法猫了！', 'success');
            }
        }
        this.checkAchievements();
    }

    // 照顾功能
    feed() {
        if (this.state.pet.isSleeping) {
            this.showNotification('😴 小猫正在睡觉，不能喂食哦！', 'error');
            return;
        }

        if (this.state.inventory.food > 0) {
            this.state.inventory.food--;
            this.state.pet.hunger = Math.min(100, this.state.pet.hunger + 30);
            this.state.pet.happiness = Math.min(100, this.state.pet.happiness + 5);
            this.showNotification('🍖 小猫吃得很开心！', 'success');
        } else {
            this.showNotification('❌ 没有猫粮了！去商店购买吧！', 'error');
        }
        this.saveGame();
        this.updateUI();
    }

    clean() {
        if (this.state.pet.isSleeping) {
            this.showNotification('😴 小猫正在睡觉，不要打扰它！', 'error');
            return;
        }

        this.state.pet.health = Math.min(100, this.state.pet.health + 20);
        this.state.pet.happiness = Math.min(100, this.state.pet.happiness + 10);
        this.showNotification('🧹 小猫变得干干净净！', 'success');
        this.saveGame();
        this.updateUI();
    }

    heal() {
        if (this.state.pet.isSleeping) {
            this.showNotification('😴 小猫正在睡觉，不需要治疗！', 'error');
            return;
        }

        if (this.state.inventory.medicine > 0) {
            this.state.inventory.medicine--;
            this.state.pet.health = Math.min(100, this.state.pet.health + 50);
            this.showNotification('💊 小猫恢复健康了！', 'success');
        } else {
            this.showNotification('❌ 没有药水了！去商店购买吧！', 'error');
        }
        this.saveGame();
        this.updateUI();
    }

    sleep() {
        if (this.state.pet.isSleeping) {
            this.showNotification('😴 小猫已经在睡觉了！', 'info');
            return;
        }

        this.state.pet.isSleeping = true;
        document.getElementById('petAvatar').querySelector('.pet-emoji').textContent = '😴';
        
        this.showNotification('😴 小猫去睡觉了，10 秒后醒来！', 'info');

        setTimeout(() => {
            this.state.pet.isSleeping = false;
            this.state.pet.hunger = Math.max(0, this.state.pet.hunger - 10);
            this.state.pet.health = Math.min(100, this.state.pet.health + 30);
            this.state.pet.happiness = Math.min(100, this.state.pet.happiness + 20);
            
            document.getElementById('petAvatar').querySelector('.pet-emoji').textContent = 
                this.state.pet.evolution === 2 ? '🦄' : (this.state.pet.evolution === 1 ? '🐯' : '🐱');
            
            this.showNotification('☀️ 小猫睡醒了，精神满满！', 'success');
            this.saveGame();
            this.updateUI();
        }, 10000);
    }

    // 玩耍功能
    play(type, happinessCost, expGain) {
        if (this.state.pet.isSleeping) {
            this.showNotification('😴 小猫正在睡觉，不能玩耍！', 'error');
            return;
        }

        if (this.state.pet.hunger < 20) {
            this.showNotification('😿 小猫太饿了，先喂饱它再玩吧！', 'error');
            return;
        }

        this.state.pet.happiness = Math.min(100, this.state.pet.happiness + happinessCost);
        this.state.pet.hunger = Math.max(0, this.state.pet.hunger - 15);
        this.state.pet.exp += expGain;
        
        const messages = {
            '毛线球': '🧶 小猫玩毛线球玩得很开心！',
            '激光笔': '🔴 小猫追着激光跑得好嗨！',
            '玩具老鼠': '🎾 小猫抓住了玩具老鼠！',
            '摸摸头': '👋 小猫很喜欢你的抚摸！'
        };

        this.showNotification(messages[type], 'success');
        this.checkLevelUp();
        this.saveGame();
        this.updateUI();
    }

    // 渲染成就
    renderAchievements() {
        const grid = document.getElementById('achievementsGrid');
        grid.innerHTML = '';
        
        this.achievementsConfig.forEach(ach => {
            const unlocked = this.state.achievements[ach.id];
            const div = document.createElement('div');
            div.className = `achievement-item ${unlocked ? 'unlocked' : ''}`;
            div.innerHTML = `
                <span class="achievement-icon">${ach.icon}</span>
                <span class="achievement-name">${ach.name}</span>
            `;
            grid.appendChild(div);
        });
    }

    // 检查成就
    checkAchievements() {
        let changed = false;

        if (this.state.stats.totalProblems >= 1 && !this.state.achievements.firstProblem) {
            this.state.achievements.firstProblem = true;
            this.showNotification('🏆 解锁成就：初次尝试', 'success');
            changed = true;
        }

        if (this.state.stats.streak >= 10 && !this.state.achievements.tenCorrect) {
            this.state.achievements.tenCorrect = true;
            this.showNotification('🏆 解锁成就：连胜高手', 'success');
            changed = true;
        }

        if (this.state.stats.totalProblems >= 100 && !this.state.achievements.hundredProblems) {
            this.state.achievements.hundredProblems = true;
            this.showNotification('🏆 解锁成就：学霸猫咪', 'success');
            changed = true;
        }

        if (this.state.pet.level >= 5 && !this.state.achievements.level5) {
            this.state.achievements.level5 = true;
            this.showNotification('🏆 解锁成就：五级达人', 'success');
            changed = true;
        }

        if (this.state.pet.level >= 10 && !this.state.achievements.level10) {
            this.state.achievements.level10 = true;
            this.showNotification('🏆 解锁成就：十级王者', 'success');
            changed = true;
        }

        if (this.state.stats.coins >= 1000 && !this.state.achievements.rich) {
            this.state.achievements.rich = true;
            this.showNotification('🏆 解锁成就：小富翁', 'success');
            changed = true;
        }

        if (this.state.pet.happiness >= 100 && !this.state.achievements.maxHappiness) {
            this.state.achievements.maxHappiness = true;
            this.showNotification('🏆 解锁成就：快乐满满', 'success');
            changed = true;
        }

        if (changed) {
            this.renderAchievements();
            this.saveGame();
        }
    }

    // 渲染商店
    renderShop() {
        const container = document.getElementById('shopItems');
        container.innerHTML = '';

        this.shopItems.forEach(item => {
            const div = document.createElement('div');
            div.className = 'shop-item';
            div.innerHTML = `
                <span class="shop-item-icon">${item.icon}</span>
                <span class="shop-item-name">${item.name}</span>
                <span class="shop-item-price">💰 ${item.price}</span>
                <span class="shop-item-desc">${item.desc}</span>
            `;
            div.addEventListener('click', () => this.buyItem(item));
            container.appendChild(div);
        });
    }

    // 购买物品
    buyItem(item) {
        if (this.state.stats.coins >= item.price) {
            this.state.stats.coins -= item.price;
            
            switch (item.id) {
                case 'food':
                    this.state.inventory.food += 3;
                    break;
                case 'treat':
                    this.state.inventory.food += 5;
                    this.state.pet.happiness = Math.min(100, this.state.pet.happiness + 10);
                    break;
                case 'medicine':
                    this.state.inventory.medicine += 2;
                    break;
                case 'toy':
                    this.state.inventory.toys++;
                    this.state.pet.happiness = Math.min(100, this.state.pet.happiness + 30);
                    break;
                case 'bed':
                    this.showNotification('🛏️ 购买了舒适床！睡觉恢复更多体力！', 'success');
                    break;
                case 'crown':
                    this.showNotification('👑 哇！小猫戴上王冠太酷了！', 'success');
                    document.getElementById('petAvatar').style.borderColor = '#ffd700';
                    break;
            }
            
            this.showNotification(`✅ 购买了${item.name}！`, 'success');
            this.saveGame();
            this.updateUI();
        } else {
            this.showNotification('❌ 金币不足！去做数学题赚取金币吧！', 'error');
        }
    }

    // 更新 UI
    updateUI() {
        // 宠物信息
        document.getElementById('petNameInput').value = this.state.pet.name;
        document.getElementById('petLevel').textContent = this.state.pet.level;
        document.getElementById('petHappiness').textContent = this.state.pet.happiness;
        document.getElementById('petHunger').textContent = this.state.pet.hunger;
        document.getElementById('petExp').textContent = this.state.pet.exp;
        document.getElementById('petExpNext').textContent = this.state.pet.expNext;
        document.getElementById('totalProblems').textContent = this.state.stats.totalProblems;

        // 状态条
        document.getElementById('healthBar').style.width = `${this.state.pet.health}%`;
        document.getElementById('happinessBar').style.width = `${this.state.pet.happiness}%`;
        document.getElementById('hungerBar').style.width = `${this.state.pet.hunger}%`;

        // 进化阶段
        const evolutionTexts = ['小猫阶段', '大猫阶段', '魔法猫阶段'];
        document.getElementById('evolutionText').textContent = evolutionTexts[this.state.pet.evolution];

        // 宠物表情
        if (!this.state.pet.isSleeping) {
            const emoji = this.state.pet.evolution === 2 ? '🦄' : 
                         (this.state.pet.evolution === 1 ? '🐯' : '🐱');
            document.getElementById('petAvatar').querySelector('.pet-emoji').textContent = emoji;
        }

        // 统计数据
        document.getElementById('coinCount').textContent = this.state.stats.coins;
        document.getElementById('todayProblems').textContent = this.state.stats.todayProblems;
        
        const accuracy = this.state.stats.totalProblems > 0 
            ? Math.round((this.state.stats.correctProblems / this.state.stats.totalProblems) * 100)
            : 0;
        document.getElementById('accuracy').textContent = `${accuracy}%`;
        document.getElementById('streak').textContent = this.state.stats.streak;
    }

    // 显示通知
    showNotification(message, type = 'info') {
        const notification = document.getElementById('notification');
        notification.textContent = message;
        notification.className = `notification ${type} show`;
        
        setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);
    }

    // 游戏循环（自动衰减）
    startGameLoop() {
        setInterval(() => {
            if (!this.state.pet.isSleeping) {
                // 饥饿度自然增长
                this.state.pet.hunger = Math.max(0, this.state.pet.hunger - 1);
                
                // 快乐值自然下降
                if (this.state.pet.hunger < 30) {
                    this.state.pet.happiness = Math.max(0, this.state.pet.happiness - 1);
                }
                
                // 生命值受影响
                if (this.state.pet.hunger === 0) {
                    this.state.pet.health = Math.max(0, this.state.pet.health - 1);
                }
                
                this.updateUI();
                this.saveGame();
            }
        }, 5000); // 每 5 秒更新一次
    }

    // 检查新的一天
    checkNewDay() {
        const today = new Date().toDateString();
        if (this.state.stats.lastLogin !== today) {
            // 新的一天，重置每日统计
            if (this.state.stats.lastLogin) {
                this.showNotification('🌅 新的一天开始了！继续学习吧！', 'info');
            }
            this.state.stats.todayProblems = 0;
            this.state.stats.lastLogin = today;
            this.saveGame();
        }
    }

    // 保存游戏
    saveGame() {
        localStorage.setItem('mathKittySave', JSON.stringify(this.state));
    }

    // 加载游戏
    loadGame() {
        const saved = localStorage.getItem('mathKittySave');
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                this.state = { ...this.state, ...parsed };
            } catch (e) {
                console.error('存档加载失败', e);
            }
        }
    }
}

// 启动游戏
window.addEventListener('DOMContentLoaded', () => {
    window.game = new MathKittyGame();
});
