const menuElement = document.getElementById('menu');
const gameElement = document.getElementById('game');
const boardElement = document.getElementById('board');
const cells = document.querySelectorAll('.cell');
const currentPlayerDisplay = document.getElementById('current-player');
const scoreXDisplay = document.getElementById('score-x');
const scoreODisplay = document.getElementById('score-o');
const resultModal = document.getElementById('result-modal');
const resultMessage = document.getElementById('result-message');
const diffSelector = document.getElementById('difficulty-selector');

// Buttons
const btnPvP = document.getElementById('btn-pvp');
const btnPvC = document.getElementById('btn-pvc');
const btnEasy = document.getElementById('btn-easy');
const btnHard = document.getElementById('btn-hard');
const btnRestart = document.getElementById('btn-restart');
const btnMenu = document.getElementById('btn-menu');
const btnPlayAgain = document.getElementById('btn-play-again');

let boardState = ['', '', '', '', '', '', '', '', ''];
let currentPlayer = 'X';
let gameActive = false;
let gameMode = 'pvp'; // 'pvp' or 'pvc'
let difficulty = 'hard'; // 'easy' or 'hard'
let scores = { X: 0, O: 0 };

const winningConditions = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Linhas
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Colunas
    [0, 4, 8], [2, 4, 6]             // Diagonais
];

// Event Listeners
btnPvP.addEventListener('click', () => startGame('pvp'));

btnPvC.addEventListener('click', () => {
    gameMode = 'pvc';
    diffSelector.classList.remove('hidden');
    diffSelector.classList.add('active');
});

btnEasy.addEventListener('click', () => {
    difficulty = 'easy';
    startGame('pvc');
});

btnHard.addEventListener('click', () => {
    difficulty = 'hard';
    startGame('pvc');
});

btnRestart.addEventListener('click', () => {
    btnRestart.textContent = "Reiniciar Jogo";
    resetBoard();
});

btnPlayAgain.addEventListener('click', resetBoard);
btnMenu.addEventListener('click', returnToMenu);

cells.forEach(cell => cell.addEventListener('click', handleCellClick));

function startGame(mode) {
    gameMode = mode;
    scores = { X: 0, O: 0 };
    updateScores();
    
    // Animação de transição do menu
    menuElement.classList.remove('active');
    setTimeout(() => {
        menuElement.classList.add('hidden');
        gameElement.classList.remove('hidden');
        
        // Defer para permitir que o navegador renderize a remoção da class hidden antes
        setTimeout(() => {
            gameElement.classList.add('active');
            btnRestart.textContent = "Reiniciar Jogo";
        }, 50);
    }, 400);

    // Ajusta visualização da dificuldade selecionada
    if(mode === 'pvc'){
        btnEasy.classList.toggle('active-diff', difficulty === 'easy');
        btnHard.classList.toggle('active-diff', difficulty === 'hard');
    }
    
    resetBoard();
}

function returnToMenu() {
    gameElement.classList.remove('active');
    
    setTimeout(() => {
        gameElement.classList.add('hidden');
        menuElement.classList.remove('hidden');
        
        setTimeout(() => {
            menuElement.classList.add('active');
        }, 50);
        
        resultModal.classList.remove('active');
        diffSelector.classList.remove('active');
        diffSelector.classList.add('hidden');
    }, 400);
}

function handleCellClick(e) {
    const clickedCell = e.target;
    const cellIndex = parseInt(clickedCell.getAttribute('data-index'));

    if (boardState[cellIndex] !== '' || !gameActive) return;
    
    // Previne clique do humano na vez da IA
    if (gameMode === 'pvc' && currentPlayer === 'O') return;

    makeMove(cellIndex, currentPlayer);
    checkResult();

    if (gameActive && gameMode === 'pvc' && currentPlayer === 'O') {
        // Turno do PC
        setTimeout(pcPlay, 500); // 500ms delay para ficar mais realista
    }
}

function makeMove(index, player) {
    boardState[index] = player;
    cells[index].textContent = player;
    cells[index].classList.add(player.toLowerCase());
    
    // Pequena animação no clique
    cells[index].style.transform = "scale(0.9)";
    setTimeout(() => cells[index].style.transform = "scale(1)", 100);

    currentPlayer = player === 'X' ? 'O' : 'X';
    updateTurnIndicator();
}

function checkResult() {
    let roundWon = false;
    let winningLine = [];

    for (let i = 0; i < winningConditions.length; i++) {
        const [a, b, c] = winningConditions[i];
        if (boardState[a] && boardState[a] === boardState[b] && boardState[a] === boardState[c]) {
            roundWon = true;
            winningLine = [a, b, c];
            break;
        }
    }

    if (roundWon) {
        const winner = currentPlayer === 'X' ? 'O' : 'X';
        handleWin(winner, winningLine);
        return;
    }

    if (!boardState.includes('')) {
        handleDraw();
        return;
    }
}

function handleWin(winner, line) {
    gameActive = false;
    scores[winner]++;
    updateScores();
    
    // Destaca as células vencedoras
    line.forEach(index => {
        cells[index].style.transform = 'scale(1.1)';
        cells[index].style.zIndex = '2';
        cells[index].style.boxShadow = `0 0 25px var(--accent-glow-${winner.toLowerCase()})`;
    });

    setTimeout(() => showModal(winner), 800);
}

function handleDraw() {
    gameActive = false;
    setTimeout(() => showModal('Draw'), 800);
}

function showModal(winner) {
    resultModal.classList.add('active');
    resultMessage.className = '';
    
    if (winner === 'Draw') {
        resultMessage.textContent = 'Empate!';
        resultMessage.classList.add('draw');
    } else {
        resultMessage.textContent = `Vitória de ${winner}!`;
        resultMessage.classList.add(`win-${winner.toLowerCase()}`);
    }
}

function resetBoard() {
    boardState = ['', '', '', '', '', '', '', '', ''];
    currentPlayer = 'X';
    gameActive = true;
    updateTurnIndicator();
    
    cells.forEach(cell => {
        cell.textContent = '';
        cell.className = 'cell';
        cell.style.transform = 'scale(1)';
        cell.style.zIndex = '1';
        cell.style.boxShadow = 'none';
    });
    
    resultModal.classList.remove('active');

    // Se no futuro for preciso o PC começar, a lógica seria adicionada aqui.
}

function updateTurnIndicator() {
    currentPlayerDisplay.textContent = currentPlayer;
    currentPlayerDisplay.className = currentPlayer === 'X' ? 'x-turn' : 'o-turn';
}

function updateScores() {
    scoreXDisplay.textContent = `X: ${scores.X}`;
    scoreODisplay.textContent = `O: ${scores.O}`;
}

// ==== INTELIGÊNCIA ARTIFICIAL DO PC ====

function pcPlay() {
    if (!gameActive) return;

    let moveIndex;
    if (difficulty === 'easy') {
        // Fácil: Escolhe um slot aleatório disponível
        const availableSpots = boardState.map((val, idx) => val === '' ? idx : null).filter(val => val !== null);
        if (availableSpots.length > 0) {
            moveIndex = availableSpots[Math.floor(Math.random() * availableSpots.length)];
        }
    } else {
        // Difícil: Algoritmo Minimax (Imbatível)
        moveIndex = bestMove();
    }

    if (moveIndex !== undefined && moveIndex !== null) {
        makeMove(moveIndex, 'O');
        checkResult();
    }
}

// Retorna o melhor movimento para o Computador 'O' usando Minimax
function bestMove() {
    let bestScore = -Infinity;
    let move;
    
    // Adicionando um pouco de randomização na primeira jogada se o bot jogar preenchendo as pontas
    // (Apenas estético, o algoritmo continua infalível)
    let emptySpots = boardState.filter(s => s === '').length;
    if(emptySpots === 9) {
        // Se a IA for a primeira (caso queiramos mudar quem inicia depois)
        return Math.floor(Math.random() * 9); 
    }

    for (let i = 0; i < 9; i++) {
        if (boardState[i] === '') {
            boardState[i] = 'O';
            let score = minimax(boardState, 0, false);
            boardState[i] = '';
            if (score > bestScore) {
                bestScore = score;
                move = i;
            }
        }
    }
    return move;
}

const aiScores = {
    'O': 10,
    'X': -10,
    'tie': 0
};

function checkWinnerForMinimax() {
    for (let i = 0; i < winningConditions.length; i++) {
        const [a, b, c] = winningConditions[i];
        if (boardState[a] && boardState[a] === boardState[b] && boardState[a] === boardState[c]) {
            return boardState[a];
        }
    }
    if (!boardState.includes('')) return 'tie';
    return null; // O jogo continua
}

function minimax(board, depth, isMaximizing) {
    let result = checkWinnerForMinimax();
    if (result !== null) {
        // Subtrai-se depth em vitórias para preferir a vitória mais rápida
        // Adiciona-se depth em derrotas para retardar a perda máxima possível
        if (result === 'O') return aiScores[result] - depth;
        if (result === 'X') return aiScores[result] + depth;
        return aiScores[result];
    }

    if (isMaximizing) {
        let bestScore = -Infinity;
        for (let i = 0; i < 9; i++) {
            if (board[i] === '') {
                board[i] = 'O'; // Simulando a IA ('O') jogando
                let score = minimax(board, depth + 1, false);
                board[i] = '';
                bestScore = Math.max(score, bestScore);
            }
        }
        return bestScore;
    } else {
        let bestScore = Infinity;
        for (let i = 0; i < 9; i++) {
            if (board[i] === '') {
                board[i] = 'X'; // Simulando o humano ('X') jogando
                let score = minimax(board, depth + 1, true);
                board[i] = '';
                bestScore = Math.min(score, bestScore);
            }
        }
        return bestScore;
    }
}

// Inicialização
updateTurnIndicator();
