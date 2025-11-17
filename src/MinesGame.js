/**
 * Mines Game Core Logic
 * Grid: 5x5 (25 tiles)
 * Default Mines: 3
 */

export class MinesGame {
  constructor(gridSize = 5, mineCount = 3) {
    this.gridSize = gridSize;
    this.totalTiles = gridSize * gridSize;
    this.mineCount = mineCount;
    this.grid = [];
    this.revealedTiles = [];
    this.gameOver = false;
    this.gameWon = false;
    this.multiplier = 1.0;
    this.initializeGrid();
  }

  initializeGrid() {
    // Create empty grid
    this.grid = Array(this.totalTiles).fill(false);

    // Place mines randomly
    const minePositions = new Set();
    while (minePositions.size < this.mineCount) {
      const position = Math.floor(Math.random() * this.totalTiles);
      minePositions.add(position);
    }

    minePositions.forEach(pos => {
      this.grid[pos] = true; // true = mine
    });

    this.revealedTiles = Array(this.totalTiles).fill(false);
    this.gameOver = false;
    this.gameWon = false;
    this.multiplier = 1.0;
  }

  revealTile(position) {
    if (this.gameOver || this.gameWon) {
      return { success: false, message: 'Game already ended' };
    }

    if (position < 0 || position >= this.totalTiles) {
      return { success: false, message: 'Invalid position' };
    }

    if (this.revealedTiles[position]) {
      return { success: false, message: 'Tile already revealed' };
    }

    this.revealedTiles[position] = true;

    // Check if it's a mine
    if (this.grid[position]) {
      this.gameOver = true;
      return {
        success: false,
        isMine: true,
        message: 'BOOM! You hit a mine!',
        multiplier: 0,
        position
      };
    }

    // Calculate new multiplier
    const revealedCount = this.revealedTiles.filter(r => r).length;
    const safeTiles = this.totalTiles - this.mineCount;

    // Progressive multiplier calculation
    this.multiplier = this.calculateMultiplier(revealedCount);

    // Check if won (all safe tiles revealed)
    if (revealedCount === safeTiles) {
      this.gameWon = true;
      return {
        success: true,
        isMine: false,
        message: 'Congratulations! You won!',
        multiplier: this.multiplier,
        gameWon: true,
        position
      };
    }

    return {
      success: true,
      isMine: false,
      message: 'Safe tile!',
      multiplier: this.multiplier,
      revealedCount,
      position
    };
  }

  calculateMultiplier(revealedCount) {
    // Progressive multiplier based on revealed safe tiles
    const safeTiles = this.totalTiles - this.mineCount;
    const baseMultiplier = 1.0;
    const growthRate = 0.25; // 25% increase per tile

    return baseMultiplier + (revealedCount * growthRate);
  }

  cashOut() {
    if (this.gameOver) {
      return { success: false, message: 'Game over, cannot cash out', multiplier: 0 };
    }

    if (this.revealedTiles.filter(r => r).length === 0) {
      return { success: false, message: 'No tiles revealed yet', multiplier: 0 };
    }

    return {
      success: true,
      message: 'Cashed out successfully!',
      multiplier: this.multiplier
    };
  }

  getGameState() {
    return {
      gridSize: this.gridSize,
      totalTiles: this.totalTiles,
      mineCount: this.mineCount,
      revealedTiles: this.revealedTiles,
      gameOver: this.gameOver,
      gameWon: this.gameWon,
      multiplier: this.multiplier,
      revealedCount: this.revealedTiles.filter(r => r).length
    };
  }

  getSafeTilePositions() {
    // For predictor bot - returns positions of safe tiles
    return this.grid
      .map((isMine, index) => !isMine ? index : null)
      .filter(pos => pos !== null);
  }

  getMinePositions() {
    // Admin/debug function
    return this.grid
      .map((isMine, index) => isMine ? index : null)
      .filter(pos => pos !== null);
  }

  reset() {
    this.initializeGrid();
  }

  displayGrid(showMines = false) {
    const rows = [];
    for (let i = 0; i < this.gridSize; i++) {
      const row = [];
      for (let j = 0; j < this.gridSize; j++) {
        const index = i * this.gridSize + j;
        if (this.revealedTiles[index]) {
          row.push(this.grid[index] ? '💣' : '💎');
        } else if (showMines && this.grid[index]) {
          row.push('💣');
        } else {
          row.push('⬜');
        }
      }
      rows.push(row.join(' '));
    }
    return rows.join('\n');
  }
}
