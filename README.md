# Math Game Hub

A full-stack web application that makes learning math formulas fun through interactive games.

## Features

- 🎮 Interactive math games (Bubble Shooter, Puzzle Assembly, Air Drop Challenge)
- 👤 User authentication and progress tracking
- 🏆 Leaderboards and achievements
- 📱 Responsive design
- 🎯 Multiple difficulty levels

## Tech Stack

### Frontend
- React 18
- Vite
- Tailwind CSS
- Lucide React (icons)

### Backend
- Flask
- SQLAlchemy
- SQLite database

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- Python 3.8 or higher
- pip (Python package manager)

### Backend Setup

1. Install Python dependencies:
```bash
pip install -r requirements.txt
```

2. Initialize the database:
```bash
python recreate_db.py
```

3. Start the Flask server:
```bash
python main.py
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Install Node.js dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

### Production Build

To build the frontend for production:
```bash
npm run build
```

The built files will be in the `static` directory, which the Flask server will serve.

## Project Structure

```
├── src/
│   ├── components/          # React components
│   │   ├── ui/             # Reusable UI components
│   │   ├── Header.jsx
│   │   ├── HeroSection.jsx
│   │   ├── GameCard.jsx
│   │   └── AuthModal.jsx
│   ├── games/              # Game components
│   │   ├── BubbleShooter.jsx
│   │   ├── PuzzleAssembly.jsx
│   │   └── AirDropChallenge.jsx
│   ├── lib/                # Utility functions
│   ├── models/             # Database models
│   ├── routes/             # Flask routes
│   ├── App.jsx
│   ├── App.css
│   ├── main.jsx
│   └── index.css
├── static/                 # Built frontend files
├── database/               # SQLite database
├── main.py                 # Flask application
├── requirements.txt        # Python dependencies
├── package.json           # Node.js dependencies
└── vite.config.js         # Vite configuration
```

## Usage

1. Start both the backend and frontend servers
2. Open your browser and go to `http://localhost:3000`
3. Register a new account or login
4. Choose a game and start playing!
5. Track your progress and compete on leaderboards

## Development

The frontend development server includes hot reloading and proxies API requests to the Flask backend. Both servers need to be running for full functionality.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.