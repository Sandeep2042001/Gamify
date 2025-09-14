import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { ArrowLeft, Target, Star, Trophy } from 'lucide-react';

const BubbleShooter = ({ onBack, onGameComplete }) => {
  const canvasRef = useRef(null);
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [lives, setLives] = useState(3);
  const [gameState, setGameState] = useState('playing'); // playing, paused, gameOver, completed
  const [currentFormula, setCurrentFormula] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [hintFormula, setHintFormula] = useState(null);
  const [gameData, setGameData] = useState({
    bubbles: [],
    shooter: { x: 400, y: 550, angle: 0 },
    projectile: null,
    formulas: []
  });

  // Math formulas for different levels
  const mathFormulas = [
    // Level 1 - Basic Algebra
    { formula: 'x + 5 = 10', answer: 'x = 5', color: '#FF6B6B' },
    { formula: '2x = 8', answer: 'x = 4', color: '#4ECDC4' },
    { formula: 'x - 3 = 7', answer: 'x = 10', color: '#45B7D1' },
    { formula: '3x + 2 = 11', answer: 'x = 3', color: '#96CEB4' },
    { formula: 'x/2 = 6', answer: 'x = 12', color: '#FFEAA7' },
    
    // Level 2 - Quadratic
    { formula: 'x² = 16', answer: 'x = ±4', color: '#DDA0DD' },
    { formula: 'x² + 5x + 6 = 0', answer: 'x = -2, -3', color: '#98D8C8' },
    { formula: '2x² - 8 = 0', answer: 'x = ±2', color: '#F7DC6F' },
    
    // Level 3 - Geometry
    { formula: 'A = πr²', answer: 'Area of Circle', color: '#BB8FCE' },
    { formula: 'c² = a² + b²', answer: 'Pythagorean', color: '#85C1E9' },
    { formula: 'V = 4/3πr³', answer: 'Sphere Volume', color: '#F8C471' }
  ];

  const initializeGame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const bubbles = [];
    const rows = 8;
    const cols = 15;
    const bubbleRadius = 25;
    
    // Create bubble grid with formulas
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        if (Math.random() > 0.3) { // 70% chance of bubble
          const formula = mathFormulas[Math.floor(Math.random() * mathFormulas.length)];
          bubbles.push({
            x: col * (bubbleRadius * 2) + (row % 2) * bubbleRadius + bubbleRadius,
            y: row * (bubbleRadius * 1.8) + bubbleRadius,
            radius: bubbleRadius,
            formula: formula.formula,
            answer: formula.answer,
            color: formula.color,
            id: `${row}-${col}`
          });
        }
      }
    }

    setGameData(prev => ({
      ...prev,
      bubbles,
      formulas: mathFormulas
    }));
  }, []);

  const drawGame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw background
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#667eea');
    gradient.addColorStop(1, '#764ba2');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw bubbles
    gameData.bubbles.forEach(bubble => {
      ctx.beginPath();
      ctx.arc(bubble.x, bubble.y, bubble.radius, 0, Math.PI * 2);
      ctx.fillStyle = bubble.color;
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Draw formula text
      ctx.fillStyle = '#000';
      ctx.font = '12px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(bubble.formula, bubble.x, bubble.y + 4);
    });

    // Draw shooter
    const shooter = gameData.shooter;
    ctx.save();
    ctx.translate(shooter.x, shooter.y);
    ctx.rotate(shooter.angle);
    
    // Shooter body
    ctx.fillStyle = '#FFD700';
    ctx.fillRect(-15, -10, 30, 20);
    
    // Shooter barrel
    ctx.fillStyle = '#FFA500';
    ctx.fillRect(15, -5, 30, 10);
    
    ctx.restore();

    // Draw projectile
    if (gameData.projectile) {
      const proj = gameData.projectile;
      ctx.beginPath();
      ctx.arc(proj.x, proj.y, 20, 0, Math.PI * 2);
      ctx.fillStyle = proj.color;
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();
      
      ctx.fillStyle = '#000';
      ctx.font = '10px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(proj.formula, proj.x, proj.y + 3);
    }

    // Draw aim line
    if (gameState === 'playing') {
      ctx.beginPath();
      ctx.moveTo(shooter.x, shooter.y);
      ctx.lineTo(
        shooter.x + Math.cos(shooter.angle) * 100,
        shooter.y + Math.sin(shooter.angle) * 100
      );
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }, [gameData, gameState]);

  const updateGame = useCallback(() => {
    if (gameState !== 'playing' || !gameData.projectile) return;

    const proj = gameData.projectile;
    const newX = proj.x + proj.vx;
    const newY = proj.y + proj.vy;

    // Check wall collisions
    if (newX <= 20 || newX >= 780) {
      proj.vx = -proj.vx;
    }

    // Check ceiling collision
    if (newY <= 20) {
      // Add bubble to grid
      const newBubble = {
        x: Math.max(25, Math.min(775, newX)),
        y: 25,
        radius: 20,
        formula: proj.formula,
        answer: proj.answer,
        color: proj.color,
        id: `new-${Date.now()}`
      };

      setGameData(prev => ({
        ...prev,
        bubbles: [...prev.bubbles, newBubble],
        projectile: null
      }));
      return;
    }

    // Check bubble collisions
    let collision = false;
    let matchedBubble = null;
    
    gameData.bubbles.forEach(bubble => {
      const dx = newX - bubble.x;
      const dy = newY - bubble.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < (bubble.radius + 20)) { // Collision detected
        collision = true;
        
        // Check if formulas match (improved matching logic)
        const isMatch = bubble.formula === proj.formula || 
                       bubble.answer === proj.answer ||
                       (bubble.formula.includes('x') && proj.answer.includes('x')) ||
                       (bubble.answer.includes('x') && proj.formula.includes('x'));
        
        if (isMatch) {
          matchedBubble = bubble;
        }
      }
    });

    if (collision) {
      if (matchedBubble) {
        // Match found! Remove bubble and award points
        setGameData(prev => ({
          ...prev,
          bubbles: prev.bubbles.filter(b => b.id !== matchedBubble.id),
          projectile: null
        }));
        setScore(prev => prev + 100);
      } else {
        // No match, add projectile as new bubble
        const closestBubble = gameData.bubbles.reduce((closest, bubble) => {
          const dx = newX - bubble.x;
          const dy = newY - bubble.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          return distance < (closest ? Math.sqrt((newX - closest.x) ** 2 + (newY - closest.y) ** 2) : Infinity) ? bubble : closest;
        }, null);

        if (closestBubble) {
          const dx = newX - closestBubble.x;
          const dy = newY - closestBubble.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          const newBubble = {
            x: closestBubble.x + (dx / distance) * 45,
            y: closestBubble.y + (dy / distance) * 45,
            radius: 20,
            formula: proj.formula,
            answer: proj.answer,
            color: proj.color,
            id: `new-${Date.now()}`
          };

          setGameData(prev => ({
            ...prev,
            bubbles: [...prev.bubbles, newBubble],
            projectile: null
          }));
        } else {
          setGameData(prev => ({
            ...prev,
            projectile: null
          }));
        }
      }
      return;
    }

    if (!collision) {
      setGameData(prev => ({
        ...prev,
        projectile: { ...proj, x: newX, y: newY }
      }));
    }
  }, [gameData, gameState]);

  const shootBubble = useCallback((mouseX, mouseY) => {
    if (gameState !== 'playing' || gameData.projectile) return;

    const shooter = gameData.shooter;
    const dx = mouseX - shooter.x;
    const dy = mouseY - shooter.y;
    const angle = Math.atan2(dy, dx);
    
    const speed = 8;
    const formula = mathFormulas[Math.floor(Math.random() * mathFormulas.length)];
    
    setGameData(prev => ({
      ...prev,
      shooter: { ...prev.shooter, angle },
      projectile: {
        x: shooter.x,
        y: shooter.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        formula: formula.formula,
        answer: formula.answer,
        color: formula.color
      }
    }));
  }, [gameData, gameState]);

  const handleCanvasClick = (event) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const mouseX = event.clientX - rect.left;
    const mouseY = event.clientY - rect.top;
    shootBubble(mouseX, mouseY);
  };

  const handleCanvasMouseMove = (event) => {
    if (gameState !== 'playing') return;
    
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const mouseX = event.clientX - rect.left;
    const mouseY = event.clientY - rect.top;
    
    const shooter = gameData.shooter;
    const dx = mouseX - shooter.x;
    const dy = mouseY - shooter.y;
    const angle = Math.atan2(dy, dx);
    
    setGameData(prev => ({
      ...prev,
      shooter: { ...prev.shooter, angle }
    }));
  };

  useEffect(() => {
    initializeGame();
  }, [initializeGame]);

  useEffect(() => {
    const gameLoop = setInterval(() => {
      updateGame();
      drawGame();
    }, 1000 / 60); // 60 FPS

    return () => clearInterval(gameLoop);
  }, [updateGame, drawGame]);

  // Check win condition
  useEffect(() => {
    if (gameData.bubbles.length === 0 && gameState === 'playing') {
      setGameState('completed');
      onGameComplete && onGameComplete({ score, level });
    }
  }, [gameData.bubbles.length, gameState, score, level, onGameComplete]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 p-4">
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
              <span className="font-bold">Lives: {lives}</span>
            </div>
          </div>
        </div>

        {/* Game Canvas */}
        <Card className="mb-4">
          <CardHeader>
            <CardTitle className="text-center">Formula Bubble Shooter</CardTitle>
            <p className="text-center text-muted-foreground">
              Match formulas with their answers to clear bubbles!
            </p>
          </CardHeader>
          <CardContent className="p-0">
            <canvas
              ref={canvasRef}
              width={800}
              height={600}
              className="w-full border rounded-b-lg cursor-crosshair"
              onClick={handleCanvasClick}
              onMouseMove={handleCanvasMouseMove}
            />
          </CardContent>
        </Card>

        {/* Instructions and Hint */}
        <Card>
          <CardContent className="p-4">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="font-bold mb-2">How to Play:</h3>
                <ul className="text-sm space-y-1 text-muted-foreground">
                  <li>• Aim with your mouse and click to shoot formula bubbles</li>
                  <li>• Match formulas with their correct answers to clear bubbles</li>
                  <li>• Clear all bubbles to advance to the next level</li>
                  <li>• Learn math formulas while having fun!</li>
                </ul>
              </div>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => {
                  const randomBubble = gameData.bubbles[Math.floor(Math.random() * gameData.bubbles.length)];
                  if (randomBubble) {
                    setHintFormula(randomBubble);
                    setShowHint(true);
                    setTimeout(() => setShowHint(false), 3000);
                  }
                }}
                className="ml-4"
              >
                💡 Get Hint
              </Button>
            </div>
            
            {showHint && hintFormula && (
              <div className="bg-yellow-100 border border-yellow-300 rounded-lg p-3 mb-4">
                <h4 className="font-bold text-yellow-800 mb-1">Hint:</h4>
                <p className="text-sm text-yellow-700">
                  Formula: <span className="font-mono">{hintFormula.formula}</span>
                  <br />
                  Answer: <span className="font-mono">{hintFormula.answer}</span>
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Game Over Modal */}
        {gameState === 'completed' && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <Card className="w-96">
              <CardHeader>
                <CardTitle className="text-center text-green-600">Level Complete!</CardTitle>
              </CardHeader>
              <CardContent className="text-center space-y-4">
                <div className="text-2xl font-bold">Final Score: {score}</div>
                <div className="space-y-2">
                  <Button onClick={() => {
                    setLevel(prev => prev + 1);
                    setGameState('playing');
                    initializeGame();
                  }}>
                    Next Level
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

export default BubbleShooter;


