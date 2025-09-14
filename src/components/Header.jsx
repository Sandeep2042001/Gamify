import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { User, LogOut, Menu, X } from 'lucide-react';
// import logoImage from '../assets/logo.png';
import '../App.css';

const Header = ({ user, onLogin, onLogout, onShowAuth }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="bg-white/95 backdrop-blur-sm border-b border-border sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center space-x-3">
            <div className="h-12 w-12 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">M</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-primary">Math Game Hub</h1>
              <p className="text-sm text-muted-foreground">Learn Formulas Through Fun</p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6">
            <a href="#home" className="text-foreground hover:text-primary transition-colors">
              Home
            </a>
            <a href="#games" className="text-foreground hover:text-primary transition-colors">
              Games
            </a>
            <a href="#leaderboard" className="text-foreground hover:text-primary transition-colors">
              Leaderboard
            </a>
            <a href="#about" className="text-foreground hover:text-primary transition-colors">
              About
            </a>
          </nav>

          {/* User Actions */}
          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2 bg-secondary/20 px-3 py-2 rounded-lg">
                  <User className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium">{user.username}</span>
                  <span className="text-xs text-muted-foreground">
                    Score: {user.total_score || 0}
                  </span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onLogout}
                  className="flex items-center space-x-2"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </Button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  onClick={() => onShowAuth('login')}
                  className="pulse-glow"
                >
                  Login
                </Button>
                <Button
                  onClick={() => onShowAuth('register')}
                  className="bg-primary hover:bg-primary/90"
                >
                  Sign Up
                </Button>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden mt-4 pb-4 border-t border-border pt-4">
            <nav className="flex flex-col space-y-3 mb-4">
              <a href="#home" className="text-foreground hover:text-primary transition-colors">
                Home
              </a>
              <a href="#games" className="text-foreground hover:text-primary transition-colors">
                Games
              </a>
              <a href="#leaderboard" className="text-foreground hover:text-primary transition-colors">
                Leaderboard
              </a>
              <a href="#about" className="text-foreground hover:text-primary transition-colors">
                About
              </a>
            </nav>
            
            {user ? (
              <div className="flex flex-col space-y-3">
                <div className="flex items-center space-x-2 bg-secondary/20 px-3 py-2 rounded-lg">
                  <User className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium">{user.username}</span>
                  <span className="text-xs text-muted-foreground">
                    Score: {user.total_score || 0}
                  </span>
                </div>
                <Button
                  variant="outline"
                  onClick={onLogout}
                  className="flex items-center justify-center space-x-2"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </Button>
              </div>
            ) : (
              <div className="flex flex-col space-y-2">
                <Button
                  variant="outline"
                  onClick={() => onShowAuth('login')}
                  className="w-full"
                >
                  Login
                </Button>
                <Button
                  onClick={() => onShowAuth('register')}
                  className="w-full bg-primary hover:bg-primary/90"
                >
                  Sign Up
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;

