from main import app
from src.models.user import db, Game

with app.app_context():
    db.drop_all()
    db.create_all()

    # Initialize default games if they don't exist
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


