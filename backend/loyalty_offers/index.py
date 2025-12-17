import json
import os
from datetime import datetime

# User tiers and benefits
TIER_DISCOUNTS = {
    'Bronze': 5,
    'Silver': 10,
    'Gold': 15,
    'Platinum': 20
}

BIRTHDAY_BONUS = 5

# Mock user database
MOCK_USERS = {
    'USER_123': {
        'id': 'USER_123',
        'name': 'Priya Sharma',
        'tier': 'Silver',
        'tierPoints': 2500,
        'birthdayMonth': 12,  # December
        'email': 'priya.sharma@email.com'
    },
    'USER_456': {
        'id': 'USER_456',
        'name': 'Rahul Verma',
        'tier': 'Gold',
        'tierPoints': 5500,
        'birthdayMonth': 6,  # June
        'email': 'rahul.verma@email.com'
    }
}

def handler(event, context):
    """Loyalty and offers Lambda - calculates discounts based on user tier and context"""
    try:
        if event.get('httpMethod') == 'OPTIONS':
            return cors_response(200, {})
        
        body = json.loads(event.get('body', '{}')) if event.get('body') else {}
        query_params = event.get('queryStringParameters', {}) or {}
        
        user_id = body.get('userId') or query_params.get('userId') or 'USER_123'
        original_price = float(body.get('price') or query_params.get('price') or 5000)
        product_name = body.get('productName') or query_params.get('productName') or 'Selected Item'
        
        # Get user data
        user = MOCK_USERS.get(user_id, MOCK_USERS['USER_123'])
        
        # Calculate tier discount
        tier = user.get('tier', 'Bronze')
        tier_discount = TIER_DISCOUNTS.get(tier, 5)
        
        # Check birthday bonus
        current_month = datetime.now().month
        is_birthday_month = user.get('birthdayMonth') == current_month
        birthday_discount = BIRTHDAY_BONUS if is_birthday_month else 0
        
        # Total discount
        total_discount_percent = tier_discount + birthday_discount
        discount_amount = round(original_price * (total_discount_percent / 100), 2)
        final_price = round(original_price - discount_amount, 2)
        
        # Build offer response
        offer = {
            'userId': user_id,
            'userName': user.get('name', 'Valued Customer'),
            'tier': tier,
            'tierPoints': user.get('tierPoints', 0),
            'isBirthdayMonth': is_birthday_month,
            'discounts': {
                'tierDiscount': tier_discount,
                'birthdayBonus': birthday_discount,
                'totalDiscount': total_discount_percent
            },
            'priceBreakdown': {
                'originalPrice': original_price,
                'discountAmount': discount_amount,
                'finalPrice': final_price
            },
            'message': generate_offer_message(user, tier_discount, birthday_discount, final_price)
        }
        
        return cors_response(200, offer)
        
    except Exception as e:
        print(f"Error: {str(e)}")
        return cors_response(500, {'error': str(e)})

def generate_offer_message(user, tier_discount, birthday_bonus, final_price):
    """Generate a personalized offer message"""
    name = user.get('name', 'there').split()[0]
    tier = user.get('tier', 'Bronze')
    
    if birthday_bonus > 0:
        return f"Great news, {name}! 🎂 Since you're a {tier} member AND it's your birthday month, " \
               f"I can apply a special {tier_discount + birthday_bonus}% discount! " \
               f"Your new price is ₹{final_price:,.0f}. Shall I lock that in for you?"
    else:
        return f"As a valued {tier} member, {name}, you get {tier_discount}% off! " \
               f"That brings your price down to ₹{final_price:,.0f}. Would you like to proceed?"

def cors_response(status_code, body):
    return {
        'statusCode': status_code,
        'headers': {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Headers': 'Content-Type',
            'Access-Control-Allow-Methods': 'GET,POST,OPTIONS'
        },
        'body': json.dumps(body)
    }
