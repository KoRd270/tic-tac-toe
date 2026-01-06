const cells = document.querySelectorAll('.cell'); 
const currentPlayerDisplay = document.getElementById('current-player');
const blockWinner = document.getElementById('blockWinner');
const winnerDisplay = document.getElementById('winner');
const buttonRestart = document.getElementById('buttonRestart');
const scoreXDisplay = document.getElementById('score-x')
const scoreODisplay = document.getElementById('score-o')

let currentPlayer = 'X';
let gameActive = true;
let board = ['', '', '', '', '', '', '', '', ''];
let scoreX = 0;
let scoreO = 0;


cells.forEach(cell => {
    cell.addEventListener('click', handleCellClick);
})


function canWin(board, player) {
    for (let [a,b,c] of winPatterns){
        if(
            board[a] === player && board[b] === player && board[c] ===''
        ) return c
        if(
            board[a] === player && board[c] === player && board[b] ===''
        ) return b
        if(
            board[b] === player && board [c] === player && board[a] === ''
        ) return a
    } 
    return null;
}

function botMove(){
    if(!gameActive) return

    //Проверка выиграет ли бот
    let move = canWin(board, 'O');
    if(move !== null){
        makeMove(move, 'O');
        return;
    }

    //Проверка выиграет ли игрок
    move = canWin(board, 'X')
    if(move !== null){
        makeMove(move, 'O');
        return;
    }

    //Берем центр, если он свободен
    if(board[4] === ''){
        makeMove(4, 'O');
        return;
    }

    //Берем угол
    const corners = [0,2,6,8]
    for(let i of corners){
        if(board[i] === ''){
            makeMove(i, 'O');
            return;
        }
    }

    //Любая свободная клетка
    for(let i = 0; i < 9; i++){
        if(board[i] === ''){
            makeMove(i, 'O');
            return;
        }
    }
}

function makeMove(index, player){
    board[index] = player;
    cells[index].textContent = player;
    cells[index].classList.add(player.toLowerCase());

    const result = checkWinner();
    if(result){
        endGame(result.winner, result.line)
    }else if(checkDraw()){
        endGame('draw');
    }else{
        currentPlayer = player === 'X' ? 'O' : 'X'
        currentPlayerDisplay.textContent = currentPlayer
        currentPlayerDisplay.className = currentPlayer.toLowerCase()

        const mode = document.querySelector('input[name=mode]:checked')?.value || 'pvp'
        if(mode === 'pve' && currentPlayer === 'O' && gameActive){
            setTimeout(botMove, 400)
        }
    }
}

function handleCellClick(event) {

    const mode = document.querySelector('input[name="mode"]:checked').value

    const cell = event.target;
    const index = parseInt(cell.getAttribute('data-cell-index'));

    if (board[index] !== '' || !gameActive) {  
        return;
    }

    makeMove(index, currentPlayer)

    /*
    board[index] = currentPlayer;
    cell.textContent = currentPlayer;
    cell.classList.add(currentPlayer.toLowerCase());

    const result = checkWinner()
    if (result) {
        endGame(result.winner, result.line);
    } else if (checkDraw()){
        endGame('draw')
    }else {
        currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
        currentPlayerDisplay.textContent = currentPlayer;
        currentPlayerDisplay.className = currentPlayer.toLowerCase()
    }
        */
}

const winPatterns = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
]

function checkWinner() {
    for (let pattern of winPatterns) {
        const [a, b, c] = pattern;
        if (
            board[a] !== '' &&
            board[a] === board[b] &&
            board[a] === board[c]
        ) {
            return {
            winner: board[a],
            line: [a,b,c]
            };
        }
    } 
    return null;
}

function checkDraw() {
    return !board.includes('');
}

function endGame(result, winningLine = null) {
    gameActive = false;

    if (result === 'draw') {
        winnerDisplay.textContent = 'Ничья';
        winnerDisplay.className = 'draw';
    } else {
        winnerDisplay.textContent = result;
        winnerDisplay.className = `winner-${result.toLowerCase()}`;

        if(result === 'X'){
            scoreX++;
            scoreXDisplay.textContent = scoreX;
        } else{
            scoreO++;
            scoreODisplay.textContent = scoreO;
        }

        if(winningLine){
            winningLine.forEach(index => {
                cells[index].classList.add('winning-cell')
            })
        }
    }

    blockWinner.style.display = 'block'
}


buttonRestart.addEventListener('click', resetGame);

function resetGame() {
    currentPlayer = 'X';
    board = ['','','','','','','','',''];
    gameActive = true;

    cells.forEach(cell => {
        cell.textContent = '';
        cell.classList.remove('x','o', 'winning-cell');
    })

    currentPlayerDisplay.textContent = 'X';
    currentPlayerDisplay.className = 'x';
    blockWinner.style.display = 'none';
}

const startScreen = document.getElementById('start-screen')

document.querySelectorAll('.mode-card').forEach(card => {
    card.addEventListener('click', () => {
        const mode = card.dataset.mode;

        document.querySelectorAll('input[name="mode"]').forEach(radio => {
            if(radio.value === mode) radio.checked = true;
        })

        startScreen.classList.add('hidden');

        setTimeout(() => {
            document.getElementById('board').focus()
        }, 400) 
        
    })
})
