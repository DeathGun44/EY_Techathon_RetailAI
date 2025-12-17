import json
import boto3
import os
from decimal import Decimal

# Initialize DynamoDB
dynamodb = boto3.resource('dynamodb', region_name=os.environ.get('AWS_REGION', 'us-east-1'))
inventory_table = dynamodb.Table(os.environ.get('INVENTORY_TABLE', 'EY-Inventory'))

# Store information
STORES = {
    'STORE_001': {'name': 'Bandra Flagship', 'address': '123 Hill Road, Bandra West, Mumbai 400050', 'distance': '0 km'},
    'STORE_002': {'name': 'Colaba Boutique', 'address': '45 Colaba Causeway, Mumbai 400001', 'distance': '8 km'},
    'STORE_003': {'name': 'Juhu Store', 'address': '78 Juhu Tara Road, Mumbai 400049', 'distance': '5 km'},
    'STORE_004': {'name': 'Andheri Mall', 'address': 'Mall of Mumbai, Andheri East 400093', 'distance': '6 km'}
}

class DecimalEncoder(json.JSONEncoder):
    def default(self, obj):
        if isinstance(obj, Decimal):
            return int(obj) if obj % 1 == 0 else float(obj)
        return super(DecimalEncoder, self).default(obj)

def handler(event, context):
    """Inventory check Lambda - checks stock across stores"""
    try:
        # Handle CORS preflight
        if event.get('httpMethod') == 'OPTIONS':
            return cors_response(200, {})
        
        # Parse request
        body = json.loads(event.get('body', '{}')) if event.get('body') else {}
        query_params = event.get('queryStringParameters', {}) or {}
        
        sku = body.get('sku') or query_params.get('sku')
        store_id = body.get('storeId') or query_params.get('storeId')
        
        if not sku:
            return cors_response(400, {'error': 'SKU is required'})
        
        # Get inventory from DynamoDB
        try:
            response = inventory_table.get_item(Key={'sku': sku})
            inventory_data = response.get('Item', {})
        except Exception as e:
            print(f"DynamoDB error: {str(e)}")
            # Fallback to mock data if table doesn't exist
            inventory_data = get_mock_inventory(sku)
        
        if not inventory_data:
            return cors_response(404, {'error': 'Product not found', 'sku': sku})
        
        # Build store availability response
        store_availability = []
        for sid, store_info in STORES.items():
            stock = inventory_data.get(sid, 0)
            if isinstance(stock, Decimal):
                stock = int(stock)
            
            store_availability.append({
                'storeId': sid,
                'name': store_info['name'],
                'address': store_info['address'],
                'distance': store_info['distance'],
                'stock': stock,
                'available': stock > 0
            })
        
        # Sort by availability, then distance
        store_availability.sort(key=lambda x: (-x['available'], x['distance']))
        
        # If specific store requested, highlight it
        target_store = None
        if store_id:
            target_store = next((s for s in store_availability if s['storeId'] == store_id), None)
        
        # Find warehouse stock
        warehouse_stock = inventory_data.get('warehouse', 0)
        if isinstance(warehouse_stock, Decimal):
            warehouse_stock = int(warehouse_stock)
        
        # Generate recommendation
        available_stores = [s for s in store_availability if s['available']]
        recommendation = None
        
        if target_store and not target_store['available'] and available_stores:
            nearest = available_stores[0]
            recommendation = {
                'message': f"{target_store['name']} is out of stock, but {nearest['name']} ({nearest['distance']} away) has {nearest['stock']} available!",
                'suggestedStore': nearest
            }
        
        return cors_response(200, {
            'sku': sku,
            'stores': store_availability,
            'warehouseStock': warehouse_stock,
            'targetStore': target_store,
            'recommendation': recommendation,
            'totalAvailable': sum(s['stock'] for s in store_availability) + warehouse_stock
        })
        
    except Exception as e:
        print(f"Error: {str(e)}")
        return cors_response(500, {'error': str(e)})

def get_mock_inventory(sku):
    """Fallback mock inventory data"""
    mock_data = {
        'SKU_001': {'STORE_001': 3, 'STORE_002': 0, 'STORE_003': 2, 'STORE_004': 5, 'warehouse': 50},
        'SKU_002': {'STORE_001': 2, 'STORE_002': 1, 'STORE_003': 0, 'STORE_004': 3, 'warehouse': 30},
        'SKU_003': {'STORE_001': 5, 'STORE_002': 4, 'STORE_003': 6, 'STORE_004': 2, 'warehouse': 100},
        'SKU_004': {'STORE_001': 10, 'STORE_002': 8, 'STORE_003': 12, 'STORE_004': 15, 'warehouse': 200},
        'SKU_005': {'STORE_001': 2, 'STORE_002': 0, 'STORE_003': 1, 'STORE_004': 2, 'warehouse': 25},
        'SKU_006': {'STORE_001': 4, 'STORE_002': 3, 'STORE_003': 2, 'STORE_004': 5, 'warehouse': 60},
        'SKU_009': {'STORE_001': 3, 'STORE_002': 2, 'STORE_003': 4, 'STORE_004': 3, 'warehouse': 45},
        'SKU_012': {'STORE_001': 2, 'STORE_002': 0, 'STORE_003': 1, 'STORE_004': 2, 'warehouse': 18},
        'SKU_015': {'STORE_001': 1, 'STORE_002': 0, 'STORE_003': 0, 'STORE_004': 1, 'warehouse': 8}
    }
    return mock_data.get(sku)

def cors_response(status_code, body):
    return {
        'statusCode': status_code,
        'headers': {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Headers': 'Content-Type',
            'Access-Control-Allow-Methods': 'GET,POST,OPTIONS'
        },
        'body': json.dumps(body, cls=DecimalEncoder)
    }
