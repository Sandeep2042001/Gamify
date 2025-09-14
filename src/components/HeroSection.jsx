import React from 'react';
import { Button } from './ui/button';
import { Play, Users, Trophy, BookOpen } from 'lucide-react';

const HeroSection = ({ onGetStarted, user }) => {
  const stats = [
    { icon: Users, label: 'Active Players', value: '10,000+' },
    { icon: BookOpen, label: 'Math Formulas', value: '500+' },
    { icon: Trophy, label: 'Games Available', value: '12+' },
  ];

  return (
    <section className="relative bg-gradient-to-br from-primary/10 via-background to-secondary/10 py-20 overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          {/* Hero Content */}
          <div className="mb-12">
            <h1 className="text-5xl md:text-6xl font-bold text-foreground mb-6 leading-tight">
              Learn Math Formulas Through
              <span className="text-primary block">Fun Games!</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto leading-relaxed">
              Transform complex mathematical formulas into exciting adventures. 
              Master algebra, geometry, and calculus through interactive gameplay 
              designed for all skill levels.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button 
                size="lg" 
                onClick={onGetStarted}
                className="text-lg px-8 py-3 bg-primary hover:bg-primary/90"
              >
                <Play className="mr-2 h-5 w-5" />
                {user ? 'Continue Learning' : 'Get Started Free'}
              </Button>
              
              {!user && (
                <Button 
                  variant="outline" 
                  size="lg"
                  className="text-lg px-8 py-3"
                >
                  Watch Demo
                </Button>
              )}
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-2xl mx-auto">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-primary/10 rounded-full mb-3">
                  <stat.icon className="h-6 w-6 text-primary" />
                </div>
                <div className="text-2xl font-bold text-foreground mb-1">
                  {stat.value}
                </div>
                <div className="text-sm text-muted-foreground">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;