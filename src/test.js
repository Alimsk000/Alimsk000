#!/usr/bin/env node

/**
 * Test Script
 * Validates core functionality
 */

import { MinesGame } from './MinesGame.js';
import { DemoAccount } from './DemoAccount.js';
import { PredictorBot } from './PredictorBot.js';

console.log('\n' + '='.repeat(60));
console.log('         MINES PREDICTOR BOT - TEST SUITE');
console.log('='.repeat(60) + '\n');

let testsPass = 0;
let testsFail = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`✓ ${name}`);
    testsPass++;
  } catch (error) {
    console.log(`✗ ${name}: ${error.message}`);
    testsFail++;
  }
}

// Test 1: Game Initialization
test('Game initializes with 3 mines on 5x5 grid', () => {
  const game = new MinesGame(5, 3);
  const state = game.getGameState();

  if (state.gridSize !== 5) throw new Error('Grid size should be 5');
  if (state.totalTiles !== 25) throw new Error('Total tiles should be 25');
  if (state.mineCount !== 3) throw new Error('Mine count should be 3');
  if (state.multiplier !== 1.0) throw new Error('Initial multiplier should be 1.0');
});

// Test 2: Mine Placement
test('Exactly 3 mines are placed', () => {
  const game = new MinesGame(5, 3);
  const mines = game.getMinePositions();

  if (mines.length !== 3) throw new Error(`Expected 3 mines, got ${mines.length}`);
});

// Test 3: Safe Tiles
test('22 safe tiles available (25 - 3 mines)', () => {
  const game = new MinesGame(5, 3);
  const safeTiles = game.getSafeTilePositions();

  if (safeTiles.length !== 22) throw new Error(`Expected 22 safe tiles, got ${safeTiles.length}`);
});

// Test 4: Tile Reveal
test('Revealing safe tile increases multiplier', () => {
  const game = new MinesGame(5, 3);
  const safeTiles = game.getSafeTilePositions();

  const result = game.revealTile(safeTiles[0]);

  if (!result.success) throw new Error('Should reveal safe tile successfully');
  if (result.isMine) throw new Error('Should be a safe tile');
  if (result.multiplier <= 1.0) throw new Error('Multiplier should increase');
});

// Test 5: Mine Hit
test('Revealing mine ends game', () => {
  const game = new MinesGame(5, 3);
  const mines = game.getMinePositions();

  const result = game.revealTile(mines[0]);
  const state = game.getGameState();

  if (result.success) throw new Error('Should fail when hitting mine');
  if (!result.isMine) throw new Error('Should be a mine');
  if (!state.gameOver) throw new Error('Game should be over');
});

// Test 6: Demo Account Authentication by Phone
test('Demo account authenticates with phone number', () => {
  const accountManager = new DemoAccount();
  const result = accountManager.authenticateByPhone('+1234567890');

  if (!result.success) throw new Error('Authentication should succeed');
  if (result.account.id !== '00') throw new Error('Should be account 00');
  if (result.account.preferredMines !== 3) throw new Error('Should prefer 3 mines');
});

// Test 7: Demo Account Authentication by ID
test('Demo account 00 authenticates by ID', () => {
  const accountManager = new DemoAccount();
  const result = accountManager.authenticateById('00');

  if (!result.success) throw new Error('Authentication should succeed');
  if (result.account.username !== 'Demo_00') throw new Error('Should be Demo_00');
  if (result.account.balance !== 10000) throw new Error('Should have $10,000 balance');
});

// Test 8: Bet Placement
test('Account can place valid bet', () => {
  const accountManager = new DemoAccount();
  accountManager.authenticateById('00');

  const result = accountManager.placeBet(100);

  if (!result.success) throw new Error('Bet should succeed');
  if (result.newBalance !== 9900) throw new Error('Balance should be $9,900');
});

// Test 9: Insufficient Balance
test('Cannot bet more than balance', () => {
  const accountManager = new DemoAccount();
  accountManager.authenticateById('00');

  const result = accountManager.placeBet(20000);

  if (result.success) throw new Error('Bet should fail');
  if (!result.message.includes('Insufficient')) throw new Error('Should show insufficient balance message');
});

// Test 10: Predictor Bot
test('Predictor bot provides valid predictions', () => {
  const game = new MinesGame(5, 3);
  const bot = new PredictorBot(game);

  const prediction = bot.predictNextMove();

  if (!prediction) throw new Error('Should provide prediction');
  if (prediction.position < 0 || prediction.position >= 25) throw new Error('Invalid position');
  if (prediction.confidence < 0 || prediction.confidence > 100) throw new Error('Invalid confidence');
});

// Test 11: Bot Suggestions
test('Predictor bot provides multiple suggestions', () => {
  const game = new MinesGame(5, 3);
  const bot = new PredictorBot(game);

  const suggestions = bot.getSuggestions(5);

  if (suggestions.length !== 5) throw new Error('Should provide 5 suggestions');
  suggestions.forEach(s => {
    if (s.position < 0 || s.position >= 25) throw new Error('Invalid suggestion position');
  });
});

// Test 12: Probability Analysis
test('Bot calculates correct probabilities', () => {
  const game = new MinesGame(5, 3);
  const bot = new PredictorBot(game);

  const analysis = bot.analyzeProbabilities();

  if (analysis.totalTiles !== 25) throw new Error('Total tiles should be 25');
  if (analysis.mineCount !== 3) throw new Error('Mine count should be 3');
  if (analysis.remainingTiles !== 25) throw new Error('All tiles should be unrevealed initially');
  if (parseFloat(analysis.safeProbability) !== 88.0) throw new Error('Initial safe probability should be 88%');
});

// Test 13: Cash Out
test('Can cash out with winnings', () => {
  const game = new MinesGame(5, 3);
  const safeTiles = game.getSafeTilePositions();

  // Reveal a safe tile
  game.revealTile(safeTiles[0]);

  const result = game.cashOut();

  if (!result.success) throw new Error('Cash out should succeed');
  if (result.multiplier <= 1.0) throw new Error('Should have winnings');
});

// Test 14: Win Condition
test('Game detects win when all safe tiles revealed', () => {
  const game = new MinesGame(5, 3);
  const safeTiles = game.getSafeTilePositions();

  // Reveal all safe tiles
  let lastResult;
  safeTiles.forEach(pos => {
    lastResult = game.revealTile(pos);
  });

  const state = game.getGameState();

  if (!state.gameWon) throw new Error('Game should be won');
  if (lastResult && !lastResult.gameWon) throw new Error('Last result should indicate win');
});

// Test 15: Account Winnings
test('Account records winnings correctly', () => {
  const accountManager = new DemoAccount();
  accountManager.authenticateById('01'); // Use account 01 to avoid conflicts
  accountManager.placeBet(100);

  const currentBalance = accountManager.getCurrentAccount().balance;
  const result = accountManager.addWinnings(100, 2.0);

  if (!result.success) throw new Error('Adding winnings should succeed');
  if (result.winAmount !== 200) throw new Error('Win amount should be $200 (100 * 2.0)');
  if (result.newBalance !== currentBalance + 200) throw new Error(`Balance should be ${currentBalance + 200}`);
});

// Test 16: Grid Display
test('Grid displays correctly', () => {
  const game = new MinesGame(5, 3);
  const display = game.displayGrid(false);

  if (!display.includes('⬜')) throw new Error('Should contain unrevealed tiles');

  const lines = display.split('\n');
  if (lines.length !== 5) throw new Error('Should have 5 rows');
});

// Test 17: Multiple Accounts
test('Multiple demo accounts available', () => {
  const accountManager = new DemoAccount();
  const demos = accountManager.listDemoAccounts();

  if (demos.length < 2) throw new Error('Should have at least 2 demo accounts');
  if (!demos.some(acc => acc.id === '00')) throw new Error('Should have account 00');
  if (!demos.some(acc => acc.id === '01')) throw new Error('Should have account 01');
});

// Test 18: Multiplier Calculation
test('Multiplier increases correctly per tile', () => {
  const game = new MinesGame(5, 3);
  const safeTiles = game.getSafeTilePositions();

  game.revealTile(safeTiles[0]);
  const mult1 = game.getGameState().multiplier;

  game.revealTile(safeTiles[1]);
  const mult2 = game.getGameState().multiplier;

  if (mult2 <= mult1) throw new Error('Multiplier should increase');
  if (Math.abs((mult2 - mult1) - 0.25) > 0.01) throw new Error('Should increase by 0.25x');
});

// Test 19: Account 00 Configuration
test('Account 00 has correct 3 Mines / 25 tiles configuration', () => {
  const accountManager = new DemoAccount();
  const result = accountManager.authenticateById('00');

  if (result.account.preferredMines !== 3) throw new Error('Should prefer 3 mines');
  if (result.account.preferredGrid !== 25) throw new Error('Should prefer 25 tiles (5x5)');
});

// Test 20: Phone Number Support
test('All demo accounts have phone numbers', () => {
  const accountManager = new DemoAccount();
  const demos = accountManager.listDemoAccounts();

  demos.forEach(acc => {
    accountManager.authenticateById(acc.id);
    const current = accountManager.getCurrentAccount();
    if (!current.phoneNumber) throw new Error(`Account ${acc.id} missing phone number`);
  });
});

// Summary
console.log('\n' + '='.repeat(60));
console.log('TEST SUMMARY');
console.log('='.repeat(60));
console.log(`Passed: ${testsPass}`);
console.log(`Failed: ${testsFail}`);
console.log(`Total: ${testsPass + testsFail}`);

if (testsFail === 0) {
  console.log('\nAll tests passed! System is ready to use.');
} else {
  console.log('\nSome tests failed. Please review the errors above.');
  process.exit(1);
}

console.log('='.repeat(60) + '\n');
