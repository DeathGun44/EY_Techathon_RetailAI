import json
import time
import uuid
from datetime import datetime

# Mock saved payment methods
MOCK_PAYMENT_METHODS = {
    'USER_123': [
        {'id': 'PM_001', 'type': 'HDFC', 'last4': '8899', 'expiry': '12/26', 'default': True},
        {'id': 'PM_002', 'type': 'ICICI', 'last4': '4532', 'expiry': '08/25', 'default': False}
    ],
    'USER_456': [
        {'id': 'PM_003', 'type': 'SBI', 'last4': '1234', 'expiry': '03/27', 'default': True}
    ]
}

def handler(event, context):
    """Mock payment Lambda - simulates payment processing"""
    try:
        if event.get('httpMethod') == 'OPTIONS':
            return cors_response(200, {})
        
        body = json.loads(event.get('body', '{}')) if event.get('body') else {}
        
        user_id = body.get('userId', 'USER_123')
        amount = float(body.get('amount', 0))
        payment_method_id = body.get('paymentMethodId')
        product_name = body.get('productName', 'Order Item')
        
        if amount <= 0:
            return cors_response(400, {'error': 'Invalid amount'})
        
        # Get user's payment methods
        payment_methods = MOCK_PAYMENT_METHODS.get(user_id, MOCK_PAYMENT_METHODS['USER_123'])
        
        # Find the payment method (or use default)
        if payment_method_id:
            card = next((pm for pm in payment_methods if pm['id'] == payment_method_id), None)
        else:
            card = next((pm for pm in payment_methods if pm.get('default')), payment_methods[0])
        
        if not card:
            return cors_response(400, {'error': 'No payment method found'})
        
        # Simulate payment processing delay (2 seconds)
        time.sleep(2)
        
        # Generate order and transaction IDs
        order_id = f"ORD{str(uuid.uuid4())[:8].upper()}"
        transaction_id = f"TXN{str(uuid.uuid4())[:12].upper()}"
        
        # Success response (mock - always succeeds)
        payment_result = {
            'status': 'success',
            'orderId': order_id,
            'transactionId': transaction_id,
            'amount': amount,
            'currency': 'INR',
            'paymentMethod': {
                'type': card['type'],
                'last4': card['last4']
            },
            'productName': product_name,
            'timestamp': datetime.now().isoformat(),
            'estimatedDelivery': '3-5 business days',
            'message': f"Payment of ₹{amount:,.0f} successful using {card['type']} card ending in {card['last4']}!"
        }
        
        return cors_response(200, payment_result)
        
    except Exception as e:
        print(f"Payment error: {str(e)}")
        return cors_response(500, {
            'status': 'failed',
            'error': str(e),
            'message': 'Payment processing failed. Please try again.'
        })

def cors_response(status_code, body):
    return {
        'statusCode': status_code,
        'headers': {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Headers': 'Content-Type',
            'Access-Control-Allow-Methods': 'POST,OPTIONS'
        },
        'body': json.dumps(body)
    }
