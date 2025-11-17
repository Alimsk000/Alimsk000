#!/usr/bin/env node

/**
 * Mines Predictor Bot & Casino
 * Main Entry Point
 */

import { GameInterface } from './GameInterface.js';

const game = new GameInterface();
game.start().catch(error => {
  console.error('Error starting game:', error);
  process.exit(1);
});

// Handle exit gracefully
process.on('SIGINT', () => {
  console.log('\n\nGoodbye!');
  game.close();
  process.exit(0);
});
