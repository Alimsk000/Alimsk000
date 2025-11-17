"use client";

import { useState, useEffect } from "react";

type TileState = "hidden" | "revealed" | "mine";

interface GameState {
  balance: number;
  betAmount: number;
  currentMultiplier: number;
  isPlaying: boolean;
  tiles: TileState[];
  minePositions: number[];
  revealedCount: number;
  gameOver: boolean;
  won: boolean;
}

export default function MinesCasino() {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [gameState, setGameState] = useState<GameState>({
    balance: 100,
    betAmount: 1,
    currentMultiplier: 0,
    isPlaying: false,
    tiles: Array(25).fill("hidden"),
    minePositions: [],
    revealedCount: 0,
    gameOver: false,
    won: false,
  });

  const TOTAL_TILES = 25;
  const MINE_COUNT = 3;
  const SAFE_TILES = TOTAL_TILES - MINE_COUNT;

  const calculateMultiplier = (revealedCount: number): number => {
    if (revealedCount === 0) return 0;
    const baseMultiplier = 1.1;
    return Number((baseMultiplier ** revealedCount).toFixed(2));
  };

  const generateMinePositions = (): number[] => {
    const positions: number[] = [];
    while (positions.length < MINE_COUNT) {
      const pos = Math.floor(Math.random() * TOTAL_TILES);
      if (!positions.includes(pos)) {
        positions.push(pos);
      }
    }
    return positions;
  };

  const startGame = () => {
    if (gameState.betAmount > gameState.balance) {
      alert("Insufficient balance!");
      return;
    }

    const minePositions = generateMinePositions();
    setGameState({
      ...gameState,
      balance: gameState.balance - gameState.betAmount,
      isPlaying: true,
      tiles: Array(25).fill("hidden"),
      minePositions,
      revealedCount: 0,
      currentMultiplier: 0,
      gameOver: false,
      won: false,
    });
  };

  const revealTile = (index: number) => {
    if (!gameState.isPlaying || gameState.gameOver || gameState.tiles[index] !== "hidden") {
      return;
    }

    const isMine = gameState.minePositions.includes(index);
    const newTiles = [...gameState.tiles];
    newTiles[index] = isMine ? "mine" : "revealed";

    if (isMine) {
      gameState.minePositions.forEach((pos) => {
        newTiles[pos] = "mine";
      });
      setGameState({
        ...gameState,
        tiles: newTiles,
        gameOver: true,
        won: false,
        isPlaying: false,
      });
    } else {
      const newRevealedCount = gameState.revealedCount + 1;
      const newMultiplier = calculateMultiplier(newRevealedCount);
      
      setGameState({
        ...gameState,
        tiles: newTiles,
        revealedCount: newRevealedCount,
        currentMultiplier: newMultiplier,
      });

      if (newRevealedCount === SAFE_TILES) {
        const winAmount = gameState.betAmount * newMultiplier;
        setGameState({
          ...gameState,
          tiles: newTiles,
          revealedCount: newRevealedCount,
          currentMultiplier: newMultiplier,
          balance: gameState.balance + winAmount,
          gameOver: true,
          won: true,
          isPlaying: false,
        });
      }
    }
  };

  const cashOut = () => {
    if (!gameState.isPlaying || gameState.gameOver) return;

    const winAmount = gameState.betAmount * gameState.currentMultiplier;
    const newTiles = [...gameState.tiles];
    gameState.minePositions.forEach((pos) => {
      newTiles[pos] = "mine";
    });

    setGameState({
      ...gameState,
      tiles: newTiles,
      balance: gameState.balance + winAmount,
      gameOver: true,
      won: true,
      isPlaying: false,
    });
  };

  const handleLogin = () => {
    if (phoneNumber.length >= 10) {
      setIsLoggedIn(true);
    } else {
      alert("Please enter a valid phone number");
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
        <div className="bg-slate-800 rounded-2xl shadow-2xl p-8 max-w-md w-full border border-purple-500/20">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500 mb-2">
              💣 MINES CASINO
            </h1>
            <p className="text-gray-400">Demo Account - $100 Free</p>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Phone Number
              </label>
              <input
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="Enter your phone number"
                className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
            
            <button
              onClick={handleLogin}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold py-3 px-6 rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all transform hover:scale-105"
            >
              Start Playing
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-6">
          <h1 className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500 mb-2">
            💣 MINES CASINO
          </h1>
          <p className="text-gray-400">Find safe tiles and avoid the 3 mines!</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="bg-slate-800 rounded-2xl shadow-2xl p-6 border border-purple-500/20">
              <div className="grid grid-cols-5 gap-2 mb-4">
                {gameState.tiles.map((tile, index) => (
                  <button
                    key={index}
                    onClick={() => revealTile(index)}
                    disabled={!gameState.isPlaying || gameState.gameOver}
                    className={`aspect-square rounded-lg font-bold text-2xl transition-all transform hover:scale-105 ${
                      tile === "hidden"
                        ? "bg-gradient-to-br from-slate-700 to-slate-600 hover:from-slate-600 hover:to-slate-500 text-transparent"
                        : tile === "revealed"
                        ? "bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-lg shadow-green-500/50"
                        : "bg-gradient-to-br from-red-600 to-red-700 text-white shadow-lg shadow-red-500/50"
                    } ${!gameState.isPlaying || gameState.gameOver ? "cursor-not-allowed opacity-70" : "cursor-pointer"}`}
                  >
                    {tile === "revealed" ? "💎" : tile === "mine" ? "💣" : ""}
                  </button>
                ))}
              </div>

              {gameState.gameOver && (
                <div className={`text-center p-4 rounded-lg ${gameState.won ? "bg-green-500/20 border border-green-500" : "bg-red-500/20 border border-red-500"}`}>
                  <p className={`text-2xl font-bold ${gameState.won ? "text-green-400" : "text-red-400"}`}>
                    {gameState.won ? "🎉 YOU WON!" : "💥 GAME OVER!"}
                  </p>
                  {gameState.won && (
                    <p className="text-white mt-2">
                      Won: ${(gameState.betAmount * gameState.currentMultiplier).toFixed(2)}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div className="bg-slate-800 rounded-2xl shadow-2xl p-6 border border-purple-500/20">
              <div className="mb-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-400">Balance</span>
                  <span className="text-2xl font-bold text-green-400">
                    ${gameState.balance.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-400">Phone</span>
                  <span className="text-sm text-purple-400">{phoneNumber}</span>
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Bet Amount
                </label>
                <input
                  type="number"
                  value={gameState.betAmount}
                  onChange={(e) =>
                    setGameState({
                      ...gameState,
                      betAmount: Math.max(1, Number(e.target.value)),
                    })
                  }
                  disabled={gameState.isPlaying}
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-50"
                  min="1"
                  step="1"
                />
                <div className="flex gap-2 mt-2">
                  {[1, 5, 10, 25].map((amount) => (
                    <button
                      key={amount}
                      onClick={() => setGameState({ ...gameState, betAmount: amount })}
                      disabled={gameState.isPlaying}
                      className="flex-1 px-2 py-1 bg-slate-700 hover:bg-slate-600 rounded text-sm text-white disabled:opacity-50"
                    >
                      ${amount}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-4 p-4 bg-slate-700 rounded-lg">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-400">Mines</span>
                  <span className="text-red-400 font-bold">3 💣</span>
                </div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-400">Safe Tiles</span>
                  <span className="text-green-400 font-bold">{SAFE_TILES} 💎</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Revealed</span>
                  <span className="text-blue-400 font-bold">{gameState.revealedCount}</span>
                </div>
              </div>

              {gameState.isPlaying && !gameState.gameOver && (
                <div className="mb-4 p-4 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-lg border border-yellow-500/50">
                  <div className="text-center">
                    <p className="text-gray-300 text-sm mb-1">Current Multiplier</p>
                    <p className="text-3xl font-bold text-yellow-400">
                      {gameState.currentMultiplier.toFixed(2)}x
                    </p>
                    <p className="text-green-400 font-bold mt-2">
                      Potential Win: ${(gameState.betAmount * gameState.currentMultiplier).toFixed(2)}
                    </p>
                  </div>
                </div>
              )}

              {!gameState.isPlaying ? (
                <button
                  onClick={startGame}
                  className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white font-bold py-3 px-6 rounded-lg hover:from-green-700 hover:to-emerald-700 transition-all transform hover:scale-105"
                >
                  Start Game
                </button>
              ) : (
                !gameState.gameOver && (
                  <button
                    onClick={cashOut}
                    disabled={gameState.revealedCount === 0}
                    className="w-full bg-gradient-to-r from-yellow-600 to-orange-600 text-white font-bold py-3 px-6 rounded-lg hover:from-yellow-700 hover:to-orange-700 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Cash Out ${(gameState.betAmount * gameState.currentMultiplier).toFixed(2)}
                  </button>
                )
              )}
            </div>

            <div className="bg-slate-800 rounded-2xl shadow-2xl p-4 border border-purple-500/20">
              <h3 className="text-lg font-bold text-white mb-2">How to Play</h3>
              <ul className="text-sm text-gray-400 space-y-1">
                <li>• Set your bet amount</li>
                <li>• Click tiles to reveal safe spots 💎</li>
                <li>• Avoid the 3 hidden mines 💣</li>
                <li>• Cash out anytime to win!</li>
                <li>• Higher multiplier = bigger wins</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
