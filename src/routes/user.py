from flask import Blueprint, request, jsonify, session
from src.models.user import db, User, UserProgress, UserAchievement

user_bp = Blueprint('user', __name__)

@user_bp.route('/user/profile', methods=['GET'])
def get_user_profile():
    if 'user_id' not in session:
        return jsonify({'error': 'Not authenticated'}), 401
    
    try:
        user = User.query.get(session['user_id'])
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        return jsonify({'user': user.to_dict()}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@user_bp.route('/user/progress', methods=['GET'])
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

@user_bp.route('/user/achievements', methods=['GET'])
def get_user_achievements():
    if 'user_id' not in session:
        return jsonify({'error': 'Not authenticated'}), 401
    
    try:
        user_id = session['user_id']
        achievements = UserAchievement.query.filter_by(user_id=user_id).all()
        
        return jsonify({
            'achievements': [achievement.to_dict() for achievement in achievements]
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
