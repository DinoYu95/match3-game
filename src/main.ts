import './style.css'
import { Match3Game } from './Game.ts'

const app = document.querySelector<HTMLDivElement>('#app')!
const game = new Match3Game()

let selected: { row: number; col: number } | null = null

function render() {
  const rows = game.getRows()
  const cols = game.getCols()
  const grid = game.grid

  app.innerHTML = `
    <div class="game-wrap">
      <h1>消除方块</h1>
      <p class="score">得分：<span id="score">${game.score}</span></p>
      <p class="hint">点击两个相邻方块交换，三个及以上同色连成一线即可消除</p>
      <div class="board" id="board"></div>
      <button type="button" class="btn-new" id="newGame">新游戏</button>
    </div>
  `

  const board = document.getElementById('board')!
  board.style.gridTemplateColumns = `repeat(${cols}, 1fr)`
  board.style.gridTemplateRows = `repeat(${rows}, 1fr)`

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cell = document.createElement('div')
      cell.className = 'cell'
      cell.dataset.row = String(r)
      cell.dataset.col = String(c)
      const type = grid[r][c]
      if (type >= 0) {
        cell.classList.add(`gem-${type}`)
      }
      if (selected && selected.row === r && selected.col === c) {
        cell.classList.add('selected')
      }
      cell.addEventListener('click', () => onCellClick(r, c))
      board.appendChild(cell)
    }
  }

  document.getElementById('newGame')!.addEventListener('click', () => {
    newGame()
  })
}

function onCellClick(row: number, col: number) {
  if (selected === null) {
    selected = { row, col }
    render()
    return
  }
  if (selected.row === row && selected.col === col) {
    selected = null
    render()
    return
  }
  if (!game.isAdjacent(selected.row, selected.col, row, col)) {
    selected = { row, col }
    render()
    return
  }
  game.swap(selected.row, selected.col, row, col)
  selected = null
  render()
}

function updateScore(score: number) {
  const el = document.getElementById('score')
  if (el) el.textContent = String(score)
}

function newGame() {
  game.reset()
  selected = null
  render()
}

game.onScore(updateScore)
render()
