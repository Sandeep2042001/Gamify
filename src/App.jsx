import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import HeroSection from './components/HeroSection';
import GameCard from './components/GameCard';
import AuthModal from './components/AuthModal';
import BubbleShooter from './games/BubbleShooter';
import PuzzleAssembly from './games/PuzzleAssembly';
import AirDropChallenge from './games/AirDropChallenge';
import { Button } from './components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Badge } from './components/ui/badge';
import { Gamepad2, Trophy, Users, Star, Filter } from 'lucide-react';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [games, setGames] = useState([]);
  const [userProgress, setUserProgress] = useState({});
  const [authModal, setAuthModal] = useState({ isOpen: false, mode: 'login' });
  const [isLoading, setIsLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [currentGame, setCurrentGame] = useState(null);

  // Mock data for development
  const mockGames = [
    {
      id: 1,
      name: "Formula Bubble Shooter",
      description: "Shoot formula bubbles to match and eliminate groups. Learn basic algebraic equations while having fun!",
      category: "puzzle",
      difficulty_level: 1,
      component: BubbleShooter
    },
    {
      id: 2,
      name: "Formula Puzzle Assembly",
      description: "Drag and drop formula pieces to complete equations. Perfect for understanding formula structure.",
      category: "puzzle",
      difficulty_level: 2,
      component: PuzzleAssembly
    },
    {
      id: 3,
      name: "Air Drop Formula Challenge",
      description: "Catch falling formula components in correct order. Test your reflexes and math knowledge!",
      category: "action",
      difficulty_level: 1,
      component: AirDropChallenge
    },
    {
      id: 4,
      name: "Air Fire Formula Battles",
      description: "Shoot correct formula answers to defeat enemies. Epic math battles await!",
      category: "action",
      difficulty_level: 3
    },
    {
      id: 5,
      name: "Black Blaster Formula Puzzles",
      description: "Navigate through dark mazes using formula solutions as light. Adventure meets mathematics!",
      category: "adventure",
      difficulty_level: 4
    },
    {
      id: 6,
      name: "Memory Matrix Formulas",
      description: "Simon Says-style memory game with formula sequences. Boost your memory and math skills!",
      category: "memory",
      difficulty_level: 2
    },
    {
      id: 7,
      name: "Formula Racing Circuit",
      description: "Race car game where speed depends on formula accuracy. Fast-paced mathematical racing!",
      category: "racing",
      difficulty_level: 3
    },
    {
      id: 8,
      name: "Crystal Cave Formula Mining",
      description: "Mine crystals by solving formula equations. Discover treasures through mathematics!",
      category: "adventure",
      difficulty_level: 2
    },
    {
      id: 9,
      name: "Formula Tower Defense",
      description: "Build defensive towers using correct formula calculations. Strategy meets mathematics!",
      category: "strategy",
      difficulty_level: 4
    },
    {
      id: 10,
      name: "Space Formula Explorer",
      description: "Navigate spacecraft through asteroid fields using formulas. Explore the cosmos with math!",
      category: "adventure",
      difficulty_level: 5
    },
    {
      id: 11,
      name: "Formula Cooking Challenge",
      description: "Create recipes by mixing ingredients in correct proportions. Delicious mathematical cooking!",
      category: "simulation",
      difficulty_level: 2
    },
    {
      id: 12,
      name: "Musical Formula Symphony",
      description: "Create music by arranging formula components in rhythm. Harmonious mathematical melodies!",
      category: "creative",
      difficulty_level: 3
    }
  ];

  useEffect(() => {
    setGames(mockGames);
    // Check if user is already logged in
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const response = await fetch('/api/auth/check-auth', {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        if (data.authenticated) {
          setUser(data.user);
          loadUserProgress();
        }
      }
    } catch (error) {
      console.error('Auth check failed:', error);
    }
  };

  const loadUserProgress = async () => {
    try {
      const response = await fetch('/api/user/progress', {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        const progressMap = {};
        data.progress.forEach(p => {
          progressMap[p.game_id] = p;
        });
        setUserProgress(progressMap);
      }
    } catch (error) {
      console.error('Failed to load progress:', error);
    }
  };

  const handleAuth = async (formData) => {
    setIsLoading(true);
    try {
      const endpoint = authModal.mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(formData),
      });

      const data = await response.json();
      
      if (response.ok) {
        setUser(data.user);
        setAuthModal({ isOpen: false, mode: 'login' });
        if (authModal.mode === 'register') {
          // Show welcome message for new users
          alert('Welcome to Math Game Hub! Start playing to earn points and track your progress.');
        }
        loadUserProgress();
      } else {
        alert(data.error || 'Authentication failed');
      }
    } catch (error) {
      console.error('Auth error:', error);
      alert('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include'
      });
      setUser(null);
      setUserProgress({});
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const handlePlayGame = (game) => {
    if (!user) {
      setAuthModal({ isOpen: true, mode: 'login' });
      return;
    }
    
    if (game.component) {
      setCurrentGame(game);
    } else {
      // For games without components yet
      alert(`${game.name} is coming soon! Stay tuned for more amazing math games.`);
    }
  };

  const handleGameComplete = (gameResult) => {
    // Update user progress
    console.log('Game completed:', gameResult);
    // Here you would typically send the result to the backend
    setCurrentGame(null);
  };

  const handleBackToGames = () => {
    setCurrentGame(null);
  };

  const handleGetStarted = () => {
    if (user) {
      document.getElementById('games')?.scrollIntoView({ behavior: 'smooth' });
    } else {
      setAuthModal({ isOpen: true, mode: 'register' });
    }
  };

  // If a game is selected, render the game component
  if (currentGame && currentGame.component) {
    const GameComponent = currentGame.component;
    return (
      <GameComponent
        onBack={handleBackToGames}
        onGameComplete={handleGameComplete}
      />
    );
  }

  const categories = ['all', 'puzzle', 'action', 'adventure', 'memory', 'racing', 'strategy', 'simulation', 'creative'];
  
  const filteredGames = selectedCategory === 'all' 
    ? games 
    : games.filter(game => game.category === selectedCategory);

  return (
    <div className="min-h-screen bg-background">
      <Header 
        user={user}
        onLogout={handleLogout}
        onShowAuth={(mode) => setAuthModal({ isOpen: true, mode })}
      />

      <main>
        {/* Hero Section */}
        <HeroSection 
          user={user}
          onGetStarted={handleGetStarted}
        />

        {/* Games Section */}
        <section id="games" className="py-20 bg-background">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold text-foreground mb-4">
                Choose Your Math Adventure
              </h2>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                Explore our collection of interactive games designed to make learning math formulas fun and engaging.
              </p>
            </div>

            {/* Category Filter */}
            <div className="flex flex-wrap justify-center gap-2 mb-8">
              {categories.map(category => (
                <Button
                  key={category}
                  variant={selectedCategory === category ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(category)}
                  className="capitalize"
                >
                  {category === 'all' ? 'All Games' : category}
                </Button>
              ))}
            </div>

            {/* Games Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredGames.map(game => (
                <GameCard
                  key={game.id}
                  game={game}
                  userProgress={userProgress[game.id]}
                  onPlayGame={handlePlayGame}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold text-foreground mb-4">
                Why Choose Math Game Hub?
              </h2>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                Our platform combines education with entertainment to create the perfect learning experience.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <Card className="text-center hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                    <Gamepad2 className="h-8 w-8 text-primary" />
                  </div>
                  <CardTitle>Interactive Learning</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>
                    Learn through play with our engaging games that make complex formulas easy to understand and remember.
                  </CardDescription>
                </CardContent>
              </Card>

              <Card className="text-center hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="mx-auto w-16 h-16 bg-secondary/10 rounded-full flex items-center justify-center mb-4">
                    <Trophy className="h-8 w-8 text-secondary" />
                  </div>
                  <CardTitle>Progress Tracking</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>
                    Monitor your learning journey with detailed progress tracking, achievements, and personalized recommendations.
                  </CardDescription>
                </CardContent>
              </Card>

              <Card className="text-center hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="mx-auto w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mb-4">
                    <Users className="h-8 w-8 text-accent" />
                  </div>
                  <CardTitle>Community Learning</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>
                    Join thousands of learners, compete on leaderboards, and share your achievements with friends.
                  </CardDescription>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-foreground text-background py-12">
        <div className="container mx-auto px-4 text-center">
          <h3 className="text-2xl font-bold mb-4">Math Game Hub</h3>
          <p className="text-background/80 mb-6">
            Making mathematics fun, one game at a time.
          </p>
          <p className="text-background/60 text-sm">
            © 2025 Math Game Hub. All rights reserved.
          </p>
        </div>
      </footer>

      {/* Auth Modal */}
      <AuthModal
        isOpen={authModal.isOpen}
        mode={authModal.mode}
        onClose={() => setAuthModal({ isOpen: false, mode: 'login' })}
        onSubmit={handleAuth}
        isLoading={isLoading}
      />
    </div>
  );
}

export default App;
