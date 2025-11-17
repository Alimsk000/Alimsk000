# Mines Predictor Bot & Casino

A fully functional Mines casino game with an intelligent predictor bot and demo account system.

## Features

- **5x5 Grid (25 Tiles)** with **3 Mines** configuration
- **Demo Account System** with phone number authentication
- **Predictor Bot** with probability analysis and move suggestions
- **Real-time Multiplier** system for progressive winnings
- **Interactive CLI Interface** with full game controls
- **Account Management** with balance tracking and statistics

## Demo Accounts

### Account 00 (Primary Demo)
- **Phone Number:** `+1234567890`
- **Account ID:** `00`
- **Username:** Demo_00
- **Starting Balance:** $10,000
- **Configuration:** 3 Mines, 5x5 Grid

### Account 01 (Secondary Demo)
- **Phone Number:** `+0987654321`
- **Account ID:** `01`
- **Username:** Demo_01
- **Starting Balance:** $5,000
- **Configuration:** 3 Mines, 5x5 Grid

### Account 02 (High-Balance Demo)
- **Phone Number:** `+1122334455`
- **Account ID:** `02`
- **Username:** Demo_02
- **Starting Balance:** $15,000
- **Configuration:** 3 Mines, 5x5 Grid

## Installation

```bash
# Install dependencies
npm install
```

## Usage

### Interactive Game Mode

Start the full interactive game:

```bash
npm start
```

Login with any demo account:
1. Select demo account option (1 or 2)
2. Or enter phone number: `+1234567890`
3. Or enter account ID: `00`

### Quick Demo Mode

Run a quick automated demo:

```bash
npm run demo
```

This demonstrates:
- Account authentication
- Game initialization
- Predictor bot analysis
- Simulated gameplay
- Win/loss scenarios

## How to Play

### Game Setup
1. **Login** with demo account credentials
2. **Place a bet** (must have sufficient balance)
3. **Start the game** - 3 mines are randomly placed on 25 tiles

### Gameplay
- **Reveal tiles** by entering tile numbers (1-25)
- **Use bot predictions** - type "bot" to auto-select bot's best prediction
- **View bot suggestions** - see top 3 recommended tiles
- **Check stats** - type "stats" for detailed probability analysis
- **Cash out anytime** - type "cashout" to secure your winnings

### Winning
- Each safe tile increases your multiplier
- Cash out before hitting a mine to win
- Reveal all 22 safe tiles to win maximum multiplier

### Bot Features
- **Probability Analysis:** Real-time calculation of safe tile probability
- **Move Predictions:** AI-suggested next moves with confidence ratings
- **Pattern Recognition:** Strategic tile selection based on revealed patterns
- **Risk Assessment:** Heat map of tile risk levels

## Game Configuration

### Default Settings (Demo Account 00)
- **Grid Size:** 5x5 (25 tiles)
- **Mines:** 3
- **Grid Configuration:** 1/25 (3 mines out of 25 tiles)
- **Multiplier:** Progressive (starts at 1.0x, increases 0.25x per safe tile)

### File Structure

```
mines-predictor-casino/
├── src/
│   ├── MinesGame.js          # Core game logic
│   ├── DemoAccount.js        # Account management
│   ├── PredictorBot.js       # AI prediction engine
│   ├── GameInterface.js      # CLI interface
│   ├── index.js              # Main entry point
│   └── demo.js               # Quick demo script
├── config/
│   └── demo-accounts.json    # Demo account configurations
├── data/
│   └── accounts.json         # Saved account data (auto-generated)
├── package.json
└── README.md
```

## API Usage

### Programmatic Access

```javascript
import { MinesGame } from './src/MinesGame.js';
import { DemoAccount } from './src/DemoAccount.js';
import { PredictorBot } from './src/PredictorBot.js';

// Initialize game with 3 mines on 5x5 grid
const game = new MinesGame(5, 3);

// Setup demo account
const accountManager = new DemoAccount();
accountManager.authenticateById('00');

// Place bet
accountManager.placeBet(100);

// Initialize predictor bot
const bot = new PredictorBot(game);

// Get bot prediction
const prediction = bot.predictNextMove();
console.log(`Bot suggests tile: ${prediction.position}`);

// Reveal tile
const result = game.revealTile(prediction.position);

if (result.success) {
  console.log(`Safe! Multiplier: ${result.multiplier}x`);
} else if (result.isMine) {
  console.log('BOOM! Hit a mine!');
}

// Cash out
const cashout = game.cashOut();
if (cashout.success) {
  accountManager.addWinnings(100, cashout.multiplier);
}
```

## Phone Number Authentication

The system supports phone number authentication for demo accounts:

```javascript
// Login with phone number
const result = accountManager.authenticateByPhone('+1234567890');

if (result.success) {
  console.log('Logged in:', result.account.username);
  console.log('Balance:', result.account.balance);
}
```

## Account Features

- **Balance Management:** Track virtual currency
- **Game Statistics:** Win/loss records, total winnings
- **Persistent Storage:** Accounts saved to JSON file
- **Demo Mode:** Pre-configured accounts with starting balance

## Development

### Running in Development Mode

```bash
npm run dev
```

This uses Node's watch mode for automatic restarts on file changes.

### Adding Custom Accounts

Edit `config/demo-accounts.json` or create accounts programmatically:

```javascript
const accountManager = new DemoAccount();
accountManager.createAccount('+1555000000', 'CustomUser');
```

## Game Mechanics

### Multiplier System
- **Base:** 1.0x
- **Growth:** +0.25x per safe tile revealed
- **Maximum:** 6.5x (all 22 safe tiles revealed)

### Probability Calculation
```
Safe Probability = (Remaining Tiles - Remaining Mines) / Remaining Tiles
```

### Bot Prediction Algorithm
1. Calculate distance from center (center tiles preferred)
2. Analyze adjacent revealed tiles (bonus for safe neighbors)
3. Pattern recognition for mine distribution
4. Score-based tile ranking

## Technical Details

- **Runtime:** Node.js 22+
- **Type:** ES Modules
- **Dependencies:** None for core game (optional: chalk, inquirer for enhanced UI)
- **Data Storage:** JSON file-based persistence

## Troubleshooting

### Account Not Found
- Use demo phone numbers: `+1234567890` or `+0987654321`
- Or use demo IDs: `00` or `01`

### Insufficient Balance
- Add balance via menu option 3
- Or reset demo account by deleting `data/accounts.json`

### Game Not Starting
- Ensure Node.js 22+ is installed
- Run `npm install` to install dependencies

## License

MIT

## Author

Alimsk000

---

**Have fun playing Mines and let the Predictor Bot guide you to victory!**
