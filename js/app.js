import { questions } from './data/questions.js';

class QuizApp {
    constructor() {
        this.appElement = document.getElementById('app');
        this.gameState = 'start'; // start, playing, result
        this.difficulty = 'Easy';
        this.score = 0;
        this.bestScores = JSON.parse(localStorage.getItem('turkishPoliticsQuizBestScores')) || {
            Easy: 0,
            Medium: 0,
            Hard: 0
        };
        this.gameQuestions = [];
        this.currentIndex = 0;
        this.isAnswered = false;
        this.selectedOption = null;

        this.render();
    }

    updateBestScore(newScore) {
        if (newScore > this.bestScores[this.difficulty]) {
            this.bestScores[this.difficulty] = newScore;
            localStorage.setItem('turkishPoliticsQuizBestScores', JSON.stringify(this.bestScores));
        }
    }

    startGame(difficulty) {
        this.difficulty = difficulty;
        this.score = 0;
        this.currentIndex = 0;
        this.isAnswered = false;
        this.selectedOption = null;

        // Filter and shuffle questions
        const filtered = questions.filter(q => q.difficulty === difficulty);
        this.gameQuestions = [...filtered].sort(() => 0.5 - Math.random()).slice(0, 10);

        this.gameState = 'playing';
        this.render();
    }

    handleOptionClick(option) {
        if (this.isAnswered) return;

        this.isAnswered = true;
        this.selectedOption = option;
        const currentQ = this.gameQuestions[this.currentIndex];

        if (option === currentQ.answer) {
            this.score += 10;
        }

        this.render(); // Re-render to show correct/wrong styles

        setTimeout(() => {
            if (this.currentIndex < this.gameQuestions.length - 1) {
                this.currentIndex++;
                this.isAnswered = false;
                this.selectedOption = null;
                this.render();
            } else {
                this.finishGame();
            }
        }, 1500);
    }

    finishGame() {
        this.updateBestScore(this.score);
        this.gameState = 'result';
        this.render();
    }

    goHome() {
        this.gameState = 'start';
        this.render();
    }

    render() {
        this.appElement.innerHTML = '';

        if (this.gameState === 'start') {
            this.renderStartScreen();
        } else if (this.gameState === 'playing') {
            this.renderQuizScreen();
        } else if (this.gameState === 'result') {
            this.renderResultScreen();
        }
    }

    renderStartScreen() {
        const container = document.createElement('div');
        container.className = 'screen start-screen';

        container.innerHTML = `
            <h1 class="title">Türk Siyaset Tarihi Bilgi Yarışması</h1>
            <p class="subtitle">Bilgini test et, tarihe yolculuk yap.</p>
            <div class="difficulty-container">
                <h2>Zorluk Seviyesi Seç</h2>
                <div class="difficulty-buttons"></div>
            </div>
        `;

        const btnContainer = container.querySelector('.difficulty-buttons');
        ['Easy', 'Medium', 'Hard'].forEach(level => {
            const btn = document.createElement('button');
            btn.className = `btn difficulty-btn ${level.toLowerCase()}`;
            btn.innerHTML = `
                <span class="level-name">${level === 'Easy' ? 'Kolay' : level === 'Medium' ? 'Orta' : 'Zor'}</span>
                <span class="best-score">En İyi: ${this.bestScores[level]}</span>
            `;
            btn.onclick = () => this.startGame(level);
            btnContainer.appendChild(btn);
        });

        this.appElement.appendChild(container);
    }

    renderQuizScreen() {
        const currentQ = this.gameQuestions[this.currentIndex];
        const progress = (this.currentIndex / 10) * 100;

        const container = document.createElement('div');
        container.className = 'screen quiz-screen';

        container.innerHTML = `
            <div class="header-bar">
                <div class="badge difficulty-badge">${this.difficulty === 'Easy' ? 'Kolay' : this.difficulty === 'Medium' ? 'Orta' : 'Zor'}</div>
                <div class="score-display">Puan: ${this.score}</div>
            </div>
            <div class="progress-bar-container">
                <div class="progress-bar" style="width: ${progress}%"></div>
            </div>
            <div class="question-card">
                <div class="question-number">Soru ${this.currentIndex + 1} / 10</div>
                <h2 class="question-text">${currentQ.question}</h2>
                <div class="options-grid"></div>
            </div>
        `;

        const optionsGrid = container.querySelector('.options-grid');
        currentQ.options.forEach(option => {
            const btn = document.createElement('button');
            let btnClass = 'option-btn';

            if (this.isAnswered) {
                if (option === currentQ.answer) btnClass += ' correct';
                else if (option === this.selectedOption) btnClass += ' wrong';
                else btnClass += ' disabled';
            }

            btn.className = btnClass;
            btn.textContent = option;
            btn.disabled = this.isAnswered;
            btn.onclick = () => this.handleOptionClick(option);
            optionsGrid.appendChild(btn);
        });

        this.appElement.appendChild(container);
    }

    renderResultScreen() {
        const isNewRecord = this.score >= this.bestScores[this.difficulty] && this.score > 0;

        const container = document.createElement('div');
        container.className = 'screen result-screen';

        container.innerHTML = `
            <div class="result-card">
                <h2 class="result-title">Oyun Bitti!</h2>
                <div class="score-circle">
                    <span class="score-value">${this.score}</span>
                    <span class="score-label">Puan</span>
                </div>
                ${isNewRecord ? '<div class="new-record-badge">🎉 Yeni Rekor! 🎉</div>' : ''}
                <div class="stats">
                    <p>Zorluk: <strong>${this.difficulty === 'Easy' ? 'Kolay' : this.difficulty === 'Medium' ? 'Orta' : 'Zor'}</strong></p>
                    <p>En İyi Puan: <strong>${this.bestScores[this.difficulty]}</strong></p>
                </div>
                <div class="action-buttons">
                    <button class="btn primary-btn" id="play-again">Tekrar Oyna</button>
                    <button class="btn secondary-btn" id="go-home">Ana Menü</button>
                </div>
            </div>
        `;

        container.querySelector('#play-again').onclick = () => this.startGame(this.difficulty);
        container.querySelector('#go-home').onclick = () => this.goHome();

        this.appElement.appendChild(container);
    }
}

// Initialize App
new QuizApp();
