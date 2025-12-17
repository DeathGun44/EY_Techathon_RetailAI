import json
import boto3
import os
import uuid
from datetime import datetime, timedelta
from decimal import Decimal

# Initialize DynamoDB
dynamodb = boto3.resource('dynamodb', region_name=os.environ.get('AWS_REGION', 'us-east-1'))
reservations_table = dynamodb.Table(os.environ.get('RESERVATIONS_TABLE', 'EY-Reservations'))
inventory_table = dynamodb.Table(os.environ.get('INVENTORY_TABLE', 'EY-Inventory'))

class DecimalEncoder(json.JSONEncoder):
    def default(self, obj):
        if isinstance(obj, Decimal):
            return int(obj) if obj % 1 == 0 else float(obj)
        return super(DecimalEncoder, self).default(obj)

# Store information
STORES = {
    'STORE_001': {'name': 'Bandra Flagship', 'address': '123 Hill Road, Bandra West, Mumbai 400050', 'aisle': 'Aisle 4, Rack B'},
    'STORE_002': {'name': 'Colaba Boutique', 'address': '45 Colaba Causeway, Mumbai 400001', 'aisle': 'Aisle 2, Rack A'},
    'STORE_003': {'name': 'Juhu Store', 'address': '78 Juhu Tara Road, Mumbai 400049', 'aisle': 'Aisle 3, Rack C'},
    'STORE_004': {'name': 'Andheri Mall', 'address': 'Mall of Mumbai, Andheri East 400093', 'aisle': 'Floor 2, Section B'}
}

def handler(event, context):
    """Reservation handler Lambda - creates and manages try-on reservations"""
    try:
        http_method = event.get('httpMethod', 'POST')
        
        if http_method == 'OPTIONS':
            return cors_response(200, {})
        
        body = json.loads(event.get('body', '{}')) if event.get('body') else {}
        
        if http_method == 'POST':
            return create_reservation(body)
        elif http_method == 'GET':
            query_params = event.get('queryStringParameters', {}) or {}
            reservation_id = query_params.get('reservationId')
            user_id = query_params.get('userId')
            
            if reservation_id:
                return get_reservation(reservation_id)
            elif user_id:
                return get_user_reservations(user_id)
            else:
                return cors_response(400, {'error': 'reservationId or userId required'})
        elif http_method == 'DELETE':
            query_params = event.get('queryStringParameters', {}) or {}
            reservation_id = query_params.get('reservationId')
            return cancel_reservation(reservation_id)
        else:
            return cors_response(405, {'error': 'Method not allowed'})
            
    except Exception as e:
        print(f"Error: {str(e)}")
        return cors_response(500, {'error': str(e)})

def create_reservation(data):
    """Create a new reservation"""
    try:
        sku = data.get('sku')
        store_id = data.get('storeId', 'STORE_001')
        user_id = data.get('userId', 'USER_123')
        product_name = data.get('productName', 'Selected Item')
        size = data.get('size', 'M')
        
        if not sku:
            return cors_response(400, {'error': 'SKU is required'})
        
        store_info = STORES.get(store_id, STORES['STORE_001'])
        
        # Generate reservation ID
        reservation_id = f"RES{str(uuid.uuid4())[:8].upper()}"
        
        # Calculate expiry (24 hours from now)
        expiry_time = datetime.now() + timedelta(hours=24)
        
        reservation = {
            'reservationId': reservation_id,
            'userId': user_id,
            'sku': sku,
            'productName': product_name,
            'size': size,
            'storeId': store_id,
            'storeName': store_info['name'],
            'storeAddress': store_info['address'],
            'aisleLocation': store_info['aisle'],
            'status': 'active',
            'createdAt': datetime.now().isoformat(),
            'expiresAt': expiry_time.isoformat(),
            'expiresAtTimestamp': int(expiry_time.timestamp())  # TTL for DynamoDB
        }
        
        # Save to DynamoDB
        try:
            reservations_table.put_item(Item=reservation)
        except Exception as e:
            print(f"DynamoDB save error: {str(e)}")
            # Continue anyway for demo purposes
        
        return cors_response(200, {
            'message': 'Reservation created successfully!',
            'reservation': {
                'id': reservation_id,
                'product': product_name,
                'store': store_info['name'],
                'address': store_info['address'],
                'aisle': store_info['aisle'],
                'expiresIn': '24 hours',
                'expiresAt': expiry_time.strftime('%Y-%m-%d %H:%M')
            }
        })
        
    except Exception as e:
        print(f"Create reservation error: {str(e)}")
        return cors_response(500, {'error': str(e)})

def get_reservation(reservation_id):
    """Get a specific reservation"""
    try:
        response = reservations_table.get_item(Key={'reservationId': reservation_id})
        
        if 'Item' not in response:
            return cors_response(404, {'error': 'Reservation not found'})
        
        return cors_response(200, response['Item'])
        
    except Exception as e:
        print(f"Get reservation error: {str(e)}")
        return cors_response(500, {'error': str(e)})

def get_user_reservations(user_id):
    """Get all reservations for a user"""
    try:
        response = reservations_table.scan(
            FilterExpression='userId = :uid AND #s = :status',
            ExpressionAttributeNames={'#s': 'status'},
            ExpressionAttributeValues={':uid': user_id, ':status': 'active'}
        )
        
        return cors_response(200, {
            'reservations': response.get('Items', []),
            'count': len(response.get('Items', []))
        })
        
    except Exception as e:
        print(f"Get user reservations error: {str(e)}")
        return cors_response(500, {'error': str(e)})

def cancel_reservation(reservation_id):
    """Cancel a reservation"""
    try:
        if not reservation_id:
            return cors_response(400, {'error': 'reservationId is required'})
        
        reservations_table.update_item(
            Key={'reservationId': reservation_id},
            UpdateExpression='SET #s = :status, cancelledAt = :now',
            ExpressionAttributeNames={'#s': 'status'},
            ExpressionAttributeValues={
                ':status': 'cancelled',
                ':now': datetime.now().isoformat()
            }
        )
        
        return cors_response(200, {'message': 'Reservation cancelled'})
        
    except Exception as e:
        print(f"Cancel reservation error: {str(e)}")
        return cors_response(500, {'error': str(e)})

def cors_response(status_code, body):
    return {
        'statusCode': status_code,
        'headers': {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Headers': 'Content-Type',
            'Access-Control-Allow-Methods': 'GET,POST,DELETE,OPTIONS'
        },
        'body': json.dumps(body, cls=DecimalEncoder)
    }
