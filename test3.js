class EnhancedRecyclingGame {
    constructor() {
        // Game state
        this.score = 0;
        this.timeLeft = 60;
        this.level = 1;
        this.streak = 0;
        this.bestStreak = 0;
        this.gameActive = false;
        this.gamePaused = false;
        this.gameTimer = null;
        this.currentItems = [];
        this.totalItemsGenerated = 0;
        this.correctAnswers = 0;
        this.totalAnswers = 0;
        this.hintsRemaining = 3;
        this.itemsPerBin = { paper: 0, plastic: 0, glass: 0, metal: 0, organic: 0 };
        
        // Achievements system
        this.achievements = [
            { id: 'first_correct', name: 'First Success', icon: '🎯', description: 'Sort your first item correctly', unlocked: false },
            { id: 'streak_5', name: 'Hot Streak', icon: '🔥', description: 'Get 5 correct in a row', unlocked: false },
            { id: 'streak_10', name: 'Unstoppable', icon: '⚡', description: 'Get 10 correct in a row', unlocked: false },
            { id: 'level_5', name: 'Experienced', icon: '⭐', description: 'Reach level 5', unlocked: false },
            { id: 'score_500', name: 'High Scorer', icon: '🏆', description: 'Score 500 points', unlocked: false },
            { id: 'speed_demon', name: 'Speed Demon', icon: '💨', description: 'Sort 5 items in 10 seconds', unlocked: false },
            { id: 'perfectionist', name: 'Perfectionist', icon: '💎', description: '100% accuracy with 20+ items', unlocked: false },
            { id: 'eco_warrior', name: 'Eco Warrior', icon: '🌍', description: 'Sort 100 items correctly', unlocked: false }
        ];
        
        this.newlyUnlocked = [];
        this.speedTracker = [];
        
        // Enhanced game items with more variety
        this.gameItems = {
            paper: [
                { name: 'Newspaper', icon: '📰' }, { name: 'Magazine', icon: '📖' },
                { name: 'Cardboard Box', icon: '📦' }, { name: 'Paper Bag', icon: '🛍️' },
                { name: 'Book', icon: '📚' }, { name: 'Notebook', icon: '📓' },
                { name: 'Envelope', icon: '✉️' }, { name: 'Receipt', icon: '🧾' },
                { name: 'Pizza Box', icon: '📄' }, { name: 'Paper Towel', icon: '🧻' }
            ],
            plastic: [
                { name: 'Water Bottle', icon: '💧' }, { name: 'Plastic Bag', icon: '🛍️' },
                { name: 'Yogurt Cup', icon: '🥤' }, { name: 'Shampoo Bottle', icon: '🧴' },
                { name: 'Plastic Container', icon: '📦' }, { name: 'Soda Bottle', icon: '🥤' },
                { name: 'Plastic Spoon', icon: '🥄' }, { name: 'Tupperware', icon: '📦' },
                { name: 'Plastic Wrap', icon: '📦' }, { name: 'Detergent Bottle', icon: '🧴' }
            ],
            glass: [
                { name: 'Wine Bottle', icon: '🍷' }, { name: 'Jam Jar', icon: '🫙' },
                { name: 'Beer Bottle', icon: '🍺' }, { name: 'Perfume Bottle', icon: '🧴' },
                { name: 'Glass Container', icon: '🫙' }, { name: 'Pickle Jar', icon: '🥒' },
                { name: 'Mason Jar', icon: '🫙' }, { name: 'Olive Oil Bottle', icon: '🫒' },
                { name: 'Mirror', icon: '🪞' }, { name: 'Glass Cup', icon: '🥃' }
            ],
            metal: [
                { name: 'Soda Can', icon: '🥤' }, { name: 'Soup Can', icon: '🥫' },
                { name: 'Aluminum Foil', icon: '🫙' }, { name: 'Tin Can', icon: '🥫' },
                { name: 'Metal Bottle', icon: '🍾' }, { name: 'Battery', icon: '🔋' },
                { name: 'Keys', icon: '🔑' }, { name: 'Coins', icon: '🪙' },
                { name: 'Bottle Cap', icon: '🧢' }, { name: 'Paper Clip', icon: '📎' }
            ],
            organic: [
                { name: 'Apple Core', icon: '🍎' }, { name: 'Banana Peel', icon: '🍌' },
                { name: 'Coffee Grounds', icon: '☕' }, { name: 'Eggshells', icon: '🥚' },
                { name: 'Vegetable Scraps', icon: '🥕' }, { name: 'Tea Bag', icon: '🍵' },
                { name: 'Orange Peel', icon: '🍊' }, { name: 'Bread Crumbs', icon: '🍞' },
                { name: 'Leaves', icon: '🍃' }, { name: 'Grass Clippings', icon: '🌱' }
            ]
        };

        this.initializeGame();
    }

    initializeGame() {
        this.bindEvents();
        this.setupDragAndDrop();
        this.updateDisplay();
        this.renderAchievements();
        this.showTutorial();
    }

    bindEvents() {
        // Game controls
        document.getElementById('start-btn').addEventListener('click', () => this.startGame());
        document.getElementById('pause-btn').addEventListener('click', () => this.pauseGame());
        document.getElementById('reset-btn').addEventListener('click', () => this.resetGame());
        document.getElementById('hint-btn').addEventListener('click', () => this.useHint());
        document.getElementById('play-again-btn').addEventListener('click', () => this.playAgain());
        document.getElementById('start-tutorial-btn').addEventListener('click', () => this.hideTutorial());
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space' && this.gameActive) {
                e.preventDefault();
                this.pauseGame();
            }
            if (e.code === 'KeyH' && this.gameActive && this.hintsRemaining > 0) {
                this.useHint();
            }
        });
    }

    startGame() {
        this.gameActive = true;
        this.gamePaused = false;
        this.timeLeft = 60 + (this.level - 1) * 15; // More time for higher levels
        this.updateButtons();
        this.startTimer();
        this.generateItems();
        this.showFeedback('🚀 Game Started! Let\'s save the planet!', 'correct');
        this.hideTutorial();
    }

    pauseGame() {
        if (this.gameActive && !this.gamePaused) {
            this.gamePaused = true;
            this.showFeedback('⏸️ Game Paused - Press Space or click to resume', 'correct');
        } else if (this.gamePaused) {
            this.gamePaused = false;
            this.showFeedback('▶️ Game Resumed!', 'correct');
        }
        this.updateButtons();
    }

    resetGame() {
        this.score = 0;
        this.timeLeft = 60;
        this.level = 1;
        this.streak = 0;
        this.gameActive = false;
        this.gamePaused = false;
        this.totalItemsGenerated = 0;
        this.correctAnswers = 0;
        this.totalAnswers = 0;
        this.hintsRemaining = 3;
        this.itemsPerBin = { paper: 0, plastic: 0, glass: 0, metal: 0, organic: 0 };
        this.speedTracker = [];
        
        clearInterval(this.gameTimer);
        this.clearItems();
        this.updateDisplay();
        this.updateBinCounters();
        this.updateButtons();
        this.hideGameOver();
        this.hideMultiplier();
        this.showFeedback('🔄 Game Reset! Ready for a fresh start?', 'correct');
    }

    playAgain() {
        this.hideGameOver();
        this.resetGame();
        this.startGame();
    }

    startTimer() {
        this.gameTimer = setInterval(() => {
            if (this.gameActive && !this.gamePaused) {
                this.timeLeft--;
                this.updateDisplay();
                
                // Warning at 10 seconds
                if (this.timeLeft === 10) {
                    this.showFeedback('⚠️ Only 10 seconds left!', 'incorrect');
                }
                
                if (this.timeLeft <= 0) {
                    this.endGame();
                }
            }
        }, 1000);
    }

    generateItems() {
        if (!this.gameActive || this.gamePaused) return;

        const container = document.getElementById('items-container');
        
        // Adaptive item generation based on level
        const baseItemCount = Math.min(3 + Math.floor(this.level / 2), 6);
        const itemCount = Math.floor(Math.random() * 2) + baseItemCount;
        
        for (let i = 0; i < itemCount; i++) {
            const categories = Object.keys(this.gameItems);
            const randomCategory = categories[Math.floor(Math.random() * categories.length)];
            const randomItem = this.gameItems[randomCategory][Math.floor(Math.random() * this.gameItems[randomCategory].length)];
            
            const itemElement = this.createItemElement(randomItem, randomCategory);
            container.appendChild(itemElement);
            this.currentItems.push(itemElement);
        }

        this.totalItemsGenerated += itemCount;

        // Dynamic generation timing based on level
        const nextGenTime = Math.max(2000, 5000 - this.level * 200) + Math.random() * 2000;
        setTimeout(() => {
            if (this.gameActive && !this.gamePaused && this.currentItems.length < 10) {
                this.generateItems();
            }
        }, nextGenTime);
    }

    createItemElement(item, category) {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'recyclable-item';
        itemDiv.draggable = true;
        itemDiv.dataset.type = category;
        itemDiv.dataset.difficulty = this.getItemDifficulty(item.name);
        
        itemDiv.innerHTML = `
            <div class="item-icon">${item.icon}</div>
            <div class="item-name">${item.name}</div>
        `;
        
        return itemDiv;
    }

    getItemDifficulty(itemName) {
        const hardItems = ['Pizza Box', 'Mirror', 'Battery', 'Paper Towel', 'Plastic Wrap'];
        return hardItems.includes(itemName) ? 'hard' : 'easy';
    }

    setupDragAndDrop() {
        const container = document.getElementById('items-container');
        const bins = document.querySelectorAll('.recycling-bin');

        // Enhanced drag events
        container.addEventListener('dragstart', (e) => {
            if (e.target.classList.contains('recyclable-item') && this.gameActive && !this.gamePaused) {
                e.target.classList.add('dragging');
                this.createParticleEffect(e.target, '✨');
            }
        });

        container.addEventListener('dragend', (e) => {
            if (e.target.classList.contains('recyclable-item')) {
                e.target.classList.remove('dragging');
            }
        });

        // Enhanced drop handling
        bins.forEach(bin => {
            bin.addEventListener('dragover', (e) => {
                e.preventDefault();
                if (this.gameActive && !this.gamePaused) {
                    bin.classList.add('drag-over');
                }
            });

            bin.addEventListener('dragleave', () => {
                bin.classList.remove('drag-over');
            });

            bin.addEventListener('drop', (e) => {
                e.preventDefault();
                bin.classList.remove('drag-over');
                
                const draggedItem = document.querySelector('.dragging');
                if (draggedItem && this.gameActive && !this.gamePaused) {
                    this.handleDrop(draggedItem, bin);
                }
            });
        });
    }

    handleDrop(item, bin) {
        const itemType = item.dataset.type;
        const binType = bin.dataset.type;
        const isCorrect = itemType === binType;
        const difficulty = item.dataset.difficulty;
        const now = Date.now();

        this.totalAnswers++;
        this.trackSpeed(now);

        if (isCorrect) {
            this.handleCorrectDrop(item, bin, difficulty);
        } else {
            this.handleIncorrectDrop(item, bin);
        }

        // Remove item and update counters
        this.removeItem(item);
        
        // Check achievements and level progression
        this.checkAchievements();
        this.checkLevelUp();
        
        // Generate more items if needed
        if (this.currentItems.length < 3 && this.gameActive) {
            setTimeout(() => this.generateItems(), 500);
        }
    }

    handleCorrectDrop(item, bin, difficulty) {
        this.correctAnswers++;
        this.streak++;
        this.bestStreak = Math.max(this.bestStreak, this.streak);
        
        // Calculate points with bonuses
        const basePoints = difficulty === 'hard' ? 20 : 10;
        const levelBonus = this.level * 2;
        const streakBonus = Math.min(this.streak, 10) * 5;
        const totalPoints = basePoints + levelBonus + streakBonus;
        
        this.score += totalPoints;
        this.itemsPerBin[bin.dataset.type]++;
        
        // Visual feedback
        bin.classList.add('correct-drop');
        setTimeout(() => bin.classList.remove('correct-drop'), 600);
        
        this.createParticleEffect(bin, ['🎉', '✨', '⭐', '💚'][Math.floor(Math.random() * 4)]);
        this.showFeedback(`✅ Perfect! +${totalPoints} points! Streak: ${this.streak}`, 'correct');
        
        // Show multiplier if streak > 1
        if (this.streak > 1) {
            this.showMultiplier();
        }
        
        this.updateDisplay();
        this.updateBinCounters();
    }

    handleIncorrectDrop(item, bin) {
        this.streak = 0;
        const penalty = Math.max(5, this.level * 3);
        this.score = Math.max(0, this.score - penalty);
        
        bin.classList.add('wrong-drop');
        setTimeout(() => bin.classList.remove('wrong-drop'), 600);
        
        const itemName = item.querySelector('.item-name').textContent;
        const correctBin = this.getCorrectBinName(item.dataset.type);
        
        this.createParticleEffect(bin, '❌');
        this.showFeedback(`❌ Oops! ${itemName} goes in ${correctBin}. -${penalty} points`, 'incorrect');
        
        this.hideMultiplier();
        this.updateDisplay();
    }

    trackSpeed(timestamp) {
        this.speedTracker.push(timestamp);
        // Keep only recent entries (last 10 seconds)
        this.speedTracker = this.speedTracker.filter(t => timestamp - t < 10000);
    }

    removeItem(item) {
        const index = this.currentItems.indexOf(item);
        if (index > -1) {
            this.currentItems.splice(index, 1);
        }
        
        // Smooth removal animation
        item.style.animation = 'itemRemove 0.3s ease-out forwards';
        setTimeout(() => {
            if (item.parentNode) {
                item.parentNode.removeChild(item);
            }
        }, 300);
    }

    useHint() {
        if (this.hintsRemaining <= 0 || !this.gameActive || this.gamePaused) return;
        
        this.hintsRemaining--;
        
        // Highlight a random item and its correct bin
        const randomItem = this.currentItems[Math.floor(Math.random() * this.currentItems.length)];
        if (randomItem) {
            const correctBinType = randomItem.dataset.type;
            const correctBin = document.querySelector(`[data-type="${correctBinType}"]`);
            
            randomItem.classList.add('hint-highlight');
            correctBin.classList.add('drag-over');
            
            setTimeout(() => {
                randomItem.classList.remove('hint-highlight');
                correctBin.classList.remove('drag-over');
            }, 2000);
            
            this.showFeedback(`💡 Hint: This item goes in the ${correctBinType} bin!`, 'correct');
        }
        
        this.updateButtons();
    }

    checkLevelUp() {
        const requiredScore = this.level * 150;
        if (this.score >= requiredScore) {
            this.level++;
            this.timeLeft += 20; // Bonus time
            this.hintsRemaining = Math.min(this.hintsRemaining + 1, 5); // Bonus hint
            
            this.createParticleEffect(document.querySelector('.score-board'), '🎊');
            this.showFeedback(`🎉 Level Up! Welcome to Level ${this.level}! +20 seconds & bonus hint!`, 'correct');
            this.updateDisplay();
        }
    }

    checkAchievements() {
        const newUnlocks = [];
        
        // Check each achievement
        if (!this.achievements[0].unlocked && this.correctAnswers >= 1) {
            this.achievements[0].unlocked = true;
            newUnlocks.push(this.achievements[0]);
        }
        
        if (!this.achievements[1].unlocked && this.streak >= 5) {
            this.achievements[1].unlocked = true;
            newUnlocks.push(this.achievements[1]);
        }
        
        if (!this.achievements[2].unlocked && this.streak >= 10) {
            this.achievements[2].unlocked = true;
            newUnlocks.push(this.achievements[2]);
        }
        
        if (!this.achievements[3].unlocked && this.level >= 5) {
            this.achievements[3].unlocked = true;
            newUnlocks.push(this.achievements[3]);
        }
        
        if (!this.achievements[4].unlocked && this.score >= 500) {
            this.achievements[4].unlocked = true;
            newUnlocks.push(this.achievements[4]);
        }
        
        if (!this.achievements[5].unlocked && this.speedTracker.length >= 5) {
            this.achievements[5].unlocked = true;
            newUnlocks.push(this.achievements[5]);
        }
        
        const accuracy = this.totalAnswers > 0 ? (this.correctAnswers / this.totalAnswers) * 100 : 0;
        if (!this.achievements[6].unlocked && accuracy === 100 && this.totalAnswers >= 20) {
            this.achievements[6].unlocked = true;
            newUnlocks.push(this.achievements[6]);
        }
        
        if (!this.achievements[7].unlocked && this.correctAnswers >= 100) {
            this.achievements[7].unlocked = true;
            newUnlocks.push(this.achievements[7]);
        }
        
        // Process new achievements
        if (newUnlocks.length > 0) {
            this.newlyUnlocked.push(...newUnlocks);
            newUnlocks.forEach(achievement => {
                this.showFeedback(`🏆 Achievement Unlocked: ${achievement.name}!`, 'correct');
                this.score += 50; // Achievement bonus
            });
            this.renderAchievements();
        }
    }

    renderAchievements() {
        const grid = document.getElementById('achievements-grid');
        grid.innerHTML = '';
        
        this.achievements.forEach(achievement => {
            const badge = document.createElement('div');
            badge.className = `achievement-badge ${achievement.unlocked ? 'unlocked' : ''}`;
            badge.innerHTML = `
                <div class="achievement-icon">${achievement.icon}</div>
                <div class="achievement-name">${achievement.name}</div>
            `;
            badge.title = achievement.description;
            grid.appendChild(badge);
        });
    }

    createParticleEffect(element, emoji) {
        const rect = element.getBoundingClientRect();
        const container = document.getElementById('particle-container');
        
        for (let i = 0; i < 5; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.textContent = emoji;
            particle.style.left = (rect.left + rect.width / 2 + (Math.random() - 0.5) * 100) + 'px';
            particle.style.top = (rect.top + rect.height / 2 + (Math.random() - 0.5) * 50) + 'px';
            
            container.appendChild(particle);
            
            setTimeout(() => {
                if (particle.parentNode) {
                    particle.parentNode.removeChild(particle);
                }
            }, 2000);
        }
    }

    showMultiplier() {
        const multiplier = document.getElementById('multiplier-display');
        const multiplierValue = document.getElementById('multiplier-value');
        const bonus = Math.min(Math.floor(this.streak / 3) + 1, 5);
        
        multiplierValue.textContent = bonus;
        multiplier.classList.add('show');
    }

    hideMultiplier() {
        const multiplier = document.getElementById('multiplier-display');
        multiplier.classList.remove('show');
    }

    getCorrectBinName(type) {
        const binNames = {
            paper: 'Paper bin',
            plastic: 'Plastic bin',
            glass: 'Glass bin',
            metal: 'Metal bin',
            organic: 'Organic bin'
        };
        return binNames[type] || 'the correct bin';
    }

    showFeedback(message, type) {
        const feedback = document.getElementById('feedback');
        feedback.textContent = message;
        feedback.className = `feedback ${type}`;
        
        setTimeout(() => {
            feedback.textContent = '';
            feedback.className = 'feedback';
        }, 3000);
    }

    updateDisplay() {
        document.getElementById('score').textContent = this.score.toLocaleString();
        document.getElementById('timer').textContent = this.timeLeft;
        document.getElementById('level').textContent = this.level;
        document.getElementById('streak').textContent = this.streak;
        document.getElementById('hint-count').textContent = this.hintsRemaining;
        document.getElementById('next-level').textContent = this.level + 1;
        
        // Update progress bar
        const currentLevelScore = this.score % 150;
        const progressPercentage = (currentLevelScore / 150) * 100;
        document.getElementById('progress-fill').style.width = progressPercentage + '%';
    }

    updateBinCounters() {
        Object.keys(this.itemsPerBin).forEach(binType => {
            const bin = document.querySelector(`[data-type="${binType}"]`);
            const counter = bin.querySelector('.bin-counter');
            if (counter) {
                counter.textContent = this.itemsPerBin[binType];
            }
        });
    }

    updateButtons() {
        const startBtn = document.getElementById('start-btn');
        const pauseBtn = document.getElementById('pause-btn');
        const hintBtn = document.getElementById('hint-btn');
        
        if (!this.gameActive) {
            startBtn.innerHTML = '<i class="fas fa-play"></i> Start Game';
            startBtn.disabled = false;
            pauseBtn.disabled = true;
            hintBtn.disabled = true;
        } else if (this.gamePaused) {
            startBtn.innerHTML = '<i class="fas fa-play"></i> Resume';
            startBtn.disabled = true;
            pauseBtn.innerHTML = '<i class="fas fa-play"></i> Resume';
            pauseBtn.disabled = false;
            hintBtn.disabled = false;
        } else {
            startBtn.disabled = true;
            pauseBtn.innerHTML = '<i class="fas fa-pause"></i> Pause';
            pauseBtn.disabled = false;
            hintBtn.disabled = this.hintsRemaining <= 0;
        }
    }

    clearItems() {
        const container = document.getElementById('items-container');
        container.innerHTML = '';
        this.currentItems = [];
    }

    endGame() {
        this.gameActive = false;
        this.gamePaused = false;
        clearInterval(this.gameTimer);
        this.clearItems();
        this.showGameOver();
    }

    showGameOver() {
        const gameOverScreen = document.getElementById('game-over-screen');
        const finalScore = document.getElementById('final-score');
        const finalAccuracy = document.getElementById('final-accuracy');
        const finalStreak = document.getElementById('final-streak');
        const finalItems = document.getElementById('final-items');
        const performanceMessage = document.getElementById('performance-message');
        const newAchievements = document.getElementById('new-achievements');
        const gameOverTitle = document.getElementById('game-over-title');
        
        // Calculate final stats
        const accuracy = this.totalAnswers > 0 ? Math.round((this.correctAnswers / this.totalAnswers) * 100) : 0;
        
        // Update final stats display
        finalScore.textContent = this.score.toLocaleString();
        finalAccuracy.textContent = accuracy + '%';
        finalStreak.textContent = this.bestStreak;
        finalItems.textContent = this.correctAnswers;
        
        // Dynamic title based on performance
        if (this.score >= 1000) {
            gameOverTitle.textContent = '🏆 Incredible!';
        } else if (this.score >= 500) {
            gameOverTitle.textContent = '⭐ Excellent!';
        } else if (this.score >= 200) {
            gameOverTitle.textContent = '👍 Great Job!';
        } else {
            gameOverTitle.textContent = '🌱 Good Try!';
        }
        
        // Performance message
        let message = '';
        if (this.score >= 1000 && accuracy >= 90) {
            message = '🌟 Outstanding! You\'re a true recycling champion! The planet thanks you for your dedication to environmental protection.';
        } else if (this.score >= 500 && accuracy >= 80) {
            message = '🌍 Excellent work! You\'ve shown great commitment to saving our planet. Keep up the fantastic eco-friendly efforts!';
        } else if (this.score >= 200 && accuracy >= 70) {
            message = '♻️ Good job! You\'re making a real difference in protecting our environment. Every correctly sorted item counts!';
        } else if (accuracy >= 90) {
            message = '🎯 Great accuracy! You really understand recycling. With more practice, you\'ll be an eco-champion in no time!';
        } else if (this.bestStreak >= 10) {
            message = '🔥 Impressive streak! Your consistency shows you\'ve got the recycling spirit. Keep building those green habits!';
        } else {
            message = '🌱 Nice effort! Every step toward better recycling habits helps our planet. Practice makes perfect!';
        }
        
        performanceMessage.textContent = message;
        
        // Show new achievements
        if (this.newlyUnlocked.length > 0) {
            newAchievements.innerHTML = '<h4>🎉 New Achievements!</h4>';
            this.newlyUnlocked.forEach(achievement => {
                const achievementDiv = document.createElement('div');
                achievementDiv.className = 'new-achievement';
                achievementDiv.innerHTML = `
                    <strong>${achievement.icon} ${achievement.name}</strong><br>
                    <small>${achievement.description}</small>
                `;
                newAchievements.appendChild(achievementDiv);
            });
            this.newlyUnlocked = []; // Clear for next game
        } else {
            newAchievements.innerHTML = '';
        }
        
        gameOverScreen.classList.add('show');
        
        // Add celebration particles
        this.createParticleEffect(gameOverScreen, '🎉');
    }

    hideGameOver() {
        const gameOverScreen = document.getElementById('game-over-screen');
        gameOverScreen.classList.remove('show');
    }

    showTutorial() {
        const tutorial = document.getElementById('tutorial-overlay');
        tutorial.classList.remove('hide');
    }

    hideTutorial() {
        const tutorial = document.getElementById('tutorial-overlay');
        tutorial.classList.add('hide');
    }

    // Additional utility methods
    getRandomEncouragementMessage() {
        const messages = [
            "🌱 Keep going! Every item sorted helps our planet!",
            "♻️ You're making a difference!",
            "🌍 Great job protecting the environment!",
            "⭐ Fantastic recycling skills!",
            "🎯 You're getting better with each try!",
            "💚 Earth-friendly superstar!",
            "🔥 On fire with that recycling!",
            "✨ Stellar sorting skills!"
        ];
        return messages[Math.floor(Math.random() * messages.length)];
    }

    // Save game statistics (could be extended to localStorage if needed)
    getGameStatistics() {
        return {
            totalGames: 1,
            highScore: this.score,
            bestAccuracy: this.totalAnswers > 0 ? Math.round((this.correctAnswers / this.totalAnswers) * 100) : 0,
            bestStreak: this.bestStreak,
            totalItemsSorted: this.correctAnswers,
            achievementsUnlocked: this.achievements.filter(a => a.unlocked).length
        };
    }

    // Easter eggs and special events
    checkForSpecialEvents() {
        const now = new Date();
        const month = now.getMonth();
        const day = now.getDate();
        
        // Earth Day (April 22)
        if (month === 3 && day === 22) {
            this.showFeedback('🌍 Happy Earth Day! Double points today!', 'correct');
            return 2; // Double points multiplier
        }
        
        // World Environment Day (June 5)
        if (month === 5 && day === 5) {
            this.showFeedback('🌿 World Environment Day bonus!', 'correct');
            return 1.5;
        }
        
        return 1; // Normal multiplier
    }
}

// Enhanced CSS animations via JavaScript
const style = document.createElement('style');
style.textContent = `
    @keyframes itemRemove {
        from {
            opacity: 1;
            transform: scale(1) rotate(0deg);
        }
        to {
            opacity: 0;
            transform: scale(0.3) rotate(180deg);
        }
    }
    
    .recyclable-item.removing {
        animation: itemRemove 0.3s ease-out forwards;
    }
`;
document.head.appendChild(style);

// Initialize the enhanced game when the page loads
document.addEventListener('DOMContentLoaded', () => {
    // Add some loading animation
    const gameContainer = document.querySelector('.game-container');
    gameContainer.style.opacity = '0';
    gameContainer.style.transform = 'translateY(20px)';
    
    setTimeout(() => {
        gameContainer.style.transition = 'all 0.8s cubic-bezier(0.4, 0, 0.2, 1)';
        gameContainer.style.opacity = '1';
        gameContainer.style.transform = 'translateY(0)';
        
        // Initialize the game after animation
        setTimeout(() => {
            new EnhancedRecyclingGame();
        }, 200);
    }, 100);
    
    // Add some ambient particles on load
    const createAmbientParticles = () => {
        const container = document.getElementById('particle-container');
        const particles = ['🌿', '♻️', '🌱', '💚', '✨'];
        
        setInterval(() => {
            if (Math.random() < 0.1) { // 10% chance every interval
                const particle = document.createElement('div');
                particle.className = 'particle';
                particle.textContent = particles[Math.floor(Math.random() * particles.length)];
                particle.style.left = Math.random() * window.innerWidth + 'px';
                particle.style.top = window.innerHeight + 'px';
                particle.style.animation = 'particleFloat 8s ease-out forwards';
                
                container.appendChild(particle);
                
                setTimeout(() => {
                    if (particle.parentNode) {
                        particle.parentNode.removeChild(particle);
                    }
                }, 8000);
            }
        }, 2000);
    };
    
    // Start ambient particles after a delay
    setTimeout(createAmbientParticles, 3000);
});