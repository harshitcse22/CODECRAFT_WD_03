/**
 * Professional Tic-Tac-Toe Game
 * Features: PvP mode, AI opponent, score tracking, responsive design
 */

class TicTacToeGame {
    constructor() {
        this.board = Array(9).fill('');
        this.currentPlayer = 'X';
        this.gameActive = true;
        this.gameMode = 'pvp'; // 'pvp' or 'ai'
        this.scores = {
            X: 0,
            O: 0,
            draws: 0
        };
        
        this.winningConditions = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
            [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
            [0, 4, 8], [2, 4, 6]             // Diagonals
        ];
        
        this.initializeGame();
    }
    
    initializeGame() {
        this.bindEvents();
        this.updateDisplay();
        this.loadScores();
    }
    
    bindEvents() {
        // Cell click events
        document.querySelectorAll('.cell').forEach(cell => {
            cell.addEventListener('click', (e) => this.handleCellClick(e));
        });
        
        // Mode selector events
        document.getElementById('pvp-mode').addEventListener('click', () => this.setGameMode('pvp'));
        document.getElementById('ai-mode').addEventListener('click', () => this.setGameMode('ai'));
        
        // Reset button event
        document.getElementById('reset-btn').addEventListener('click', () => this.resetGame());
    }
    
    handleCellClick(event) {
        const cellIndex = parseInt(event.target.getAttribute('data-index'));
        
        if (this.board[cellIndex] !== '' || !this.gameActive) {
            return;
        }
        
        this.makeMove(cellIndex, this.currentPlayer);
        
        if (this.checkWinner()) {
            this.endGame(this.currentPlayer);
            return;
        }
        
        if (this.checkDraw()) {
            this.endGame('draw');
            return;
        }
        
        this.switchPlayer();
        
        // AI move if in AI mode and it's O's turn
        if (this.gameMode === 'ai' && this.currentPlayer === 'O' && this.gameActive) {
            setTimeout(() => this.makeAIMove(), 500);
        }
    }
    
    makeMove(index, player) {
        this.board[index] = player;
        const cell = document.querySelector(`[data-index="${index}"]`);
        cell.textContent = player;
        cell.classList.add(player.toLowerCase());
        cell.classList.add('disabled');
    }
    
    switchPlayer() {
        this.currentPlayer = this.currentPlayer === 'X' ? 'O' : 'X';
        this.updateDisplay();
    }
    
    checkWinner() {
        return this.winningConditions.some(condition => {
            const [a, b, c] = condition;
            if (this.board[a] && this.board[a] === this.board[b] && this.board[a] === this.board[c]) {
                this.highlightWinningCells(condition);
                return true;
            }
            return false;
        });
    }
    
    checkDraw() {
        return this.board.every(cell => cell !== '');
    }
    
    highlightWinningCells(winningCondition) {
        winningCondition.forEach(index => {
            document.querySelector(`[data-index="${index}"]`).classList.add('winning');
        });
    }
    
    endGame(winner) {
        this.gameActive = false;
        const messageElement = document.getElementById('game-message');
        
        if (winner === 'draw') {
            messageElement.textContent = "It's a Draw!";
            messageElement.className = 'game-message draw';
            this.scores.draws++;
        } else {
            const winnerName = this.gameMode === 'ai' && winner === 'O' ? 'AI' : `Player ${winner}`;
            messageElement.textContent = `${winnerName} Wins!`;
            messageElement.className = 'game-message winner';
            this.scores[winner]++;
        }
        
        this.updateScoreboard();
        this.saveScores();
        
        // Disable all cells
        document.querySelectorAll('.cell').forEach(cell => {
            cell.classList.add('disabled');
        });
    }
    
    makeAIMove() {
        if (!this.gameActive) return;
        
        const bestMove = this.getBestMove();
        this.makeMove(bestMove, 'O');
        
        if (this.checkWinner()) {
            this.endGame('O');
            return;
        }
        
        if (this.checkDraw()) {
            this.endGame('draw');
            return;
        }
        
        this.switchPlayer();
    }
    
    getBestMove() {
        // Try to win first
        for (let i = 0; i < 9; i++) {
            if (this.board[i] === '') {
                this.board[i] = 'O';
                if (this.checkWinForPlayer('O')) {
                    this.board[i] = '';
                    return i;
                }
                this.board[i] = '';
            }
        }
        
        // Block player from winning
        for (let i = 0; i < 9; i++) {
            if (this.board[i] === '') {
                this.board[i] = 'X';
                if (this.checkWinForPlayer('X')) {
                    this.board[i] = '';
                    return i;
                }
                this.board[i] = '';
            }
        }
        
        // Take center if available
        if (this.board[4] === '') {
            return 4;
        }
        
        // Take corners
        const corners = [0, 2, 6, 8];
        const availableCorners = corners.filter(corner => this.board[corner] === '');
        if (availableCorners.length > 0) {
            return availableCorners[Math.floor(Math.random() * availableCorners.length)];
        }
        
        // Take any available spot
        const availableMoves = this.board.map((cell, index) => cell === '' ? index : null).filter(val => val !== null);
        return availableMoves[Math.floor(Math.random() * availableMoves.length)];
    }
    
    checkWinForPlayer(player) {
        return this.winningConditions.some(condition => {
            const [a, b, c] = condition;
            return this.board[a] === player && this.board[b] === player && this.board[c] === player;
        });
    }
    
    setGameMode(mode) {
        this.gameMode = mode;
        
        // Update UI
        document.querySelectorAll('.mode-btn').forEach(btn => btn.classList.remove('active'));
        document.getElementById(`${mode}-mode`).classList.add('active');
        
        this.resetGame();
    }
    
    resetGame() {
        this.board = Array(9).fill('');
        this.currentPlayer = 'X';
        this.gameActive = true;
        
        // Clear board UI
        document.querySelectorAll('.cell').forEach(cell => {
            cell.textContent = '';
            cell.className = 'cell';
        });
        
        // Clear game message
        document.getElementById('game-message').textContent = '';
        document.getElementById('game-message').className = 'game-message';
        
        this.updateDisplay();
    }
    
    updateDisplay() {
        const currentPlayerText = document.getElementById('current-player-text');
        if (this.gameActive) {
            if (this.gameMode === 'ai' && this.currentPlayer === 'O') {
                currentPlayerText.textContent = "AI's Turn";
            } else {
                currentPlayerText.textContent = `Player ${this.currentPlayer}'s Turn`;
            }
        }
    }
    
    updateScoreboard() {
        document.getElementById('x-score').textContent = this.scores.X;
        document.getElementById('o-score').textContent = this.scores.O;
        document.getElementById('draw-score').textContent = this.scores.draws;
    }
    
    saveScores() {
        try {
            // In a real environment, you would use localStorage here
            // localStorage.setItem('ticTacToeScores', JSON.stringify(this.scores));
        } catch (error) {
            console.log('Score saving not available in this environment');
        }
    }
    
    loadScores() {
        try {
            // In a real environment, you would use localStorage here
            // const savedScores = localStorage.getItem('ticTacToeScores');
            // if (savedScores) {
            //     this.scores = JSON.parse(savedScores);
            //     this.updateScoreboard();
            // }
        } catch (error) {
            console.log('Score loading not available in this environment');
        }
    }
}

// Initialize the game when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new TicTacToeGame();
});