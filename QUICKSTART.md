# Mines Game - Quick Start Guide

## Demo Account 00 Setup (3 Mines, 5x5 Grid)

### Installation
```bash
npm install
```

### Quick Test
```bash
npm test
```
Expected: All 20 tests pass

### Run Demo
```bash
npm run demo
```

### Play Interactive Game
```bash
npm start
```

## Demo Account 00 Login

When prompted, choose one of these options:

**Option 1: Quick Login**
- Select option `1` for Demo Account 00

**Option 2: Phone Number**
- Select option `3`
- Enter: `+1234567890`

**Option 3: Account ID**
- Select option `4`
- Enter: `00`

## Demo Account 00 Details

- **Account ID:** 00
- **Phone Number:** +1234567890
- **Username:** Demo_00
- **Starting Balance:** $10,000
- **Configuration:** 3 Mines on 5x5 Grid (25 tiles)
- **Grid Setup:** 1/25 (3 mines out of 25 tiles)

## How to Play

1. **Login** with demo account 00
2. **Place a bet** (e.g., $100)
3. **Reveal tiles** by entering numbers 1-25
4. **Use bot help:**
   - Type `bot` to use AI prediction
   - See suggestions automatically
   - Type `stats` for analysis
5. **Cash out** anytime with `cashout`

## Game Features

### 3 Mines Configuration
- 25 tiles total (5x5 grid)
- 3 mines randomly placed
- 22 safe tiles to discover
- Progressive multiplier system

### Multiplier System
- Starts at 1.0x
- Increases 0.25x per safe tile
- Max multiplier: 6.5x (all 22 safe tiles)

### Predictor Bot
- AI-powered tile suggestions
- Probability calculations
- Pattern-based predictions
- Confidence ratings

## Example Session

```
$ npm start

Welcome, Demo_00!
Balance: $10000.00
Games Played: 0 | Won: 0

1. Play Mines Game
> 1

Enter bet amount ($): 100

Current Grid:
⬜ ⬜ ⬜ ⬜ ⬜
⬜ ⬜ ⬜ ⬜ ⬜
⬜ ⬜ ⬜ ⬜ ⬜
⬜ ⬜ ⬜ ⬜ ⬜
⬜ ⬜ ⬜ ⬜ ⬜

Bot Prediction: Tile 13 (67.5% confidence)
Bot Suggestions: #13, #12, #8

Your choice: 13

Result: SAFE! Multiplier: 1.25x
Potential Win: $125.00
```

## Additional Demo Accounts

### Account 01
- Phone: `+0987654321`
- ID: `01`
- Balance: $5,000

### Account 02
- Phone: `+1122334455`
- ID: `02`
- Balance: $15,000

## Tips

1. **Start Small:** Test with small bets ($10-$50)
2. **Use Bot:** Let AI suggest safe tiles
3. **Cash Out Early:** Better to win small than lose all
4. **Watch Multiplier:** Each tile increases your winnings
5. **Demo Balance:** Add more balance anytime (Menu option 3)

## Common Commands

- **During Game:**
  - `1-25` = Reveal tile at that position
  - `bot` = Use AI prediction
  - `stats` = Show detailed analysis
  - `cashout` = Take your winnings

- **Main Menu:**
  - `1` = Play game
  - `2` = View stats
  - `3` = Add balance
  - `4` = Logout
  - `5` = Exit

## File Locations

- **Game Progress:** `data/accounts.json` (auto-created)
- **Configuration:** `config/demo-accounts.json`
- **Source Code:** `src/` directory

## Support

Run `npm start` and follow the interactive prompts. The game will guide you through each step!

---

**Ready to play?** Run `npm start` and login with account 00!
