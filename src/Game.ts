/** 消除类游戏核心逻辑：8x8 网格，相邻交换，三连消除，下落补充 */

const ROWS = 8
const COLS = 8
const GEM_TYPES = 5 // 5 种颜色

export type Grid = number[][]

export class Match3Game {
  grid: Grid
  score: number
  private onScoreChange?: (score: number) => void

  constructor() {
    this.grid = this.createGrid()
    this.score = 0
    this.ensureNoInitialMatch()
  }

  onScore(cb: (score: number) => void) {
    this.onScoreChange = cb
  }

  private addScore(points: number) {
    this.score += points
    this.onScoreChange?.(this.score)
  }

  private createGrid(): Grid {
    const grid: Grid = []
    for (let r = 0; r < ROWS; r++) {
      grid[r] = []
      for (let c = 0; c < COLS; c++) {
        grid[r][c] = this.randomType()
      }
    }
    return grid
  }

  private randomType(): number {
    return Math.floor(Math.random() * GEM_TYPES)
  }

  /** 确保开局无三连（简单处理：有匹配就随机换一个） */
  private ensureNoInitialMatch() {
    let changed = true
    while (changed) {
      changed = false
      const matches = this.findMatches()
      for (const { row, col } of matches) {
        this.grid[row][col] = this.randomType()
        changed = true
      }
    }
  }

  /** 是否相邻（上下左右） */
  isAdjacent(r1: number, c1: number, r2: number, c2: number): boolean {
    const dr = Math.abs(r1 - r2)
    const dc = Math.abs(c1 - c2)
    return (dr === 1 && dc === 0) || (dr === 0 && dc === 1)
  }

  /** 交换两个格子；若交换后无消除则撤销并返回 false */
  swap(r1: number, c1: number, r2: number, c2: number): boolean {
    const g = this.grid
    const t = g[r1][c1]
    g[r1][c1] = g[r2][c2]
    g[r2][c2] = t

    const hasMatch = this.findMatches().length > 0
    if (!hasMatch) {
      g[r1][c1] = g[r2][c2]
      g[r2][c2] = t
      return false
    }
    this.resolve()
    return true
  }

  /** 查找所有三连及以上的匹配格（返回去重后的坐标） */
  findMatches(): { row: number; col: number }[] {
    const set = new Set<string>()
    const g = this.grid

    // 横向
    for (let r = 0; r < ROWS; r++) {
      let c = 0
      while (c < COLS) {
        const type = g[r][c]
        let len = 1
        while (c + len < COLS && g[r][c + len] === type) len++
        if (len >= 3) {
          for (let i = 0; i < len; i++) set.add(`${r},${c + i}`)
        }
        c += len
      }
    }
    // 纵向
    for (let c = 0; c < COLS; c++) {
      let r = 0
      while (r < ROWS) {
        const type = g[r][c]
        let len = 1
        while (r + len < ROWS && g[r + len][c] === type) len++
        if (len >= 3) {
          for (let i = 0; i < len; i++) set.add(`${r + i},${c}`)
        }
        r += len
      }
    }

    return Array.from(set).map((s) => {
      const [row, col] = s.split(',').map(Number)
      return { row, col }
    })
  }

  /** 消除并下落、补充，直到没有新的匹配；计分 */
  private resolve() {
    const g = this.grid
    let totalRemoved = 0

    const step = (): boolean => {
      const matches = this.findMatches()
      if (matches.length === 0) return false

      totalRemoved += matches.length
      for (const { row, col } of matches) {
        g[row][col] = -1 // 空位
      }
      this.gravity()
      this.fillNew()
      return true
    }

    while (step()) {}
    this.addScore(totalRemoved * 10)
  }

  /** 重力：-1 上浮（等价于有内容的往下掉） */
  private gravity() {
    const g = this.grid
    for (let c = 0; c < COLS; c++) {
      let write = ROWS - 1
      for (let r = ROWS - 1; r >= 0; r--) {
        if (g[r][c] !== -1) {
          if (r !== write) {
            g[write][c] = g[r][c]
            g[r][c] = -1
          }
          write--
        }
      }
    }
  }

  /** 顶部空位用新方块填满 */
  private fillNew() {
    const g = this.grid
    for (let c = 0; c < COLS; c++) {
      for (let r = 0; r < ROWS; r++) {
        if (g[r][c] === -1) g[r][c] = this.randomType()
      }
    }
  }

  getRows(): number {
    return ROWS
  }

  getCols(): number {
    return COLS
  }

  getGemTypes(): number {
    return GEM_TYPES
  }

  /** 重新开始一局 */
  reset() {
    this.grid = this.createGrid()
    this.score = 0
    this.ensureNoInitialMatch()
    this.onScoreChange?.(this.score)
  }
}
