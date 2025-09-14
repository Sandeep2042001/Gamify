import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Play, Star, Trophy, Clock } from 'lucide-react';
import '../App.css';

const GameCard = ({ game, userProgress, onPlayGame, className = '' }) => {
  const getDifficultyColor = (level) => {
    switch (level) {
      case 1: return 'bg-green-100 text-green-800 border-green-200';
      case 2: return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 3: return 'bg-orange-100 text-orange-800 border-orange-200';
      case 4: return 'bg-red-100 text-red-800 border-red-200';
      case 5: return 'bg-purple-100 text-purple-800 border-purple-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getDifficultyText = (level) => {
    switch (level) {
      case 1: return 'Beginner';
      case 2: return 'Easy';
      case 3: return 'Medium';
      case 4: return 'Hard';
      case 5: return 'Expert';
      default: return 'Unknown';
    }
  };

  const getCategoryIcon = (category) => {
    switch (category?.toLowerCase()) {
      case 'puzzle': return '🧩';
      case 'action': return '⚡';
      case 'adventure': return '🗺️';
      case 'memory': return '🧠';
      case 'racing': return '🏎️';
      case 'strategy': return '♟️';
      case 'simulation': return '🔬';
      case 'creative': return '🎨';
      default: return '🎮';
    }
  };

  const progress = userProgress || {
    level: 1,
    high_score: 0,
    times_played: 0,
    completion_percentage: 0
  };

  return (
    <Card className={`game-card ${className}`} onClick={() => onPlayGame(game)}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-2xl">{getCategoryIcon(game.category)}</span>
            <div>
              <CardTitle className="text-lg leading-tight">{game.name}</CardTitle>
              <div className="flex items-center space-x-2 mt-1">
                <Badge 
                  variant="outline" 
                  className={`text-xs ${getDifficultyColor(game.difficulty_level)}`}
                >
                  {getDifficultyText(game.difficulty_level)}
                </Badge>
                <Badge variant="secondary" className="text-xs capitalize">
                  {game.category}
                </Badge>
              </div>
            </div>
          </div>
          {progress.times_played > 0 && (
            <div className="flex items-center space-x-1 text-yellow-500">
              <Star className="h-4 w-4 fill-current" />
              <span className="text-xs font-medium">{progress.completion_percentage}%</span>
            </div>
          )}
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        <CardDescription className="text-sm mb-4 line-clamp-2">
          {game.description}
        </CardDescription>

        {/* Progress Stats */}
        {progress.times_played > 0 && (
          <div className="grid grid-cols-3 gap-2 mb-4 text-xs">
            <div className="flex items-center space-x-1 text-muted-foreground">
              <Trophy className="h-3 w-3" />
              <span>{progress.high_score}</span>
            </div>
            <div className="flex items-center space-x-1 text-muted-foreground">
              <Play className="h-3 w-3" />
              <span>{progress.times_played}</span>
            </div>
            <div className="flex items-center space-x-1 text-muted-foreground">
              <Clock className="h-3 w-3" />
              <span>Lv.{progress.level}</span>
            </div>
          </div>
        )}

        {/* Progress Bar */}
        {progress.times_played > 0 && (
          <div className="mb-4">
            <div className="flex justify-between text-xs text-muted-foreground mb-1">
              <span>Progress</span>
              <span>{Math.round(progress.completion_percentage)}%</span>
            </div>
            <div className="w-full bg-muted rounded-full h-2">
              <div 
                className="bg-primary rounded-full h-2 transition-all duration-300"
                style={{ width: `${Math.min(progress.completion_percentage, 100)}%` }}
              />
            </div>
          </div>
        )}

        <Button 
          className="w-full bg-primary hover:bg-primary/90 transition-all duration-200 hover:scale-105"
          onClick={(e) => {
            e.stopPropagation();
            onPlayGame(game);
          }}
        >
          <Play className="h-4 w-4 mr-2" />
          {progress.times_played > 0 ? 'Continue Playing' : 'Start Game'}
        </Button>
      </CardContent>
    </Card>
  );
};

export default GameCard;

