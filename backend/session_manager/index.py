import json
import boto3
import os
from datetime import datetime, timedelta
from decimal import Decimal

# Initialize DynamoDB
dynamodb = boto3.resource('dynamodb', region_name=os.environ.get('AWS_REGION', 'us-east-1'))
sessions_table = dynamodb.Table(os.environ.get('SESSIONS_TABLE', 'EY-Sessions'))

class DecimalEncoder(json.JSONEncoder):
    """Handle Decimal types from DynamoDB"""
    def default(self, obj):
        if isinstance(obj, Decimal):
            return float(obj)
        return super(DecimalEncoder, self).default(obj)

def handler(event, context):
    """Session management Lambda for omnichannel context handoff"""
    try:
        http_method = event.get('httpMethod', 'GET')
        
        if http_method == 'OPTIONS':
            return cors_response(200, {})
        
        body = json.loads(event.get('body', '{}')) if event.get('body') else {}
        path_params = event.get('pathParameters', {}) or {}
        query_params = event.get('queryStringParameters', {}) or {}
        
        user_id = (
            path_params.get('userId') or 
            query_params.get('userId') or 
            body.get('userId') or 
            'USER_123'
        )
        
        if http_method == 'GET':
            return get_session(user_id)
        elif http_method == 'POST':
            return save_session(user_id, body)
        elif http_method == 'PUT':
            return update_session(user_id, body)
        elif http_method == 'DELETE':
            return delete_session(user_id)
        else:
            return cors_response(405, {'error': 'Method not allowed'})
            
    except Exception as e:
        print(f"Error: {str(e)}")
        return cors_response(500, {'error': str(e)})

def get_session(user_id):
    """Retrieve session for a user"""
    try:
        response = sessions_table.get_item(Key={'userId': user_id})
        
        if 'Item' not in response:
            # Return default empty session
            return cors_response(200, {
                'userId': user_id,
                'cart': [],
                'recentProducts': [],
                'messages': [],
                'mode': 'app',
                'lastStore': None,
                'createdAt': datetime.now().isoformat()
            })
        
        session = response['Item']
        return cors_response(200, session)
        
    except Exception as e:
        print(f"Get session error: {str(e)}")
        return cors_response(500, {'error': str(e)})

def save_session(user_id, data):
    """Save or create a session"""
    try:
        session_data = {
            'userId': user_id,
            'cart': data.get('cart', []),
            'recentProducts': data.get('recentProducts', []),
            'messages': data.get('messages', [])[-20:],  # Keep last 20 messages
            'mode': data.get('mode', 'app'),
            'lastStore': data.get('lastStore'),
            'lastPurchase': data.get('lastPurchase'),
            'updatedAt': datetime.now().isoformat(),
            'expiresAt': int((datetime.now() + timedelta(days=7)).timestamp())  # TTL: 7 days
        }
        
        sessions_table.put_item(Item=session_data)
        
        return cors_response(200, {
            'message': 'Session saved',
            'userId': user_id
        })
        
    except Exception as e:
        print(f"Save session error: {str(e)}")
        return cors_response(500, {'error': str(e)})

def update_session(user_id, data):
    """Update parts of a session"""
    try:
        update_expression = "SET updatedAt = :now"
        expression_values = {':now': datetime.now().isoformat()}
        
        if 'cart' in data:
            update_expression += ", cart = :cart"
            expression_values[':cart'] = data['cart']
        
        if 'mode' in data:
            update_expression += ", #m = :mode"
            expression_values[':mode'] = data['mode']
        
        if 'lastStore' in data:
            update_expression += ", lastStore = :store"
            expression_values[':store'] = data['lastStore']
        
        if 'lastPurchase' in data:
            update_expression += ", lastPurchase = :purchase"
            expression_values[':purchase'] = data['lastPurchase']
        
        expression_names = {}
        if '#m' in update_expression:
            expression_names['#m'] = 'mode'
        
        update_params = {
            'Key': {'userId': user_id},
            'UpdateExpression': update_expression,
            'ExpressionAttributeValues': expression_values,
            'ReturnValues': 'ALL_NEW'
        }
        
        if expression_names:
            update_params['ExpressionAttributeNames'] = expression_names
        
        response = sessions_table.update_item(**update_params)
        
        return cors_response(200, response.get('Attributes', {}))
        
    except Exception as e:
        print(f"Update session error: {str(e)}")
        return cors_response(500, {'error': str(e)})

def delete_session(user_id):
    """Delete a session"""
    try:
        sessions_table.delete_item(Key={'userId': user_id})
        return cors_response(200, {'message': 'Session deleted'})
    except Exception as e:
        print(f"Delete session error: {str(e)}")
        return cors_response(500, {'error': str(e)})

def cors_response(status_code, body):
    """Return response with CORS headers"""
    return {
        'statusCode': status_code,
        'headers': {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Headers': 'Content-Type,X-User-Id',
            'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS'
        },
        'body': json.dumps(body, cls=DecimalEncoder)
    }
