import React, { useState, useEffect } from 'react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { ArrowLeft, Star, Trophy, CheckCircle, RotateCcw } from 'lucide-react';

const PuzzleAssembly = ({ onBack, onGameComplete }) => {
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [currentPuzzle, setCurrentPuzzle] = useState(null);
  const [draggedPiece, setDraggedPiece] = useState(null);
  const [completedPuzzles, setCompletedPuzzles] = useState(0);
  const [gameState, setGameState] = useState('playing');

  // Math formula puzzles
  const puzzles = [
    {
      id: 1,
      title: "Quadratic Formula",
      formula: "x = (-b ± √(b² - 4ac)) / 2a",
      pieces: [
        { id: 'p1', content: 'x =', position: 0, placed: false },
        { id: 'p2', content: '(-b ±', position: 1, placed: false },
        { id: 'p3', content: '√(b² - 4ac))', position: 2, placed: false },
        { id: 'p4', content: '/ 2a', position: 3, placed: false }
      ],
      description: "Solve quadratic equations ax² + bx + c = 0"
    },
    {
      id: 2,
      title: "Pythagorean Theorem",
      formula: "a² + b² = c²",
      pieces: [
        { id: 'p1', content: 'a²', position: 0, placed: false },
        { id: 'p2', content: '+', position: 1, placed: false },
        { id: 'p3', content: 'b²', position: 2, placed: false },
        { id: 'p4', content: '=', position: 3, placed: false },
        { id: 'p5', content: 'c²', position: 4, placed: false }
      ],
      description: "Relationship between sides of a right triangle"
    },
    {
      id: 3,
      title: "Area of Circle",
      formula: "A = πr²",
      pieces: [
        { id: 'p1', content: 'A', position: 0, placed: false },
        { id: 'p2', content: '=', position: 1, placed: false },
        { id: 'p3', content: 'π', position: 2, placed: false },
        { id: 'p4', content: 'r²', position: 3, placed: false }
      ],
      description: "Calculate the area of a circle"
    },
    {
      id: 4,
      title: "Distance Formula",
      formula: "d = √((x₂-x₁)² + (y₂-y₁)²)",
      pieces: [
        { id: 'p1', content: 'd =', position: 0, placed: false },
        { id: 'p2', content: '√((x₂-x₁)²', position: 1, placed: false },
        { id: 'p3', content: '+', position: 2, placed: false },
        { id: 'p4', content: '(y₂-y₁)²)', position: 3, placed: false }
      ],
      description: "Distance between two points in coordinate plane"
    },
    {
      id: 5,
      title: "Slope Formula",
      formula: "m = (y₂-y₁)/(x₂-x₁)",
      pieces: [
        { id: 'p1', content: 'm =', position: 0, placed: false },
        { id: 'p2', content: '(y₂-y₁)', position: 1, placed: false },
        { id: 'p3', content: '/', position: 2, placed: false },
        { id: 'p4', content: '(x₂-x₁)', position: 3, placed: false }
      ],
      description: "Calculate the slope of a line"
    }
  ];

  const initializePuzzle = () => {
    const puzzle = puzzles[level - 1] || puzzles[0];
    const shuffledPieces = [...puzzle.pieces]
      .map(piece => ({ ...piece, placed: false }))
      .sort(() => Math.random() - 0.5);
    
    setCurrentPuzzle({
      ...puzzle,
      pieces: shuffledPieces,
      slots: puzzle.pieces.map(p => ({ ...p, filled: false, content: '' }))
    });
  };

  const handleDragStart = (e, piece) => {
    setDraggedPiece(piece);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e, slotIndex) => {
    e.preventDefault();
    if (!draggedPiece) return;

    const newPuzzle = { ...currentPuzzle };
    
    // Check if the piece belongs to this slot
    if (draggedPiece.position === slotIndex) {
      // Correct placement
      newPuzzle.slots[slotIndex] = {
        ...newPuzzle.slots[slotIndex],
        filled: true,
        content: draggedPiece.content
      };
      
      newPuzzle.pieces = newPuzzle.pieces.map(p => 
        p.id === draggedPiece.id ? { ...p, placed: true } : p
      );

      setScore(prev => prev + 50);
      setCurrentPuzzle(newPuzzle);
      
      // Check if puzzle is complete
      const allPlaced = newPuzzle.pieces.every(p => p.placed);
      if (allPlaced) {
        setTimeout(() => {
          setScore(prev => prev + 200); // Bonus for completion
          setCompletedPuzzles(prev => prev + 1);
          
          if (level < puzzles.length) {
            setLevel(prev => prev + 1);
            setTimeout(initializePuzzle, 1000);
          } else {
            setGameState('completed');
            onGameComplete && onGameComplete({ score: score + 200, level });
          }
        }, 500);
      }
    } else {
      // Wrong placement - small penalty
      setScore(prev => Math.max(0, prev - 10));
    }
    
    setDraggedPiece(null);
  };

  const resetPuzzle = () => {
    initializePuzzle();
    setScore(prev => Math.max(0, prev - 25));
  };

  const getSlotColor = (slot, index) => {
    if (slot.filled) return 'bg-green-100 border-green-400';
    return 'bg-gray-100 border-gray-300 border-dashed';
  };

  const getPieceColor = (piece) => {
    if (piece.placed) return 'bg-gray-300 text-gray-500 cursor-not-allowed';
    return 'bg-blue-100 border-blue-400 hover:bg-blue-200 cursor-grab active:cursor-grabbing';
  };

  useEffect(() => {
    initializePuzzle();
  }, []);

  if (!currentPuzzle) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 via-teal-900 to-blue-900 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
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
              <CheckCircle className="h-5 w-5 text-green-400" />
              <span className="font-bold">Completed: {completedPuzzles}</span>
            </div>
          </div>
        </div>

        {/* Game Area */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Puzzle Assembly Area */}
          <Card className="h-fit">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>{currentPuzzle.title}</CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={resetPuzzle}
                  className="flex items-center space-x-2"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Reset</span>
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">
                {currentPuzzle.description}
              </p>
            </CardHeader>
            <CardContent>
              {/* Formula Slots */}
              <div className="mb-6">
                <h3 className="font-semibold mb-3">Assemble the Formula:</h3>
                <div className="flex flex-wrap gap-2 p-4 bg-gray-50 rounded-lg min-h-[80px] items-center">
                  {currentPuzzle.slots.map((slot, index) => (
                    <div
                      key={index}
                      className={`min-w-[80px] h-12 border-2 rounded-lg flex items-center justify-center text-lg font-mono ${getSlotColor(slot, index)}`}
                      onDragOver={handleDragOver}
                      onDrop={(e) => handleDrop(e, index)}
                    >
                      {slot.content || `Slot ${index + 1}`}
                    </div>
                  ))}
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mb-4">
                <div className="flex justify-between text-sm text-muted-foreground mb-1">
                  <span>Progress</span>
                  <span>{currentPuzzle.pieces.filter(p => p.placed).length}/{currentPuzzle.pieces.length}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-green-500 h-2 rounded-full transition-all duration-300"
                    style={{ 
                      width: `${(currentPuzzle.pieces.filter(p => p.placed).length / currentPuzzle.pieces.length) * 100}%` 
                    }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Puzzle Pieces */}
          <Card>
            <CardHeader>
              <CardTitle>Formula Pieces</CardTitle>
              <p className="text-sm text-muted-foreground">
                Drag pieces to the correct slots to complete the formula
              </p>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3">
                {currentPuzzle.pieces.map((piece) => (
                  <div
                    key={piece.id}
                    draggable={!piece.placed}
                    onDragStart={(e) => handleDragStart(e, piece)}
                    className={`p-4 border-2 rounded-lg text-center font-mono text-lg transition-all ${getPieceColor(piece)}`}
                  >
                    {piece.content}
                  </div>
                ))}
              </div>

              {/* Hint Section */}
              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <h4 className="font-semibold text-blue-800 mb-2">💡 Hint:</h4>
                <p className="text-sm text-blue-700">
                  {currentPuzzle.description}
                </p>
                <p className="text-xs text-blue-600 mt-2">
                  Complete formula: <code className="bg-blue-100 px-1 rounded">{currentPuzzle.formula}</code>
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Instructions */}
        <Card className="mt-6">
          <CardContent className="p-4">
            <h3 className="font-bold mb-2">How to Play:</h3>
            <ul className="text-sm space-y-1 text-muted-foreground">
              <li>• Drag formula pieces from the right panel to the correct slots on the left</li>
              <li>• Each piece has a specific position in the formula</li>
              <li>• Complete the formula to earn points and advance to the next level</li>
              <li>• Use the hint section to understand what each formula represents</li>
            </ul>
          </CardContent>
        </Card>

        {/* Game Complete Modal */}
        {gameState === 'completed' && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <Card className="w-96">
              <CardHeader>
                <CardTitle className="text-center text-green-600">All Puzzles Complete!</CardTitle>
              </CardHeader>
              <CardContent className="text-center space-y-4">
                <div className="text-2xl font-bold">Final Score: {score}</div>
                <div className="text-lg">Puzzles Completed: {completedPuzzles}</div>
                <div className="space-y-2">
                  <Button onClick={() => {
                    setLevel(1);
                    setCompletedPuzzles(0);
                    setScore(0);
                    setGameState('playing');
                    initializePuzzle();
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

export default PuzzleAssembly;

