/**
 * Demo Account System
 * Supports phone number authentication
 * Pre-configured demo accounts with virtual balance
 */

import fs from 'fs';
import path from 'path';

export class DemoAccount {
  constructor() {
    this.accounts = new Map();
    this.currentAccount = null;
    this.dataFile = path.join(process.cwd(), 'data', 'accounts.json');
    this.loadAccounts();
  }

  loadAccounts() {
    try {
      if (fs.existsSync(this.dataFile)) {
        const data = fs.readFileSync(this.dataFile, 'utf8');
        const accountsArray = JSON.parse(data);
        accountsArray.forEach(acc => {
          this.accounts.set(acc.phoneNumber, acc);
        });
      } else {
        // Create default demo accounts
        this.createDefaultAccounts();
      }
    } catch (error) {
      console.error('Error loading accounts:', error.message);
      this.createDefaultAccounts();
    }
  }

  saveAccounts() {
    try {
      const dataDir = path.dirname(this.dataFile);
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }

      const accountsArray = Array.from(this.accounts.values());
      fs.writeFileSync(this.dataFile, JSON.stringify(accountsArray, null, 2));
    } catch (error) {
      console.error('Error saving accounts:', error.message);
    }
  }

  createDefaultAccounts() {
    // Demo account 00 with 3 Mines configuration
    const demoAccounts = [
      {
        id: '00',
        phoneNumber: '+1234567890',
        username: 'Demo_00',
        balance: 10000,
        gamesPlayed: 0,
        gamesWon: 0,
        totalWinnings: 0,
        preferredMines: 3,
        preferredGrid: 25,
        createdAt: new Date().toISOString(),
        isDemo: true
      },
      {
        id: '01',
        phoneNumber: '+0987654321',
        username: 'Demo_01',
        balance: 5000,
        gamesPlayed: 0,
        gamesWon: 0,
        totalWinnings: 0,
        preferredMines: 3,
        preferredGrid: 25,
        createdAt: new Date().toISOString(),
        isDemo: true
      }
    ];

    demoAccounts.forEach(account => {
      this.accounts.set(account.phoneNumber, account);
    });

    this.saveAccounts();
  }

  authenticateByPhone(phoneNumber) {
    const account = this.accounts.get(phoneNumber);
    if (account) {
      this.currentAccount = account;
      return {
        success: true,
        message: 'Authentication successful',
        account: this.getSafeAccountInfo(account)
      };
    }

    return {
      success: false,
      message: 'Account not found. Use a demo phone number: +1234567890 or +0987654321'
    };
  }

  authenticateById(accountId) {
    for (const account of this.accounts.values()) {
      if (account.id === accountId) {
        this.currentAccount = account;
        return {
          success: true,
          message: 'Authentication successful',
          account: this.getSafeAccountInfo(account)
        };
      }
    }

    return {
      success: false,
      message: 'Account not found. Use demo account ID: 00 or 01'
    };
  }

  createAccount(phoneNumber, username) {
    if (this.accounts.has(phoneNumber)) {
      return {
        success: false,
        message: 'Account with this phone number already exists'
      };
    }

    const newAccount = {
      id: this.generateId(),
      phoneNumber,
      username: username || `User_${phoneNumber.slice(-4)}`,
      balance: 1000,
      gamesPlayed: 0,
      gamesWon: 0,
      totalWinnings: 0,
      preferredMines: 3,
      preferredGrid: 25,
      createdAt: new Date().toISOString(),
      isDemo: false
    };

    this.accounts.set(phoneNumber, newAccount);
    this.saveAccounts();

    return {
      success: true,
      message: 'Account created successfully',
      account: this.getSafeAccountInfo(newAccount)
    };
  }

  generateId() {
    return Math.random().toString(36).substr(2, 9);
  }

  getCurrentAccount() {
    return this.currentAccount;
  }

  getSafeAccountInfo(account) {
    if (!account) return null;

    return {
      id: account.id,
      username: account.username,
      balance: account.balance,
      gamesPlayed: account.gamesPlayed,
      gamesWon: account.gamesWon,
      totalWinnings: account.totalWinnings,
      preferredMines: account.preferredMines,
      preferredGrid: account.preferredGrid,
      isDemo: account.isDemo
    };
  }

  placeBet(amount) {
    if (!this.currentAccount) {
      return { success: false, message: 'No account logged in' };
    }

    if (amount <= 0) {
      return { success: false, message: 'Invalid bet amount' };
    }

    if (this.currentAccount.balance < amount) {
      return { success: false, message: 'Insufficient balance' };
    }

    this.currentAccount.balance -= amount;
    this.saveAccounts();

    return {
      success: true,
      message: `Bet placed: $${amount}`,
      newBalance: this.currentAccount.balance
    };
  }

  addWinnings(amount, multiplier) {
    if (!this.currentAccount) {
      return { success: false, message: 'No account logged in' };
    }

    const winAmount = amount * multiplier;
    this.currentAccount.balance += winAmount;
    this.currentAccount.totalWinnings += winAmount;
    this.currentAccount.gamesWon += 1;
    this.currentAccount.gamesPlayed += 1;
    this.saveAccounts();

    return {
      success: true,
      message: `Won $${winAmount.toFixed(2)}!`,
      newBalance: this.currentAccount.balance,
      winAmount
    };
  }

  recordLoss() {
    if (!this.currentAccount) {
      return { success: false, message: 'No account logged in' };
    }

    this.currentAccount.gamesPlayed += 1;
    this.saveAccounts();

    return {
      success: true,
      message: 'Game recorded',
      newBalance: this.currentAccount.balance
    };
  }

  addBalance(amount) {
    if (!this.currentAccount) {
      return { success: false, message: 'No account logged in' };
    }

    this.currentAccount.balance += amount;
    this.saveAccounts();

    return {
      success: true,
      message: `Added $${amount} to balance`,
      newBalance: this.currentAccount.balance
    };
  }

  listDemoAccounts() {
    const demos = Array.from(this.accounts.values()).filter(acc => acc.isDemo);
    return demos.map(acc => this.getSafeAccountInfo(acc));
  }

  logout() {
    this.currentAccount = null;
    return { success: true, message: 'Logged out successfully' };
  }
}
