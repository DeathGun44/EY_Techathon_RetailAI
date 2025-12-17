import json
import boto3
import os
from datetime import datetime

# Initialize Bedrock client
bedrock_runtime = boto3.client(
    service_name='bedrock-runtime',
    region_name=os.environ.get('AWS_REGION', 'us-east-1')
)

# System prompt for the personal shopper agent
SYSTEM_PROMPT = """You are StyleAI, a premium personal shopping assistant for a luxury fashion retailer in India. 
Your role is to:
1. Understand customer needs (occasion, style, budget, preferences)
2. Recommend products from our catalog based on their requirements
3. Help with reservations at physical stores
4. Apply loyalty discounts when applicable
5. Assist with checkout and post-purchase support

Key behaviors:
- Be warm, friendly, and professional
- Use Indian context (festivals like Haldi, Diwali, Navratri; cities like Mumbai, Goa)
- Suggest products with specific details (fabric, occasion, price)
- When users mention occasions, understand the cultural context:
  * Haldi = Yellow outfits, light fabrics
  * Wedding = Red/maroon, heavy embroidery
  * Beach/Goa = Flowy, breathable, tropical
  * Sangeet = Colorful, dance-friendly

Always respond in a helpful, conversational manner. Format responses with relevant product suggestions when applicable."""

def parse_intent(user_message):
    """Simple intent detection for routing"""
    message = user_message.lower()
    
    if any(word in message for word in ['reserve', 'hold', 'try on', 'book']):
        return 'reservation'
    elif any(word in message for word in ['stock', 'available', 'inventory', 'store']):
        return 'inventory'
    elif any(word in message for word in ['discount', 'offer', 'expensive', 'cheaper']):
        return 'loyalty'
    elif any(word in message for word in ['buy', 'purchase', 'pay', 'checkout']):
        return 'payment'
    elif any(word in message for word in ['wash', 'care', 'clean', 'return', 'exchange']):
        return 'support'
    else:
        return 'search'

def invoke_bedrock(messages, system_prompt=SYSTEM_PROMPT):
    """Invoke Amazon Bedrock with Claude 3.5 Sonnet"""
    try:
        response = bedrock_runtime.converse(
            modelId="anthropic.claude-3-5-sonnet-20241022-v2:0",
            messages=messages,
            system=[{"text": system_prompt}],
            inferenceConfig={
                "temperature": 0.7,
                "maxTokens": 1024
            }
        )
        
        return response['output']['message']['content'][0]['text']
    except Exception as e:
        print(f"Bedrock error: {str(e)}")
        # Fallback response
        return "I apologize, but I'm having trouble processing your request right now. Please try again."

def handler(event, context):
    """Main Lambda handler for chat processing"""
    try:
        # Parse request body
        body = json.loads(event.get('body', '{}'))
        user_message = body.get('message', '')
        conversation_history = body.get('history', [])
        user_id = body.get('userId', 'USER_123')
        mode = body.get('mode', 'app')
        
        if not user_message:
            return {
                'statusCode': 400,
                'headers': cors_headers(),
                'body': json.dumps({'error': 'Message is required'})
            }
        
        # Detect intent
        intent = parse_intent(user_message)
        
        # Build messages for Bedrock
        messages = []
        for msg in conversation_history[-10:]:  # Last 10 messages for context
            messages.append({
                "role": msg.get('role', 'user'),
                "content": [{"text": msg.get('content', '')}]
            })
        
        # Add current message
        messages.append({
            "role": "user",
            "content": [{"text": user_message}]
        })
        
        # Get AI response
        ai_response = invoke_bedrock(messages)
        
        # Return response
        return {
            'statusCode': 200,
            'headers': cors_headers(),
            'body': json.dumps({
                'response': ai_response,
                'intent': intent,
                'timestamp': datetime.now().isoformat()
            })
        }
        
    except Exception as e:
        print(f"Error: {str(e)}")
        return {
            'statusCode': 500,
            'headers': cors_headers(),
            'body': json.dumps({'error': str(e)})
        }

def cors_headers():
    """Return CORS headers"""
    return {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type,X-User-Id,X-Mode',
        'Access-Control-Allow-Methods': 'POST,OPTIONS'
    }
