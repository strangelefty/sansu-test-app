// グローバル変数
let currentTest = null;
let userAnswers = [];
let testResults = JSON.parse(localStorage.getItem('sansu_results') || '{}');

// 初期化
document.addEventListener('DOMContentLoaded', () => {
    renderTestLists();
    updateProgress();
});

// テスト一覧を描画
function renderTestLists() {
    const lists = {
        1: [1, 2, 3, 4, 5, 6, 7, 8],
        2: [9, 10, 11, 12, 13, 14, 15, 16],
        3: [17, 18, 19, 20, 21, 22, 23, 24]
    };

    Object.keys(lists).forEach(phase => {
        const container = document.getElementById(`test-list-${phase}`);
        lists[phase].forEach(testId => {
            const test = testData[testId];
            const isDone = testResults[testId] !== undefined;
            const score = testResults[testId]?.score || 0;

            const li = document.createElement('li');
            li.className = 'test-item';
            li.dataset.id = testId;
            li.innerHTML = `
                <div class="test-info">
                    <label class="checkbox-container">
                        <input type="checkbox" class="test-checkbox" ${isDone ? 'checked' : ''} disabled>
                        <span class="checkmark"></span>
                    </label>
                    <span class="test-title">${test.title}</span>
                    ${isDone ? `<span class="test-score">${score}/10</span>` : ''}
                </div>
                <button class="btn-start" onclick="startTest(${testId})">
                    <i class="fas fa-play"></i> 開始
                </button>
            `;
            container.appendChild(li);
        });
    });
}

// テスト開始
function startTest(testId) {
    currentTest = testId;
    userAnswers = new Array(10).fill('');

    const test = testData[testId];
    document.getElementById('test-screen-title').textContent = test.title;

    const questionContainer = document.getElementById('question-container');
    questionContainer.innerHTML = '';

    test.questions.forEach((q, index) => {
        const div = document.createElement('div');
        div.className = 'question-item';
        div.innerHTML = `
            <div class="question-number">問${index + 1}</div>
            <div class="question-text">${q.q}</div>
            <input type="text" 
                   class="answer-input" 
                   id="answer-${index}"
                   placeholder="答え"
                   autocomplete="off">
        `;
        questionContainer.appendChild(div);
    });

    // 画面切り替え
    document.getElementById('home-screen').style.display = 'none';
    document.getElementById('test-screen').style.display = 'block';
    document.getElementById('result-screen').style.display = 'none';

    window.scrollTo(0, 0);
}

// 採点
function submitTest() {
    const test = testData[currentTest];
    let correctCount = 0;

    // 答えを取得
    userAnswers = [];
    test.questions.forEach((q, index) => {
        const input = document.getElementById(`answer-${index}`);
        const userAnswer = input.value.trim();
        userAnswers.push(userAnswer);

        if (userAnswer.toLowerCase() === q.a.toLowerCase()) {
            correctCount++;
            input.classList.add('correct');
        } else {
            input.classList.add('incorrect');
        }
    });

    // 結果を保存
    testResults[currentTest] = {
        score: correctCount,
        date: new Date().toISOString(),
        answers: userAnswers
    };
    localStorage.setItem('sansu_results', JSON.stringify(testResults));

    // 結果画面へ
    setTimeout(() => {
        showResult(correctCount);
    }, 1000);
}

// 結果表示
function showResult(score) {
    document.getElementById('test-screen').style.display = 'none';
    document.getElementById('result-screen').style.display = 'block';

    const test = testData[currentTest];
    document.getElementById('test-screen-title').textContent = test.title;
    document.getElementById('score-number').textContent = score;

    let message = '';
    let title = '';

    if (score === 10) {
        title = '💯 パーフェクト！';
        message = 'すごい！全問正解だよ！天才だね！';
    } else if (score >= 8) {
        title = '🌟 すばらしい！';
        message = 'とってもよくできました！もう少しでパーフェクトだよ！';
    } else if (score >= 6) {
        title = '👍 よくできました！';
        message = 'がんばったね！次はもっと高得点を目指そう！';
    } else if (score >= 4) {
        title = '📝 もう少し！';
        message = '惜しい！復習してもう一度チャレンジしてみよう！';
    } else {
        title = '💪 がんばろう！';
        message = '難しかったね。でも大丈夫！何度でも挑戦できるよ！';
    }

    document.getElementById('result-title').textContent = title;
    document.getElementById('result-message').textContent = message;

    window.scrollTo(0, 0);
}

// 答え合わせ表示
function reviewAnswers() {
    const reviewContainer = document.getElementById('review-container');
    const test = testData[currentTest];

    reviewContainer.innerHTML = '';

    test.questions.forEach((q, index) => {
        const userAnswer = userAnswers[index] || '（未回答）';
        const isCorrect = userAnswer.toLowerCase() === q.a.toLowerCase();

        const div = document.createElement('div');
        div.className = `review-item ${isCorrect ? 'correct' : 'incorrect'}`;
        div.innerHTML = `
            <div class="review-number">問${index + 1}</div>
            <div class="review-question">${q.q}</div>
            <div class="review-answer">
                <span class="label">あなたの答え:</span>
                <span class="user-answer">${userAnswer}</span>
            </div>
            <div class="review-correct">
                <span class="label">正しい答え:</span>
                <span class="correct-answer">${q.a}</span>
            </div>
        `;
        reviewContainer.appendChild(div);
    });

    document.getElementById('answer-review').style.display = 'block';
}

// ホームに戻る
function goHome() {
    document.getElementById('home-screen').style.display = 'block';
    document.getElementById('test-screen').style.display = 'none';
    document.getElementById('result-screen').style.display = 'none';

    renderTestLists();
    updateProgress();

    window.scrollTo(0, 0);
}

// 進捗更新
function updateProgress() {
    const total = 24;
    const completed = Object.keys(testResults).length;
    const percent = Math.round((completed / total) * 100);

    document.getElementById('progress-percent').textContent = `${percent}%`;

    // 平均点を計算
    if (completed > 0) {
        const totalScore = Object.values(testResults).reduce((sum, result) => sum + result.score, 0);
        const avgScore = (totalScore / completed).toFixed(1);
        document.getElementById('avg-score').textContent = `${avgScore}点`;
    } else {
        document.getElementById('avg-score').textContent = '-';
    }
}
