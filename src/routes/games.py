from flask import Blueprint, request, jsonify, session
from datetime import datetime
from src.models.user import db, Game, UserProgress, User

games_bp = Blueprint('games', __name__)

@games_bp.route('/games', methods=['GET'])
def get_games():
    try:
        games = Game.query.all()
        return jsonify({
            'games': [game.to_dict() for game in games]
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@games_bp.route('/games/<int:game_id>', methods=['GET'])
def get_game(game_id):
    try:
        game = Game.query.get_or_404(game_id)
        return jsonify({'game': game.to_dict()}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@games_bp.route('/games/<int:game_id>/score', methods=['POST'])
def submit_score(game_id):
    if 'user_id' not in session:
        return jsonify({'error': 'Not authenticated'}), 401
    
    try:
        data = request.get_json()
        if not data or 'score' not in data:
            return jsonify({'error': 'Score is required'}), 400
        
        score = int(data['score'])
        level = data.get('level', 1)
        completion_percentage = data.get('completion_percentage', 0.0)
        
        user_id = session['user_id']
        
        # Get or create user progress
        progress = UserProgress.query.filter_by(
            user_id=user_id, 
            game_id=game_id
        ).first()
        
        if not progress:
            progress = UserProgress(
                user_id=user_id,
                game_id=game_id,
                level=level,
                high_score=score,
                times_played=1,
                last_played=datetime.utcnow(),
                completion_percentage=completion_percentage
            )
            db.session.add(progress)
        else:
            # Update existing progress
            progress.times_played += 1
            progress.last_played = datetime.utcnow()
            progress.level = max(progress.level, level)
            progress.high_score = max(progress.high_score, score)
            progress.completion_percentage = max(progress.completion_percentage, completion_percentage)
        
        # Update user's total score and games played
        user = User.query.get(user_id)
        if user:
            user.total_score += score
            user.games_played += 1
        
        db.session.commit()
        
        return jsonify({
            'message': 'Score submitted successfully',
            'progress': progress.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@games_bp.route('/games/<int:game_id>/leaderboard', methods=['GET'])
def get_leaderboard(game_id):
    try:
        # Get top 10 scores for this game
        top_scores = db.session.query(
            UserProgress.high_score,
            User.username
        ).join(User).filter(
            UserProgress.game_id == game_id
        ).order_by(
            UserProgress.high_score.desc()
        ).limit(10).all()
        
        leaderboard = [
            {
                'username': username,
                'score': score,
                'rank': idx + 1
            }
            for idx, (score, username) in enumerate(top_scores)
        ]
        
        return jsonify({'leaderboard': leaderboard}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@games_bp.route('/user/progress', methods=['GET'])
def get_user_progress():
    if 'user_id' not in session:
        return jsonify({'error': 'Not authenticated'}), 401
    
    try:
        user_id = session['user_id']
        progress_records = UserProgress.query.filter_by(user_id=user_id).all()
        
        return jsonify({
            'progress': [progress.to_dict() for progress in progress_records]
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@games_bp.route('/user/progress/<int:game_id>', methods=['GET'])
def get_game_progress(game_id):
    if 'user_id' not in session:
        return jsonify({'error': 'Not authenticated'}), 401
    
    try:
        user_id = session['user_id']
        progress = UserProgress.query.filter_by(
            user_id=user_id, 
            game_id=game_id
        ).first()
        
        if not progress:
            return jsonify({
                'progress': {
                    'game_id': game_id,
                    'level': 1,
                    'high_score': 0,
                    'times_played': 0,
                    'completion_percentage': 0.0
                }
            }), 200
        
        return jsonify({'progress': progress.to_dict()}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

