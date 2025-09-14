import os
import sys
# DON'T CHANGE THIS !!!
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from flask import Flask, send_from_directory
from flask_cors import CORS
from src.models.user import db
from src.routes.user import user_bp
from src.routes.auth import auth_bp
from src.routes.games import games_bp

app = Flask(__name__, static_folder=os.path.join(os.path.dirname(__file__), 'static'))
app.config['SECRET_KEY'] = 'asdf#FGSgvasgf$5$WGT'

# Enable CORS for all routes
CORS(app, supports_credentials=True)

# Register blueprints
app.register_blueprint(user_bp, url_prefix='/api')
app.register_blueprint(auth_bp, url_prefix='/api/auth')
app.register_blueprint(games_bp, url_prefix='/api')

# Database configuration
app.config['SQLALCHEMY_DATABASE_URI'] = f"sqlite:///{os.path.join(os.path.dirname(__file__), 'database', 'app.db')}"
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db.init_app(app)

with app.app_context():
    db.create_all()
    
    # Initialize default games if they don't exist
    from src.models.user import Game
    if Game.query.count() == 0:
        default_games = [
            Game(name="Formula Bubble Shooter", description="Shoot formula bubbles to match and eliminate groups", category="puzzle", difficulty_level=1),
            Game(name="Formula Puzzle Assembly", description="Drag and drop formula pieces to complete equations", category="puzzle", difficulty_level=2),
            Game(name="Air Drop Formula Challenge", description="Catch falling formula components in correct order", category="action", difficulty_level=1),
            Game(name="Air Fire Formula Battles", description="Shoot correct formula answers to defeat enemies", category="action", difficulty_level=3),
            Game(name="Black Blaster Formula Puzzles", description="Navigate through dark mazes using formula solutions", category="adventure", difficulty_level=4),
            Game(name="Memory Matrix Formulas", description="Simon Says-style memory game with formula sequences", category="memory", difficulty_level=2),
            Game(name="Formula Racing Circuit", description="Race car game where speed depends on formula accuracy", category="racing", difficulty_level=3),
            Game(name="Crystal Cave Formula Mining", description="Mine crystals by solving formula equations", category="adventure", difficulty_level=2),
            Game(name="Formula Tower Defense", description="Build defensive towers using correct formula calculations", category="strategy", difficulty_level=4),
            Game(name="Space Formula Explorer", description="Navigate spacecraft through asteroid fields using formulas", category="adventure", difficulty_level=5),
            Game(name="Formula Cooking Challenge", description="Create recipes by mixing ingredients in correct proportions", category="simulation", difficulty_level=2),
            Game(name="Musical Formula Symphony", description="Create music by arranging formula components in rhythm", category="creative", difficulty_level=3)
        ]
        
        for game in default_games:
            db.session.add(game)
        db.session.commit()

@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def serve(path):
    static_folder_path = app.static_folder
    if static_folder_path is None:
            return "Static folder not configured", 404

    if path != "" and os.path.exists(os.path.join(static_folder_path, path)):
        return send_from_directory(static_folder_path, path)
    else:
        index_path = os.path.join(static_folder_path, 'index.html')
        if os.path.exists(index_path):
            return send_from_directory(static_folder_path, 'index.html')
        else:
            return "index.html not found", 404


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
