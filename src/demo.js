#!/usr/bin/env node

/**
 * Quick Demo Script
 * Demonstrates the Mines game and Predictor Bot functionality
 */

import { MinesGame } from './MinesGame.js';
import { DemoAccount } from './DemoAccount.js';
import { PredictorBot } from './PredictorBot.js';

console.log('\n' + '='.repeat(60));
console.log('         MINES PREDICTOR BOT & CASINO - DEMO');
console.log('='.repeat(60) + '\n');

// Setup demo account
console.log('Setting up Demo Account...\n');
const accountManager = new DemoAccount();
const loginResult = accountManager.authenticateById('00');

if (loginResult.success) {
  console.log('Logged in as:', loginResult.account.username);
  console.log('Balance:', `$${loginResult.account.balance}`);
  console.log('Preferred Setup: 3 Mines on 5x5 Grid (25 tiles)\n');
}

// Place bet
console.log('Placing bet: $100');
const betResult = accountManager.placeBet(100);
console.log(betResult.message);
console.log('Remaining Balance:', `$${betResult.newBalance}\n`);

// Initialize game
console.log('Initializing Mines Game (3 Mines, 5x5 Grid)...\n');
const game = new MinesGame(5, 3);
const bot = new PredictorBot(game);

console.log('Initial Grid:');
console.log(game.displayGrid(false));
console.log('\n');

// Bot analysis
console.log('Predictor Bot Analysis:');
const analysis = bot.analyzeProbabilities();
console.log(`Total Tiles: ${analysis.totalTiles}`);
console.log(`Mines: ${analysis.mineCount}`);
console.log(`Safe Probability: ${analysis.safeProbability}%\n`);

// Get bot predictions
console.log('Bot Predictions:');
const prediction = bot.predictNextMove();
if (prediction) {
  console.log(`Best Move: Tile ${prediction.displayPosition} at ${prediction.coordinates}`);
  console.log(`Confidence: ${prediction.confidence.toFixed(1)}%\n`);
}

const suggestions = bot.getSuggestions(5);
console.log('Alternative Suggestions:');
suggestions.forEach((s, i) => {
  console.log(`${i + 1}. Tile ${s.displayPosition} at ${s.coordinates}`);
});

// Simulate some moves
console.log('\n' + '='.repeat(60));
console.log('Simulating Game Play...');
console.log('='.repeat(60) + '\n');

let moveCount = 0;
while (!game.gameOver && !game.gameWon && moveCount < 5) {
  const nextMove = bot.predictNextMove();
  if (!nextMove) break;

  console.log(`Move ${moveCount + 1}: Revealing tile ${nextMove.displayPosition}...`);
  const result = game.revealTile(nextMove.position);

  if (result.success) {
    console.log(`Result: SAFE! Multiplier: ${result.multiplier.toFixed(2)}x`);
    console.log(`Potential Win: $${(100 * result.multiplier).toFixed(2)}\n`);
  } else if (result.isMine) {
    console.log('Result: BOOM! Hit a mine!\n');
    break;
  }

  moveCount++;
}

console.log('Final Grid:');
console.log(game.displayGrid(true));
console.log('\n');

const finalState = game.getGameState();
console.log('Game Summary:');
console.log(`Tiles Revealed: ${finalState.revealedCount}`);
console.log(`Final Multiplier: ${finalState.multiplier.toFixed(2)}x`);

if (game.gameOver) {
  accountManager.recordLoss();
  console.log('Result: LOST $100');
} else {
  const cashout = game.cashOut();
  if (cashout.success) {
    const winResult = accountManager.addWinnings(100, cashout.multiplier);
    console.log(`Result: WON $${winResult.winAmount.toFixed(2)}`);
    console.log(`New Balance: $${winResult.newBalance}`);
  }
}

console.log('\n' + '='.repeat(60));
console.log('Demo Complete! Run "npm start" to play interactively.');
console.log('='.repeat(60) + '\n');
