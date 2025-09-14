import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { ArrowLeft, Star, Trophy, Heart, Zap } from 'lucide-react';

const AirDropChallenge = ({ onBack, onGameComplete }) => {
  const canvasRef = useRef(null);
  const gameLoopRef = useRef(null);
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [lives, setLives] = useState(3);
  const [gameState, setGameState] = useState('playing');
  const [timeLeft, setTimeLeft] = useState(60);
  const [combo, setCombo] = useState(0);
  const [gameData, setGameData] = useState({
    player: { x: 400, y: 500, width: 80, height: 60 },
    drops: [],
    particles: [],
    currentFormula: null
  });

  // Math formulas and their components
  const formulas = [
    {
      complete: "E = mc²",
      components: ["E", "=", "m", "c²"],
      description: "Einstein's mass-energy equivalence"
    },
    {
      complete: "a² + b² = c²",
      components: ["a²", "+", "b²", "=", "c²"],
      description: "Pythagorean theorem"
    },
    {
      complete: "F = ma",
      components: ["F", "=", "m", "a"],
      description: "Newton's second law"
    },
    {
      complete: "V = πr²h",
      components: ["V", "=", "π", "r²", "h"],
      description: "Volume of cylinder"
    },
    {
      complete: "A = ½bh",
      components: ["A", "=", "½", "b", "h"],
      description: "Area of triangle"
    },
    {
      complete: "x = (-b ± √(b²-4ac))/2a",
      components: ["x", "=", "(-b", "±", "√(b²-4ac))", "/", "2a"],
      description: "Quadratic formula"
    }
  ];

  const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8'];

  const initializeGame = useCallback(() => {
    const formula = formulas[Math.floor(Math.random() * formulas.length)];
    setGameData(prev => ({
      ...prev,
      drops: [],
      particles: [],
      currentFormula: {
        ...formula,
        collected: [],
        nextComponent: 0
      }
    }));
  }, []);

  const spawnDrop = useCallback(() => {
    if (gameState !== 'playing' || !gameData.currentFormula) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    // Spawn correct component more frequently
    const shouldSpawnCorrect = Math.random() < 0.4;
    const formula = gameData.currentFormula;
    
    let component;
    if (shouldSpawnCorrect && formula.nextComponent < formula.components.length) {
      component = formula.components[formula.nextComponent];
    } else {
      // Spawn random component from any formula
      const randomFormula = formulas[Math.floor(Math.random() * formulas.length)];
      component = randomFormula.components[Math.floor(Math.random() * randomFormula.components.length)];
    }

    const newDrop = {
      id: Date.now() + Math.random(),
      x: Math.random() * (canvas.width - 60) + 30,
      y: -30,
      width: 60,
      height: 40,
      speed: 2 + level * 0.5,
      component,
      color: colors[Math.floor(Math.random() * colors.length)],
      isCorrect: shouldSpawnCorrect && formula.nextComponent < formula.components.length && component === formula.components[formula.nextComponent]
    };

    setGameData(prev => ({
      ...prev,
      drops: [...prev.drops, newDrop]
    }));
  }, [gameData.currentFormula, gameState, level]);

  const updateGame = useCallback(() => {
    if (gameState !== 'playing') return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    setGameData(prev => {
      const newData = { ...prev };
      
      // Update drops
      newData.drops = newData.drops
        .map(drop => ({
          ...drop,
          y: drop.y + drop.speed
        }))
        .filter(drop => {
          if (drop.y > canvas.height) {
            // Drop missed - lose life if it was correct
            if (drop.isCorrect) {
              setLives(l => Math.max(0, l - 1));
              setCombo(0);
            }
            return false;
          }
          return true;
        });

      // Update particles
      newData.particles = newData.particles
        .map(particle => ({
          ...particle,
          x: particle.x + particle.vx,
          y: particle.y + particle.vy,
          life: particle.life - 1
        }))
        .filter(particle => particle.life > 0);

      return newData;
    });
  }, [gameState]);

  const checkCollision = useCallback((rect1, rect2) => {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
  }, []);

  const collectDrop = useCallback((drop) => {
    const formula = gameData.currentFormula;
    if (!formula) return;

    if (drop.isCorrect && drop.component === formula.components[formula.nextComponent]) {
      // Correct component collected
      const points = 100 + (combo * 10);
      setScore(prev => prev + points);
      setCombo(prev => prev + 1);

      // Create success particles
      const particles = [];
      for (let i = 0; i < 10; i++) {
        particles.push({
          x: drop.x + drop.width / 2,
          y: drop.y + drop.height / 2,
          vx: (Math.random() - 0.5) * 8,
          vy: (Math.random() - 0.5) * 8,
          color: '#00FF00',
          life: 30
        });
      }

      setGameData(prev => ({
        ...prev,
        drops: prev.drops.filter(d => d.id !== drop.id),
        particles: [...prev.particles, ...particles],
        currentFormula: {
          ...prev.currentFormula,
          collected: [...prev.currentFormula.collected, drop.component],
          nextComponent: prev.currentFormula.nextComponent + 1
        }
      }));

      // Check if formula is complete
      if (formula.nextComponent + 1 >= formula.components.length) {
        setScore(prev => prev + 500); // Bonus for completing formula
        setTimeout(() => {
          initializeGame();
        }, 1000);
      }
    } else {
      // Wrong component collected
      setScore(prev => Math.max(0, prev - 50));
      setCombo(0);
      
      // Create error particles
      const particles = [];
      for (let i = 0; i < 5; i++) {
        particles.push({
          x: drop.x + drop.width / 2,
          y: drop.y + drop.height / 2,
          vx: (Math.random() - 0.5) * 6,
          vy: (Math.random() - 0.5) * 6,
          color: '#FF0000',
          life: 20
        });
      }

      setGameData(prev => ({
        ...prev,
        drops: prev.drops.filter(d => d.id !== drop.id),
        particles: [...prev.particles, ...particles]
      }));
    }
  }, [gameData.currentFormula, combo, initializeGame]);

  const handleKeyPress = useCallback((event) => {
    if (gameState !== 'playing') return;

    const player = gameData.player;
    const speed = 8;
    
    switch (event.key) {
      case 'ArrowLeft':
      case 'a':
      case 'A':
        setGameData(prev => ({
          ...prev,
          player: {
            ...prev.player,
            x: Math.max(0, prev.player.x - speed)
          }
        }));
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        const canvas = canvasRef.current;
        if (canvas) {
          setGameData(prev => ({
            ...prev,
            player: {
              ...prev.player,
              x: Math.min(canvas.width - prev.player.width, prev.player.x + speed)
            }
          }));
        }
        break;
      case ' ':
        event.preventDefault();
        // Check for collisions with drops
        gameData.drops.forEach(drop => {
          if (checkCollision(player, drop)) {
            collectDrop(drop);
          }
        });
        break;
    }
  }, [gameState, gameData, checkCollision, collectDrop]);

  const drawGame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw background
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#1e3a8a');
    gradient.addColorStop(1, '#3730a3');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw clouds
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    for (let i = 0; i < 5; i++) {
      const x = (i * 200 + Date.now() * 0.01) % (canvas.width + 100);
      const y = 50 + i * 30;
      ctx.beginPath();
      ctx.arc(x, y, 30, 0, Math.PI * 2);
      ctx.arc(x + 25, y, 35, 0, Math.PI * 2);
      ctx.arc(x + 50, y, 30, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw player
    const player = gameData.player;
    ctx.fillStyle = '#FFD700';
    ctx.fillRect(player.x, player.y, player.width, player.height);
    
    // Player details
    ctx.fillStyle = '#FFA500';
    ctx.fillRect(player.x + 10, player.y + 10, player.width - 20, player.height - 20);
    
    // Player face
    ctx.fillStyle = '#000';
    ctx.fillRect(player.x + 20, player.y + 20, 8, 8);
    ctx.fillRect(player.x + 52, player.y + 20, 8, 8);
    ctx.fillRect(player.x + 30, player.y + 35, 20, 5);

    // Draw drops
    gameData.drops.forEach(drop => {
      // Drop shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
      ctx.fillRect(drop.x + 2, drop.y + 2, drop.width, drop.height);
      
      // Drop body
      ctx.fillStyle = drop.color;
      ctx.fillRect(drop.x, drop.y, drop.width, drop.height);
      
      // Drop border
      ctx.strokeStyle = drop.isCorrect ? '#00FF00' : '#333';
      ctx.lineWidth = drop.isCorrect ? 3 : 1;
      ctx.strokeRect(drop.x, drop.y, drop.width, drop.height);
      
      // Component text
      ctx.fillStyle = '#000';
      ctx.font = '14px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(drop.component, drop.x + drop.width / 2, drop.y + drop.height / 2 + 5);
    });

    // Draw particles
    gameData.particles.forEach(particle => {
      ctx.fillStyle = particle.color;
      ctx.globalAlpha = particle.life / 30;
      ctx.fillRect(particle.x - 2, particle.y - 2, 4, 4);
      ctx.globalAlpha = 1;
    });

    // Draw UI elements
    ctx.fillStyle = '#FFF';
    ctx.font = '16px Arial';
    ctx.textAlign = 'left';
    
    // Current formula progress
    if (gameData.currentFormula) {
      const formula = gameData.currentFormula;
      ctx.fillText(`Building: ${formula.description}`, 10, 30);
      
      let progressText = '';
      for (let i = 0; i < formula.components.length; i++) {
        if (i < formula.collected.length) {
          progressText += formula.components[i] + ' ';
        } else if (i === formula.nextComponent) {
          progressText += '[' + formula.components[i] + '] ';
        } else {
          progressText += '_ ';
        }
      }
      ctx.fillText(`Progress: ${progressText}`, 10, 55);
    }

    // Next component hint
    if (gameData.currentFormula && gameData.currentFormula.nextComponent < gameData.currentFormula.components.length) {
      ctx.fillStyle = '#FFFF00';
      ctx.font = 'bold 18px Arial';
      ctx.fillText(`Next: ${gameData.currentFormula.components[gameData.currentFormula.nextComponent]}`, 10, 85);
    }
  }, [gameData]);

  // Game loop
  useEffect(() => {
    const gameLoop = () => {
      updateGame();
      drawGame();
      gameLoopRef.current = requestAnimationFrame(gameLoop);
    };
    
    if (gameState === 'playing') {
      gameLoopRef.current = requestAnimationFrame(gameLoop);
    }
    
    return () => {
      if (gameLoopRef.current) {
        cancelAnimationFrame(gameLoopRef.current);
      }
    };
  }, [updateGame, drawGame, gameState]);

  // Spawn drops
  useEffect(() => {
    if (gameState !== 'playing') return;
    
    const spawnInterval = setInterval(spawnDrop, 2000 - (level * 100));
    return () => clearInterval(spawnInterval);
  }, [spawnDrop, gameState, level]);

  // Timer
  useEffect(() => {
    if (gameState !== 'playing') return;
    
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          setGameState('gameOver');
          onGameComplete && onGameComplete({ score, level });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    
    return () => clearInterval(timer);
  }, [gameState, score, level, onGameComplete]);

  // Check game over
  useEffect(() => {
    if (lives <= 0) {
      setGameState('gameOver');
      onGameComplete && onGameComplete({ score, level });
    }
  }, [lives, score, level, onGameComplete]);

  // Keyboard controls
  useEffect(() => {
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [handleKeyPress]);

  useEffect(() => {
    initializeGame();
  }, [initializeGame]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <Button
            variant="outline"
            onClick={onBack}
            className="flex items-center space-x-2"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Games</span>
          </Button>
          
          <div className="flex items-center space-x-6 text-white">
            <div className="flex items-center space-x-2">
              <Star className="h-5 w-5 text-yellow-400" />
              <span className="font-bold">Score: {score}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Trophy className="h-5 w-5 text-orange-400" />
              <span className="font-bold">Level: {level}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Heart className="h-5 w-5 text-red-400" />
              <span className="font-bold">Lives: {lives}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Zap className="h-5 w-5 text-blue-400" />
              <span className="font-bold">Combo: {combo}</span>
            </div>
            <div className="text-lg font-bold">
              Time: {timeLeft}s
            </div>
          </div>
        </div>

        {/* Game Canvas */}
        <Card className="mb-4">
          <CardHeader>
            <CardTitle className="text-center">Air Drop Formula Challenge</CardTitle>
            <p className="text-center text-muted-foreground">
              Catch formula components in the correct order!
            </p>
          </CardHeader>
          <CardContent className="p-0">
            <canvas
              ref={canvasRef}
              width={800}
              height={600}
              className="w-full border rounded-b-lg"
              tabIndex={0}
            />
          </CardContent>
        </Card>

        {/* Controls */}
        <Card>
          <CardContent className="p-4">
            <h3 className="font-bold mb-2">Controls:</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <p><kbd className="bg-gray-200 px-2 py-1 rounded">←→</kbd> or <kbd className="bg-gray-200 px-2 py-1 rounded">A/D</kbd> - Move left/right</p>
                <p><kbd className="bg-gray-200 px-2 py-1 rounded">Space</kbd> - Collect components</p>
              </div>
              <div>
                <p>• Catch components in the correct order</p>
                <p>• Green border = correct component</p>
                <p>• Build complete formulas for bonus points</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Game Over Modal */}
        {gameState === 'gameOver' && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <Card className="w-96">
              <CardHeader>
                <CardTitle className="text-center text-red-600">Game Over!</CardTitle>
              </CardHeader>
              <CardContent className="text-center space-y-4">
                <div className="text-2xl font-bold">Final Score: {score}</div>
                <div className="text-lg">Max Combo: {combo}</div>
                <div className="space-y-2">
                  <Button onClick={() => {
                    setScore(0);
                    setLevel(1);
                    setLives(3);
                    setTimeLeft(60);
                    setCombo(0);
                    setGameState('playing');
                    initializeGame();
                  }}>
                    Play Again
                  </Button>
                  <Button variant="outline" onClick={onBack} className="w-full">
                    Back to Games
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

export default AirDropChallenge;

