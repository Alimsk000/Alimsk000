/**
 * Game Interface
 * Interactive CLI interface for Mines Casino
 */

import readline from 'readline';
import { MinesGame } from './MinesGame.js';
import { DemoAccount } from './DemoAccount.js';
import { PredictorBot } from './PredictorBot.js';

export class GameInterface {
  constructor() {
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });

    this.accountManager = new DemoAccount();
    this.game = null;
    this.bot = null;
    this.currentBet = 0;
  }

  async start() {
    console.clear();
    this.printBanner();
    await this.login();
  }

  printBanner() {
    console.log('\n' + '='.repeat(60));
    console.log('         MINES PREDICTOR BOT & CASINO');
    console.log('              3 Mines | 5x5 Grid (25 Tiles)');
    console.log('='.repeat(60) + '\n');
  }

  async login() {
    console.log('Login Options:');
    console.log('1. Demo Account 00 (Phone: +1234567890)');
    console.log('2. Demo Account 01 (Phone: +0987654321)');
    console.log('3. Login with Phone Number');
    console.log('4. Login with Account ID\n');

    const choice = await this.question('Select option (1-4): ');

    switch (choice.trim()) {
      case '1':
        this.accountManager.authenticateByPhone('+1234567890');
        break;
      case '2':
        this.accountManager.authenticateByPhone('+0987654321');
        break;
      case '3':
        const phone = await this.question('Enter phone number: ');
        const result = this.accountManager.authenticateByPhone(phone);
        if (!result.success) {
          console.log('\n' + result.message);
          return this.login();
        }
        break;
      case '4':
        const accountId = await this.question('Enter account ID: ');
        const idResult = this.accountManager.authenticateById(accountId);
        if (!idResult.success) {
          console.log('\n' + idResult.message);
          return this.login();
        }
        break;
      default:
        console.log('Invalid option');
        return this.login();
    }

    await this.showMainMenu();
  }

  async showMainMenu() {
    console.clear();
    this.printBanner();

    const account = this.accountManager.getCurrentAccount();
    console.log(`Welcome, ${account.username}!`);
    console.log(`Balance: $${account.balance.toFixed(2)}`);
    console.log(`Games Played: ${account.gamesPlayed} | Won: ${account.gamesWon}`);
    console.log(`Total Winnings: $${account.totalWinnings.toFixed(2)}\n`);

    console.log('Main Menu:');
    console.log('1. Play Mines Game');
    console.log('2. View Account Stats');
    console.log('3. Add Balance (Demo)');
    console.log('4. Logout');
    console.log('5. Exit\n');

    const choice = await this.question('Select option: ');

    switch (choice.trim()) {
      case '1':
        await this.playGame();
        break;
      case '2':
        await this.viewStats();
        break;
      case '3':
        await this.addBalance();
        break;
      case '4':
        this.accountManager.logout();
        await this.login();
        break;
      case '5':
        this.close();
        process.exit(0);
      default:
        console.log('Invalid option');
        await this.showMainMenu();
    }
  }

  async playGame() {
    console.clear();
    this.printBanner();

    const account = this.accountManager.getCurrentAccount();
    console.log(`Balance: $${account.balance.toFixed(2)}\n`);

    const betAmount = await this.question('Enter bet amount ($): ');
    this.currentBet = parseFloat(betAmount);

    if (isNaN(this.currentBet) || this.currentBet <= 0) {
      console.log('Invalid bet amount');
      await this.question('Press Enter to continue...');
      return this.showMainMenu();
    }

    const betResult = this.accountManager.placeBet(this.currentBet);
    if (!betResult.success) {
      console.log(betResult.message);
      await this.question('Press Enter to continue...');
      return this.showMainMenu();
    }

    // Initialize game with 3 mines
    this.game = new MinesGame(5, 3);
    this.bot = new PredictorBot(this.game);

    await this.gameLoop();
  }

  async gameLoop() {
    while (!this.game.gameOver && !this.game.gameWon) {
      console.clear();
      this.printBanner();

      const state = this.game.getGameState();
      console.log('Current Grid:\n');
      console.log(this.game.displayGrid(false));
      console.log('\n' + '-'.repeat(60));
      console.log(`Multiplier: ${state.multiplier.toFixed(2)}x | Potential Win: $${(this.currentBet * state.multiplier).toFixed(2)}`);
      console.log(`Revealed: ${state.revealedCount}/${state.totalTiles - state.mineCount} safe tiles`);
      console.log('-'.repeat(60) + '\n');

      // Show predictor bot suggestion
      const prediction = this.bot.predictNextMove();
      if (prediction) {
        console.log(`Bot Prediction: Tile ${prediction.displayPosition} (${prediction.confidence.toFixed(1)}% confidence)`);
      }

      const suggestions = this.bot.getSuggestions(3);
      console.log('Bot Suggestions:', suggestions.map(s => `#${s.displayPosition}`).join(', ') + '\n');

      console.log('Options:');
      console.log('- Enter tile number (1-25) to reveal');
      console.log('- Type "cashout" to cash out');
      console.log('- Type "bot" to use bot prediction');
      console.log('- Type "stats" for detailed analysis\n');

      const input = await this.question('Your choice: ');

      if (input.toLowerCase() === 'cashout') {
        await this.cashOut();
        return;
      } else if (input.toLowerCase() === 'bot') {
        if (prediction) {
          await this.revealTile(prediction.position);
        }
      } else if (input.toLowerCase() === 'stats') {
        this.showBotStats();
        await this.question('Press Enter to continue...');
      } else {
        const tileNum = parseInt(input);
        if (!isNaN(tileNum) && tileNum >= 1 && tileNum <= 25) {
          await this.revealTile(tileNum - 1);
        } else {
          console.log('Invalid input');
          await this.question('Press Enter to continue...');
        }
      }
    }

    // Game ended
    if (this.game.gameWon) {
      await this.handleWin();
    } else if (this.game.gameOver) {
      await this.handleLoss();
    }
  }

  async revealTile(position) {
    const result = this.game.revealTile(position);

    if (!result.success && !result.isMine) {
      console.log('\n' + result.message);
      await this.question('Press Enter to continue...');
    }
  }

  async cashOut() {
    const result = this.game.cashOut();
    if (result.success) {
      const winResult = this.accountManager.addWinnings(this.currentBet, result.multiplier);

      console.clear();
      this.printBanner();
      console.log('CASHED OUT!\n');
      console.log(this.game.displayGrid(true));
      console.log('\n' + '='.repeat(60));
      console.log(`Multiplier: ${result.multiplier.toFixed(2)}x`);
      console.log(`Win Amount: $${winResult.winAmount.toFixed(2)}`);
      console.log(`New Balance: $${winResult.newBalance.toFixed(2)}`);
      console.log('='.repeat(60) + '\n');
    } else {
      console.log(result.message);
    }

    await this.question('Press Enter to continue...');
    await this.showMainMenu();
  }

  async handleWin() {
    const state = this.game.getGameState();
    const winResult = this.accountManager.addWinnings(this.currentBet, state.multiplier);

    console.clear();
    this.printBanner();
    console.log('CONGRATULATIONS! YOU WON!\n');
    console.log(this.game.displayGrid(true));
    console.log('\n' + '='.repeat(60));
    console.log(`Final Multiplier: ${state.multiplier.toFixed(2)}x`);
    console.log(`Win Amount: $${winResult.winAmount.toFixed(2)}`);
    console.log(`New Balance: $${winResult.newBalance.toFixed(2)}`);
    console.log('='.repeat(60) + '\n');

    await this.question('Press Enter to continue...');
    await this.showMainMenu();
  }

  async handleLoss() {
    this.accountManager.recordLoss();

    console.clear();
    this.printBanner();
    console.log('BOOM! Game Over\n');
    console.log(this.game.displayGrid(true));
    console.log('\n' + '='.repeat(60));
    console.log(`Lost: $${this.currentBet.toFixed(2)}`);
    console.log(`New Balance: $${this.accountManager.getCurrentAccount().balance.toFixed(2)}`);
    console.log('='.repeat(60) + '\n');

    await this.question('Press Enter to continue...');
    await this.showMainMenu();
  }

  showBotStats() {
    const stats = this.bot.getStats();

    console.log('\n' + '='.repeat(60));
    console.log('PREDICTOR BOT ANALYSIS');
    console.log('='.repeat(60));
    console.log(`Remaining Tiles: ${stats.analysis.remainingTiles}`);
    console.log(`Remaining Mines: ${stats.analysis.remainingMines}`);
    console.log(`Safe Probability: ${stats.analysis.safeProbability}%`);

    if (stats.prediction) {
      console.log(`\nNext Move Suggestion: Tile ${stats.prediction.displayPosition}`);
      console.log(`Confidence: ${stats.prediction.confidence.toFixed(1)}%`);
      console.log(`Position: ${stats.prediction.coordinates}`);
    }
    console.log('='.repeat(60));
  }

  async viewStats() {
    console.clear();
    this.printBanner();

    const account = this.accountManager.getCurrentAccount();
    console.log('Account Statistics:\n');
    console.log(`Username: ${account.username}`);
    console.log(`Account ID: ${account.id}`);
    console.log(`Balance: $${account.balance.toFixed(2)}`);
    console.log(`Total Games: ${account.gamesPlayed}`);
    console.log(`Games Won: ${account.gamesWon}`);
    console.log(`Win Rate: ${account.gamesPlayed > 0 ? ((account.gamesWon / account.gamesPlayed) * 100).toFixed(1) : 0}%`);
    console.log(`Total Winnings: $${account.totalWinnings.toFixed(2)}`);
    console.log(`Preferred Mines: ${account.preferredMines}`);
    console.log(`Grid Size: ${account.preferredGrid} tiles (5x5)`);
    console.log(`Demo Account: ${account.isDemo ? 'Yes' : 'No'}\n`);

    await this.question('Press Enter to continue...');
    await this.showMainMenu();
  }

  async addBalance() {
    console.clear();
    this.printBanner();

    const amount = await this.question('Enter amount to add ($): ');
    const addAmount = parseFloat(amount);

    if (isNaN(addAmount) || addAmount <= 0) {
      console.log('Invalid amount');
    } else {
      const result = this.accountManager.addBalance(addAmount);
      console.log(result.message);
      console.log(`New Balance: $${result.newBalance.toFixed(2)}`);
    }

    await this.question('Press Enter to continue...');
    await this.showMainMenu();
  }

  question(query) {
    return new Promise(resolve => this.rl.question(query, resolve));
  }

  close() {
    this.rl.close();
  }
}
