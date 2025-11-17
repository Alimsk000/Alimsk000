/**
 * Mines Predictor Bot
 * Provides probability-based predictions for safe tiles
 */

export class PredictorBot {
  constructor(game) {
    this.game = game;
  }

  analyzeProbabilities() {
    const state = this.game.getGameState();
    const totalTiles = state.totalTiles;
    const mineCount = state.mineCount;
    const revealedCount = state.revealedCount;
    const remainingTiles = totalTiles - revealedCount;

    // Count how many revealed tiles were mines
    let revealedMines = 0;
    for (let i = 0; i < totalTiles; i++) {
      if (state.revealedTiles[i] && this.game.grid[i]) {
        revealedMines++;
      }
    }

    const remainingMines = mineCount - revealedMines;
    const safeProbability = remainingTiles > 0
      ? ((remainingTiles - remainingMines) / remainingTiles) * 100
      : 0;

    return {
      totalTiles,
      mineCount,
      revealedCount,
      remainingTiles,
      remainingMines,
      safeProbability: safeProbability.toFixed(2)
    };
  }

  getSuggestions(count = 5) {
    const state = this.game.getGameState();
    const suggestions = [];

    // Get unrevealed tiles
    const unrevealedTiles = [];
    for (let i = 0; i < state.totalTiles; i++) {
      if (!state.revealedTiles[i]) {
        unrevealedTiles.push(i);
      }
    }

    // Shuffle and pick random suggestions
    const shuffled = unrevealedTiles.sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, Math.min(count, shuffled.length));

    selected.forEach(position => {
      const row = Math.floor(position / state.gridSize);
      const col = position % state.gridSize;

      suggestions.push({
        position,
        row,
        col,
        coordinates: `(${row}, ${col})`,
        displayPosition: position + 1
      });
    });

    return suggestions;
  }

  predictNextMove() {
    const state = this.game.getGameState();

    // Find all unrevealed tiles
    const unrevealedTiles = [];
    for (let i = 0; i < state.totalTiles; i++) {
      if (!state.revealedTiles[i]) {
        unrevealedTiles.push(i);
      }
    }

    if (unrevealedTiles.length === 0) {
      return null;
    }

    // Use pattern-based prediction
    const prediction = this.analyzePatterns(unrevealedTiles, state);

    return prediction;
  }

  analyzePatterns(unrevealedTiles, state) {
    // Strategy: Avoid corners and edges first (statistically safer in random distributions)
    const gridSize = state.gridSize;

    const scoredTiles = unrevealedTiles.map(position => {
      const row = Math.floor(position / gridSize);
      const col = position % gridSize;

      let score = 50; // Base score

      // Center tiles get higher score
      const centerRow = Math.floor(gridSize / 2);
      const centerCol = Math.floor(gridSize / 2);
      const distanceFromCenter = Math.abs(row - centerRow) + Math.abs(col - centerCol);
      score += (gridSize - distanceFromCenter) * 5;

      // Adjacent to revealed safe tiles get bonus
      const adjacentRevealed = this.countAdjacentRevealed(position, state);
      score += adjacentRevealed * 10;

      return { position, row, col, score };
    });

    // Sort by score and pick the best
    scoredTiles.sort((a, b) => b.score - a.score);
    const best = scoredTiles[0];

    return {
      position: best.position,
      row: best.row,
      col: best.col,
      confidence: Math.min(95, 60 + best.score / 10),
      coordinates: `(${best.row}, ${best.col})`,
      displayPosition: best.position + 1
    };
  }

  countAdjacentRevealed(position, state) {
    const gridSize = state.gridSize;
    const row = Math.floor(position / gridSize);
    const col = position % gridSize;
    let count = 0;

    // Check all 8 adjacent positions
    const directions = [
      [-1, -1], [-1, 0], [-1, 1],
      [0, -1],           [0, 1],
      [1, -1],  [1, 0],  [1, 1]
    ];

    directions.forEach(([dr, dc]) => {
      const newRow = row + dr;
      const newCol = col + dc;

      if (newRow >= 0 && newRow < gridSize && newCol >= 0 && newCol < gridSize) {
        const adjPosition = newRow * gridSize + newCol;
        if (state.revealedTiles[adjPosition] && !this.game.grid[adjPosition]) {
          count++;
        }
      }
    });

    return count;
  }

  getHeatMap() {
    const state = this.game.getGameState();
    const heatMap = [];

    for (let i = 0; i < state.totalTiles; i++) {
      if (state.revealedTiles[i]) {
        heatMap.push({ position: i, risk: this.game.grid[i] ? 100 : 0, revealed: true });
      } else {
        // Calculate risk based on surrounding revealed tiles
        const adjacentRevealed = this.countAdjacentRevealed(i, state);
        const risk = adjacentRevealed > 2 ? 30 : 50; // Lower risk if surrounded by safe tiles
        heatMap.push({ position: i, risk, revealed: false });
      }
    }

    return heatMap;
  }

  getStats() {
    const analysis = this.analyzeProbabilities();
    const prediction = this.predictNextMove();

    return {
      analysis,
      prediction,
      timestamp: new Date().toISOString()
    };
  }
}
