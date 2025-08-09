// Estado do jogo
let gameState = {
    players: [],
    questions: [],
    currentQuestionIndex: 0,
    questionNumber: 1,
    currentRound: {
        player1: null,
        player2: null
    },
    gameMode: 'points',
    winPoints: 10,
    playerLives: 3,
    timeEnabled: false,
    questionTime: 30,
    shuffleQuestions: true,
    timer: null,
    timeRemaining: 0,
    isPaused: false,
    usedQuestions: [],
    gameEnded: false
};

// Avatares disponíveis
const availableAvatars = [
    'player1_default.png',
    'player2_default.png',
    'player3_default.png',
    'player4_default.png',
    'player5_default.png',
    'player6_default.png',
    'player7_default.png',
    'player8_default.png',
    'player9_default.png',
    'player10_default.png',
    'player11_default.png',
    'player12_default.png'
];

// Elementos do DOM
const screens = {
    config: document.getElementById('config-screen'),
    round: document.getElementById('round-screen'),
    game: document.getElementById('game-screen'),
    result: document.getElementById('result-screen')
};

// Inicialização
document.addEventListener('DOMContentLoaded', function() {
    initializeGame();
    setupEventListeners();
});

function initializeGame() {
    // Adicionar dois jogadores padrão
    addPlayer('Jogador 1');
    addPlayer('Jogador 2');
    
    // Adicionar perguntas de exemplo no textarea
    document.getElementById('multiple-questions').value = 'Qual é a capital do Brasil?\nQuem descobriu o Brasil?\nEm que ano foi proclamada a República?';
    
    updatePlayersDisplay();
    updateQuestionsDisplay();
}

function setupEventListeners() {
    // Configurações
    document.getElementById('add-player').addEventListener('click', () => {
        if (gameState.players.length < 12) {
            const name = `Jogador ${gameState.players.length + 1}`;
            addPlayer(name);
            updatePlayersDisplay();
        }
    });

    document.getElementById('add-questions').addEventListener('click', () => {
        const textarea = document.getElementById('multiple-questions');
        const questions = textarea.value.trim().split('\n').filter(q => q.trim() !== '');
        if (questions.length > 0) {
            questions.forEach(question => addQuestion(question.trim()));
            textarea.value = '';
            updateQuestionsDisplay();
        }
    });

    // Modo de jogo
    document.querySelectorAll('input[name="game-mode"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
            gameState.gameMode = e.target.value;
            document.getElementById('points-options').classList.toggle('hidden', e.target.value !== 'points');
            document.getElementById('elimination-options').classList.toggle('hidden', e.target.value !== 'elimination');
        });
    });

    // Tempo
    document.getElementById('enable-time').addEventListener('change', (e) => {
        gameState.timeEnabled = e.target.checked;
        document.getElementById('time-options').classList.toggle('hidden', !e.target.checked);
    });

    // Iniciar jogo
    document.getElementById('start-game').addEventListener('click', startGame);

    // Tela de preparação
    document.getElementById('ready-btn').addEventListener('click', startCountdown);

    // Controles do jogo
    document.getElementById('correct-btn').addEventListener('click', showCorrectPlayerModal);
    document.getElementById('skip-btn').addEventListener('click', skipQuestion);
    document.getElementById('end-btn').addEventListener('click', () => {
        document.getElementById('confirm-end-modal').classList.remove('hidden');
    });

    document.getElementById('pause-btn').addEventListener('click', togglePause);

    // Modal de avatar
    document.getElementById('cancel-avatar').addEventListener('click', closeAvatarModal);

    // Modal de jogador correto
    document.getElementById('cancel-correct').addEventListener('click', closeCorrectPlayerModal);

    // Novo jogo
    document.getElementById('new-game-btn').addEventListener('click', newGame);

    document.getElementById('cancel-end-btn').addEventListener('click', () => {
        document.getElementById('confirm-end-modal').classList.add('hidden');
    });

    document.getElementById('confirm-end-btn').addEventListener('click', () => {
        document.getElementById('confirm-end-modal').classList.add('hidden');
        endGame(); // função já existente
    });

}

function addPlayer(name, avatar = null) {
    const usedAvatars = gameState.players.map(p => p.avatar);
    const availablePlayerAvatars = availableAvatars.filter(a => !usedAvatars.includes(a));

    if (availablePlayerAvatars.length === 0) return;

    // Se não informar avatar, pega o primeiro disponível (sem aleatoriedade)
    const chosenAvatar = avatar || availablePlayerAvatars[0];

    const player = {
        id: Date.now() + Math.floor(Math.random() * 1000), // id único
        name: name,
        avatar: chosenAvatar,
        points: 0,
        lives: gameState.playerLives,
        isAlive: true
    };

    gameState.players.push(player);
}


function removePlayer(playerId) {
    gameState.players = gameState.players.filter(p => p.id !== playerId);
    updatePlayersDisplay();
}

function addQuestion(questionText) {
    gameState.questions.push({
        id: Date.now(),
        text: questionText
    });
}

function removeQuestion(questionId) {
    gameState.questions = gameState.questions.filter(q => q.id !== questionId);
    updateQuestionsDisplay();
}

function updatePlayersDisplay() {
    const container = document.getElementById('players-list');
    container.innerHTML = '';
    
    gameState.players.forEach(player => {
        const playerDiv = document.createElement('div');
        playerDiv.className = 'player-item';
        playerDiv.innerHTML = `
            <img class="player-avatar-config" src="artes/${player.avatar}" alt="${player.name}" data-player-id="${player.id}">
            <input type="text" class="player-name-input" value="${player.name}" data-player-id="${player.id}">
            <button class="retro-btn remove-player" data-player-id="${player.id}">REMOVER</button>
        `;
        container.appendChild(playerDiv);
    });

    // Event listeners para os novos elementos
    container.querySelectorAll('.player-avatar-config').forEach(avatar => {
        avatar.addEventListener('click', (e) => {
            const playerId = parseInt(e.target.dataset.playerId);
            showAvatarModal(playerId);
        });
    });

    container.querySelectorAll('.player-name-input').forEach(input => {
        input.addEventListener('change', (e) => {
            const playerId = parseInt(e.target.dataset.playerId);
            const player = gameState.players.find(p => p.id === playerId);
            if (player) {
                player.name = e.target.value;
            }
        });
    });

    container.querySelectorAll('.remove-player').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const playerId = parseInt(e.target.dataset.playerId);
            if (gameState.players.length > 2) {
                removePlayer(playerId);
            }
        });
    });
}

function updateQuestionsDisplay() {
    const container = document.getElementById('questions-list');
    container.innerHTML = '';
    
    gameState.questions.forEach(question => {
        const questionDiv = document.createElement('div');
        questionDiv.className = 'question-item';
        questionDiv.innerHTML = `
            <span class="question-text">${question.text}</span>
            <button class="retro-btn remove-question" data-question-id="${question.id}">REMOVER</button>
        `;
        container.appendChild(questionDiv);
    });

    // Event listeners para remoção de perguntas
    container.querySelectorAll('.remove-question').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const questionId = parseInt(e.target.dataset.questionId);
            if (gameState.questions.length > 1) {
                removeQuestion(questionId);
            }
        });
    });
}

function showAvatarModal(playerId) {
    const modal = document.getElementById('avatar-modal');
    const grid = document.getElementById('avatars-grid');
    
    grid.innerHTML = '';
    
    const usedAvatars = gameState.players.filter(p => p.id !== playerId).map(p => p.avatar);
    
    availableAvatars.forEach(avatar => {
        const img = document.createElement('img');
        img.src = `artes/${avatar}`;
        img.className = 'avatar-option';
        if (usedAvatars.includes(avatar)) {
            img.classList.add('disabled');
        } else {
            img.addEventListener('click', () => {
                const player = gameState.players.find(p => p.id === playerId);
                if (player) {
                    player.avatar = avatar;
                    updatePlayersDisplay();
                    closeAvatarModal();
                }
            });
        }
        grid.appendChild(img);
    });
    
    modal.classList.remove('hidden');
}

function closeAvatarModal() {
    document.getElementById('avatar-modal').classList.add('hidden');
}

function startGame() {
    // Validações
    if (gameState.players.length < 2) {
        alert('É necessário pelo menos 2 jogadores!');
        return;
    }
    
    if (gameState.questions.length < 1) {
        alert('É necessário pelo menos 1 pergunta!');
        return;
    }

    // Configurações finais
    gameState.shuffleQuestions = document.getElementById('shuffle-questions').checked;
    gameState.timeEnabled = document.getElementById('enable-time').checked;
    gameState.questionTime = parseInt(document.getElementById('question-time').value);
    gameState.gameMode = document.querySelector('input[name="game-mode"]:checked').value;
    gameState.winPoints = parseInt(document.getElementById('win-points').value);
    gameState.playerLives = parseInt(document.getElementById('player-lives').value);

    // Resetar vidas dos jogadores se for modo eliminação
    if (gameState.gameMode === 'elimination') {
        gameState.players.forEach(player => {
            player.lives = gameState.playerLives;
            player.isAlive = true;
        });
    }

    // Embaralhar perguntas se necessário
    if (gameState.shuffleQuestions) {
        shuffleArray(gameState.questions);
    }

    // Mostrar intro antes de começar a rodada
    showDuelIntro(() => {
        chooseNextRound();
        showScreen('round');
    });
}

function showDuelIntro(callback) {
    const words = ["IT'S", "TIME", "TO", "DU", "DU", "DU", "DU", "DUEL!"];
    const duelIntro = document.getElementById('duel-intro');
    const duelWord = document.getElementById('duel-word');
    const colors = [
        "rgba(255, 0, 110, 0.7)",
        "rgba(131, 56, 236, 0.7)",
        "rgba(58, 134, 255, 0.7)",
        "rgba(0, 184, 160, 0.7)",
        "rgba(255, 214, 10, 0.7)",
        "rgba(255, 72, 0, 0.7)",
        "rgba(6, 214, 160, 0.7)",
        "rgba(239, 71, 111, 0.7)"
    ];

    duelIntro.classList.remove('hidden');

    let index = 0;

    function showNextWord() {
        if (index >= words.length) {
            // Fim da intro
            setTimeout(() => {
                duelIntro.classList.add('hidden');
                if (callback) callback();
            }, 200);
            return;
        }

        duelWord.textContent = words[index];

        // fundo colorido semi-transparente
        duelIntro.style.backgroundColor = colors[index % colors.length];

        // rotação e tamanho aleatórios
        const rotation = (Math.random() * 20 - 10) + "deg";
        const scale = 1 + (Math.random() * 0.4 - 0.2);
        duelWord.style.transform = `rotate(${rotation}) scale(${scale})`;

        index++;
        setTimeout(showNextWord, 300); // agora 0,3s por palavra
    }

    showNextWord();
}

function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

function chooseNextRound() {
    const alivePlayers = gameState.players.filter(p => p.isAlive || gameState.gameMode === 'points');
    
    if (alivePlayers.length < 2) {
        endGame();
        return;
    }

    // Escolher dois jogadores aleatórios
    const shuffled = [...alivePlayers];
    shuffleArray(shuffled);
    
    gameState.currentRound.player1 = shuffled[0];
    gameState.currentRound.player2 = shuffled[1];

    updateRoundScreen();
}

function updateRoundScreen() {
    document.getElementById('round-info').textContent = `PERGUNTA ${gameState.questionNumber}`;
    
    const player1 = gameState.players.find(p => p.id === gameState.currentRound.player1.id);
    const player2 = gameState.players.find(p => p.id === gameState.currentRound.player2.id);
    
    document.getElementById('player1-name-vs').textContent = player1.name;
    document.getElementById('player2-name-vs').textContent = player2.name;
    
    // Usar a função para garantir carregamento das imagens
    const player1AvatarPath = `artes/${player1.avatar}`;
    const player2AvatarPath = `artes/${player2.avatar}`;

    // Avatares da tela de preparação
    ensureImageLoaded(document.getElementById('player1-avatar-vs'), player1AvatarPath);
    ensureImageLoaded(document.getElementById('player2-avatar-vs'), player2AvatarPath);

    // Avatares da tela de jogo (para evitar src="" durante a contagem)
    const player1Avatar = document.getElementById('player1-avatar');
    const player2Avatar = document.getElementById('player2-avatar');

    player1Avatar.src = player1AvatarPath;
    player2Avatar.src = player2AvatarPath;
    player1Avatar.className = 'player-avatar';
    player2Avatar.className = 'player-avatar';
    document.getElementById('hit-effect').classList.add('hidden');
    document.getElementById('question-number').textContent = `PERGUNTA ${gameState.questionNumber}`;
    updateRanking();
    updateLivesDisplay();

    if (gameState.timeEnabled) {
    gameState.timeRemaining = gameState.questionTime;
    updateTimerDisplay();
    } else {
    document.getElementById('timer').textContent = '--';
    }
}

function startCountdown() {
    showScreen('game');
    setGameButtonsEnabled(false);
    
    // Mostrar tela de contagem regressiva
    const questionElement = document.getElementById('current-question');
    questionElement.classList.add('hidden');
    let countdown = 3;
    
    const countdownInterval = setInterval(() => {
        questionElement.textContent = countdown > 0 ? countdown : 'COMEÇAR!';
        questionElement.classList.remove('hidden'); // Mostra só a contagem
        countdown--;
        
        if (countdown < -1) {
            clearInterval(countdownInterval);
            questionElement.classList.add('hidden'); // Esconde "COMEÇAR!"
            startRound();
        }
    }, 1000);
}

function startRound() {
    updateGameScreen();

    // Mostrar a pergunta (agora sim pode aparecer)
    document.getElementById('current-question').classList.remove('hidden');

    // Iniciar timer se habilitado
    if (gameState.timeEnabled) {
        startTimer();
    }

    setGameButtonsEnabled(true);
}

function updateGameScreen() {
    document.getElementById('question-number').textContent = `PERGUNTA ${gameState.questionNumber}`;
    
    // Mostrar pergunta atual
    const currentQuestion = getCurrentQuestion();
    document.getElementById('current-question').textContent = currentQuestion.text;
    
    // Atualizar avatares dos jogadores - resetar para versões padrão
    const player1 = gameState.players.find(p => p.id === gameState.currentRound.player1.id);
    const player2 = gameState.players.find(p => p.id === gameState.currentRound.player2.id);
    
    const player1Avatar = document.getElementById('player1-avatar');
    const player2Avatar = document.getElementById('player2-avatar');
    
    // Resetar para avatares padrão
    player1Avatar.src = `artes/${player1.avatar}`;
    player2Avatar.src = `artes/${player2.avatar}`;
    
    // Remover todas as classes de animação
    player1Avatar.className = 'player-avatar';
    player2Avatar.className = 'player-avatar';
    
    // Esconder efeito de golpe
    document.getElementById('hit-effect').classList.add('hidden');
    
    // Mostrar vidas se for modo eliminação
    updateLivesDisplay();
    
    // Atualizar ranking
    updateRanking();
}

// Função para garantir que as imagens não quebrem
function ensureImageLoaded(imgElement, src, fallback = 'artes/player1_default.png') {
    imgElement.onerror = function() {
        this.src = fallback;
    };
    imgElement.src = src;
}

function getCurrentQuestion() {
    if (gameState.currentQuestionIndex >= gameState.questions.length) {
        // Reembaralhar perguntas
        if (gameState.shuffleQuestions) {
            shuffleArray(gameState.questions);
        }
        gameState.currentQuestionIndex = 0;
    }
    
    return gameState.questions[gameState.currentQuestionIndex];
}

function updateLivesDisplay() {
    const player1Lives = document.getElementById('player1-lives');
    const player2Lives = document.getElementById('player2-lives');
    
    if (gameState.gameMode === 'elimination') {
        const player1 = gameState.currentRound.player1;
        const player2 = gameState.currentRound.player2;
        
        player1Lives.innerHTML = `<img class="life-heart" src="artes/coracao.png"> ${player1.lives}`;
        player2Lives.innerHTML = `<img class="life-heart" src="artes/coracao.png"> ${player2.lives}`;
        
        player1Lives.style.display = 'flex';
        player2Lives.style.display = 'flex';
    } else {
        player1Lives.style.display = 'none';
        player2Lives.style.display = 'none';
    }
}

function updateRanking() {
    const rankingList = document.getElementById('ranking-list');
    rankingList.innerHTML = '';
    
    const sortedPlayers = [...gameState.players].sort((a, b) => {
        if (gameState.gameMode === 'points') {
            return b.points - a.points;
        } else {
            if (!a.isAlive && b.isAlive) return 1;
            if (a.isAlive && !b.isAlive) return -1;
            return b.lives - a.lives;
        }
    });
    
    sortedPlayers.forEach((player, index) => {
        const rankingItem = document.createElement('div');
        rankingItem.className = `ranking-item ${index === 0 ? 'first' : ''}`;
        
        const score = gameState.gameMode === 'points' ? player.points : player.lives;
        const status = gameState.gameMode === 'elimination' && !player.isAlive ? ' (ELIMINADO)' : '';
        
        rankingItem.innerHTML = `
            <span>${player.name}${status}</span>
            <span>${score}</span>
        `;
        rankingList.appendChild(rankingItem);
    });
}

function startTimer() {
    gameState.timeRemaining = gameState.questionTime;
    gameState.isPaused = false;
    
    updateTimerDisplay();
    
    gameState.timer = setInterval(() => {
        if (!gameState.isPaused) {
            gameState.timeRemaining--;
            updateTimerDisplay();
            
            if (gameState.timeRemaining <= 0) {
                clearInterval(gameState.timer);
                skipQuestion();
            }
        }
    }, 1000);
}

function updateTimerDisplay() {
    const timerElement = document.getElementById('timer');
    timerElement.textContent = gameState.timeRemaining;
    
    if (gameState.timeRemaining <= 10) {
        timerElement.classList.add('warning');
    } else {
        timerElement.classList.remove('warning');
    }
}

function togglePause() {
    gameState.isPaused = !gameState.isPaused;
    document.getElementById('pause-btn').textContent = gameState.isPaused ? 'CONTINUAR' : 'PAUSAR';
}

function showCorrectPlayerModal() {
    if (gameState.timer) {
        clearInterval(gameState.timer);
    }
    
    const modal = document.getElementById('correct-player-modal');
    const options = document.getElementById('correct-player-options');
    
    options.innerHTML = '';
    
    [gameState.currentRound.player1, gameState.currentRound.player2].forEach(player => {
        const button = document.createElement('button');
        button.className = 'correct-player-btn';
        button.innerHTML = `
            <img class="correct-player-avatar" src="artes/${player.avatar}">
            <span>${player.name}</span>
        `;
        button.addEventListener('click', () => {
            playerAnsweredCorrect(player);
            closeCorrectPlayerModal();
        });
        options.appendChild(button);
    });
    
    modal.classList.remove('hidden');
}

function closeCorrectPlayerModal() {
    document.getElementById('correct-player-modal').classList.add('hidden');
}

function playerAnsweredCorrect(correctPlayer) {
    const wrongPlayer = correctPlayer === gameState.currentRound.player1 ? 
                       gameState.currentRound.player2 : gameState.currentRound.player1;
    
    // Atualizar pontuação/vidas
    if (gameState.gameMode === 'points') {
        correctPlayer.points++;
    } else {
        wrongPlayer.lives--;
        if (wrongPlayer.lives <= 0) {
            wrongPlayer.isAlive = false;
        }

        if (wrongPlayer.lives <= 0) {
            showEliminationBanner(`${wrongPlayer.name} foi eliminado!`);
        }
    }
    
    // Animação de acerto
    playHitAnimation(correctPlayer, wrongPlayer);
    
    // Verificar vitória
    setTimeout(() => {
        if (checkWinCondition()) {
            endGame();
        } else {
            nextQuestion();
        }
    }, 2000);
}

function playHitAnimation(winner, loser) {
    const winnerElement = winner === gameState.currentRound.player1 ? 
                         document.getElementById('player1-avatar') : 
                         document.getElementById('player2-avatar');
    
    const loserElement = loser === gameState.currentRound.player1 ? 
                        document.getElementById('player1-avatar') : 
                        document.getElementById('player2-avatar');
    
    // Mudar avatares
    const winnerBaseName = winner.avatar.replace('_default.png', '');
    const loserBaseName = loser.avatar.replace('_default.png', '');
    
    winnerElement.src = `artes/${winnerBaseName}_soco.png`;
    
    // Mostrar efeito de golpe
    setTimeout(() => {
        document.getElementById('hit-effect').classList.remove('hidden');
        
        setTimeout(() => {
            loserElement.src = `artes/${loserBaseName}_triste.png`;
            
            // Animação de voo
            if (loser === gameState.currentRound.player1) {
                loserElement.classList.add('flying-left');
            } else {
                loserElement.classList.add('flying-right');
            }
        }, 300);
    }, 200);
}

function checkWinCondition() {
    if (gameState.gameMode === 'points') {
        return gameState.players.some(player => player.points >= gameState.winPoints);
    } else {
        const alivePlayers = gameState.players.filter(player => player.isAlive);
        return alivePlayers.length <= 1;
    }
}

function skipQuestion() {
    if (gameState.timer) {
        clearInterval(gameState.timer);
    }
    
    // Apenas avança para próxima pergunta sem trocar jogadores
    gameState.currentQuestionIndex++;
    gameState.questionNumber++;
    
    // Resetar animações antes de mostrar nova pergunta
    resetAnimations();
    
    // Mostrar nova pergunta com os mesmos jogadores
    updateGameScreen();
    
    // Se o tempo estiver habilitado, reiniciar timer
    if (gameState.timeEnabled) {
        startTimer();
    }
}

function resetAnimations() {
    const player1Avatar = document.getElementById('player1-avatar');
    const player2Avatar = document.getElementById('player2-avatar');
    
    // Remover classes de animação
    player1Avatar.classList.remove('hit', 'sad', 'flying-left', 'flying-right');
    player2Avatar.classList.remove('hit', 'sad', 'flying-left', 'flying-right');
    
    // Resetar estilos
    player1Avatar.style.opacity = '1';
    player2Avatar.style.opacity = '1';
    player1Avatar.style.transform = 'scaleX(-1)';
    player2Avatar.style.transform = 'none';
    
    // Esconder efeito de golpe
    document.getElementById('hit-effect').classList.add('hidden');
}

function nextQuestion() {
    gameState.currentQuestionIndex++;
    gameState.questionNumber++;
    
    // Escolher próxima dupla
    chooseNextRound();
    
    if (!gameState.gameEnded) {
        showScreen('round');
    }
}

function endGame() {
    gameState.gameEnded = true;
    
    if (gameState.timer) {
        clearInterval(gameState.timer);
    }
    
    showResultScreen();
}

function showResultScreen() {
    let winner;
    
    if (gameState.gameMode === 'points') {
        winner = gameState.players.reduce((prev, current) => 
            prev.points > current.points ? prev : current
        );
    } else {
        winner = gameState.players.find(player => player.isAlive) || 
                gameState.players.reduce((prev, current) => 
                    prev.lives > current.lives ? prev : current
                );
    }
    
    document.getElementById('winner-avatar').src = `artes/${winner.avatar}`;
    document.getElementById('winner-name').textContent = winner.name;
    
    // Ranking final
    const finalRankingList = document.getElementById('final-ranking-list');
    finalRankingList.innerHTML = '';
    
    const sortedPlayers = [...gameState.players].sort((a, b) => {
        if (gameState.gameMode === 'points') {
            return b.points - a.points;
        } else {
            if (!a.isAlive && b.isAlive) return 1;
            if (a.isAlive && !b.isAlive) return -1;
            return b.lives - a.lives;
        }
    });
    
    sortedPlayers.forEach((player, index) => {
        const rankingItem = document.createElement('div');
        rankingItem.className = `final-ranking-item ${index === 0 ? 'winner' : ''}`;
        
        const score = gameState.gameMode === 'points' ? `${player.points} pontos` : `${player.lives} vidas`;
        
        rankingItem.innerHTML = `
            <span>${index + 1}º - ${player.name}</span>
            <span>${score}</span>
        `;
        finalRankingList.appendChild(rankingItem);
    });
    
    showScreen('result');
}

function newGame() {
    // Resetar estado
    gameState.players.forEach(player => {
        player.points = 0;
        player.lives = gameState.playerLives;
        player.isAlive = true;
    });
    
    gameState.currentQuestionIndex = 0;
    gameState.questionNumber = 1;
    gameState.gameEnded = false;
    
    if (gameState.timer) {
        clearInterval(gameState.timer);
    }
    
    showScreen('config');
}

function showScreen(screenName) {
    Object.values(screens).forEach(screen => screen.classList.remove('active'));
    screens[screenName].classList.add('active');
}

function showEliminationBanner(text) {
    const banner = document.getElementById('elimination-banner');
    banner.textContent = text;
    banner.classList.remove('hidden');

    setTimeout(() => {
        banner.classList.add('hidden');
    }, 2500);
}

function setGameButtonsEnabled(enabled) {
    document.getElementById('correct-btn').disabled = !enabled;
    document.getElementById('skip-btn').disabled = !enabled;

    const btnClass = enabled ? 'remove' : 'add';
    document.getElementById('correct-btn').classList[btnClass]('disabled');
    document.getElementById('skip-btn').classList[btnClass]('disabled');
}
