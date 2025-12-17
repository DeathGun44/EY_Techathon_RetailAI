# Seed DynamoDB tables with initial data
# Run this after deployment to populate inventory data

import boto3
import json

# Initialize DynamoDB
dynamodb = boto3.resource('dynamodb', region_name='us-east-1')

def seed_inventory():
    """Seed inventory table with product stock data"""
    table = dynamodb.Table('EY-Inventory-dev')
    
    inventory_data = [
        {'sku': 'SKU_001', 'STORE_001': 3, 'STORE_002': 0, 'STORE_003': 2, 'STORE_004': 5, 'warehouse': 50, 'productName': 'Golden Sunshine Lehenga'},
        {'sku': 'SKU_002', 'STORE_001': 2, 'STORE_002': 1, 'STORE_003': 0, 'STORE_004': 3, 'warehouse': 30, 'productName': 'Ruby Red Banarasi Saree'},
        {'sku': 'SKU_003', 'STORE_001': 5, 'STORE_002': 4, 'STORE_003': 6, 'STORE_004': 2, 'warehouse': 100, 'productName': 'Tropical Breeze Maxi Dress'},
        {'sku': 'SKU_004', 'STORE_001': 10, 'STORE_002': 8, 'STORE_003': 12, 'STORE_004': 15, 'warehouse': 200, 'productName': 'Sunshine Yellow Cotton Kurta'},
        {'sku': 'SKU_005', 'STORE_001': 2, 'STORE_002': 0, 'STORE_003': 1, 'STORE_004': 2, 'warehouse': 25, 'productName': 'Ocean Pearl Anarkali'},
        {'sku': 'SKU_006', 'STORE_001': 4, 'STORE_002': 3, 'STORE_003': 2, 'STORE_004': 5, 'warehouse': 60, 'productName': 'Mustard Chaniya Choli'},
        {'sku': 'SKU_007', 'STORE_001': 8, 'STORE_002': 6, 'STORE_003': 7, 'STORE_004': 10, 'warehouse': 80, 'productName': 'Ivory Palazzo Set'},
        {'sku': 'SKU_008', 'STORE_001': 1, 'STORE_002': 2, 'STORE_003': 0, 'STORE_004': 1, 'warehouse': 15, 'productName': 'Emerald Green Sharara'},
        {'sku': 'SKU_009', 'STORE_001': 3, 'STORE_002': 2, 'STORE_003': 4, 'STORE_004': 3, 'warehouse': 45, 'productName': 'Lemon Zest Organza Saree'},
        {'sku': 'SKU_010', 'STORE_001': 2, 'STORE_002': 1, 'STORE_003': 2, 'STORE_004': 0, 'warehouse': 20, 'productName': 'Coral Sunset Gown'},
        {'sku': 'SKU_011', 'STORE_001': 6, 'STORE_002': 5, 'STORE_003': 8, 'STORE_004': 7, 'warehouse': 90, 'productName': 'Lavender Dreams Salwar Suit'},
        {'sku': 'SKU_012', 'STORE_001': 2, 'STORE_002': 0, 'STORE_003': 1, 'STORE_004': 2, 'warehouse': 18, 'productName': 'Turmeric Yellow Silk Saree'},
        {'sku': 'SKU_013', 'STORE_001': 12, 'STORE_002': 10, 'STORE_003': 15, 'STORE_004': 8, 'warehouse': 150, 'productName': 'Beachy Vibes Kaftan'},
        {'sku': 'SKU_014', 'STORE_001': 4, 'STORE_002': 3, 'STORE_003': 2, 'STORE_004': 5, 'warehouse': 40, 'productName': 'Rose Gold Cocktail Dress'},
        {'sku': 'SKU_015', 'STORE_001': 1, 'STORE_002': 0, 'STORE_003': 0, 'STORE_004': 1, 'warehouse': 8, 'productName': 'Marigold Yellow Patola'},
    ]
    
    print("Seeding inventory table...")
    with table.batch_writer() as batch:
        for item in inventory_data:
            batch.put_item(Item=item)
    print(f"✅ Added {len(inventory_data)} inventory items")

def seed_test_session():
    """Create a test session for demo"""
    table = dynamodb.Table('EY-Sessions-dev')
    
    session = {
        'userId': 'USER_123',
        'cart': [
            {
                'id': 'SKU_002',
                'name': 'Ruby Red Banarasi Saree',
                'price': 8500,
                'category': 'Saree'
            }
        ],
        'mode': 'app',
        'lastStore': 'STORE_001',
        'createdAt': '2024-12-15T10:00:00'
    }
    
    print("Creating test session...")
    table.put_item(Item=session)
    print("✅ Test session created for USER_123")

if __name__ == '__main__':
    print("🌱 Seeding DynamoDB tables...")
    seed_inventory()
    seed_test_session()
    print("\n✅ All tables seeded successfully!")
