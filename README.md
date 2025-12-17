# RetailAI - Omnichannel AI Retail Assistant

> 🏆 EY Techathon Entry - Personal Shopping Assistant with AWS Bedrock

<div align="center">

**An intelligent omnichannel shopping experience powered by Amazon Bedrock**

[Quick Start](#quick-start) • [Features](#features) • [Architecture](#architecture) • [Deploy](#aws-deployment)

</div>

---

## 🎯 Problem Statement

Create an AI-powered omnichannel retail assistant that:
- Understands natural language product queries
- Maintains context across mobile app and in-store kiosk
- Performs agentic actions (reservations, payments)
- Delivers personalized offers based on loyalty tier

## ✨ Features

### Feature 1: Personal Shopper (Conversational Search)
> *"I'm going to a Haldi ceremony in Goa. Show me something light and yellow."*

- Natural language understanding of occasions, styles, and preferences
- Visual product cards with images, prices, and ratings
- Context-aware recommendations (Haldi → yellow, Beach → flowy)

### Feature 2: Magic Memory (Omnichannel Context Handoff)
> *"Welcome back! I see you were looking at the Yellow Silk Lehenga. It's available in Aisle 4."*

- Seamless transition from App to In-Store Kiosk
- Cart and browsing history preserved across channels
- Store-specific information (aisle location, try-on availability)

### Feature 3: Deal Closer (Inventory & Reservations)
> *"Checking stock at Bandra... Done! Reservation #9988 created."*

- Real-time inventory check across stores
- Try-on reservations with 24-hour hold
- Smart store recommendations if item is out of stock

### Feature 4: Smart Deal (Loyalty & Dynamic Offers)
> *"Since you're a Silver member and it's your birthday month, I can apply 15% off!"*

- Tier-based discounts (Bronze 5%, Silver 10%, Gold 15%, Platinum 20%)
- Birthday month bonus (+5%)
- Personalized pricing display

### Feature 5: Seamless Checkout (Mock Payment)
> *"Using your saved HDFC card ending in 8899... Payment successful!"*

- Saved payment methods
- One-click checkout
- Order confirmation with tracking

### Feature 6: Full Circle (Post-Purchase Support)
> *"For your Red Silk Saree: It is dry clean only. Shall I schedule a pickup?"*

- Care instructions for purchased items
- Return/exchange assistance
- Proactive post-purchase engagement

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Frontend (React + Vite)                 │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────────┐ │
│  │ Chat UI  │  │ Product  │  │ Mode     │  │ Cart & Profile   │ │
│  │          │  │ Carousel │  │ Switcher │  │                  │ │
│  └──────────┘  └──────────┘  └──────────┘  └──────────────────┘ │
└─────────────────────────────┬───────────────────────────────────┘
                              │
                    ┌─────────▼─────────┐
                    │    API Gateway    │
                    └─────────┬─────────┘
                              │
     ┌────────────────────────┼────────────────────────┐
     │                        │                        │
┌────▼────┐  ┌────────────────▼────────────────┐  ┌────▼────┐
│ Session │  │         Chat Handler            │  │Inventory│
│ Manager │  │  (Amazon Bedrock Claude 3.5)    │  │ Check   │
└────┬────┘  └────────────────┬────────────────┘  └────┬────┘
     │                        │                        │
     │        ┌───────────────┴───────────────┐        │
     │        │                               │        │
┌────▼────────▼────┐  ┌───────────────┐  ┌────▼────────▼────┐
│   DynamoDB       │  │ Loyalty &     │  │   Reservation   │
│   Sessions       │  │ Offers Lambda │  │   Handler       │
└──────────────────┘  └───────────────┘  └─────────────────┘
```

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- Python 3.11+
- AWS CLI configured
- AWS SAM CLI (for deployment)

### Local Development

```bash
# Clone and install
cd EY_Techathon
npm install

# Start development server
npm run dev

# Open http://localhost:5173
```

The app runs with a **mock backend** by default - perfect for demos!

---

## ☁️ AWS Deployment

### Required IAM Permissions

Your IAM user needs these managed policies:
- `AmazonBedrockFullAccess`
- `AmazonDynamoDBFullAccess`
- `AWSLambda_FullAccess`
- `AmazonAPIGatewayAdministrator`
- `AmazonS3FullAccess`
- `CloudWatchLogsFullAccess`
- `IAMFullAccess`

### Deploy with SAM

```bash
# Navigate to infrastructure
cd infrastructure

# Build and deploy
sam build
sam deploy --guided

# Seed initial data
cd ..
python scripts/seed_data.py
```

### Update Frontend API Endpoint

After deployment, update `src/services/apiService.js`:

```javascript
const API_ENDPOINT = 'https://your-api-id.execute-api.us-east-1.amazonaws.com/dev';
```

---

## 📁 Project Structure

```
EY_Techathon/
├── src/                      # Frontend React app
│   ├── components/          # React components
│   │   ├── ChatInterface.jsx
│   │   ├── ProductCarousel.jsx
│   │   ├── MessageBubble.jsx
│   │   ├── ModeSwitch.jsx
│   │   └── CartView.jsx
│   ├── hooks/               # Custom React hooks
│   │   └── useChat.js
│   ├── services/            # API and AI services
│   │   └── aiService.js     # Mock AI (local) / API client
│   ├── data/                # Mock data
│   │   └── mockData.json
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css            # Premium styling
│
├── backend/                  # AWS Lambda functions
│   ├── chat_handler/        # Bedrock integration
│   ├── session_manager/     # DynamoDB sessions
│   ├── inventory_check/     # Store availability
│   ├── reservation_handler/ # Try-on reservations
│   ├── loyalty_offers/      # Discount calculations
│   └── payment_mock/        # Mock payment gateway
│
├── infrastructure/          # AWS SAM templates
│   ├── template.yaml       # CloudFormation
│   └── samconfig.toml      # SAM configuration
│
├── scripts/                 # Utility scripts
│   └── seed_data.py        # DynamoDB seeder
│
└── docs/                    # Documentation
```

---

## 🎮 Demo Script

### Flow 1: Personal Shopper
1. Type: *"I'm going to a Haldi ceremony in Goa"*
2. AI shows yellow, light outfits
3. Click "Add to Cart" on a product

### Flow 2: Omnichannel Handoff
1. Switch to "Kiosk Mode"
2. AI welcomes with: *"I see you were looking at the Yellow Lehenga. It's in Aisle 4!"*

### Flow 3: Reservation
1. Type: *"Can I reserve this for try-on at Bandra?"*
2. AI confirms reservation with ID

### Flow 4: Loyalty Discount
1. Type: *"That's a bit expensive"*
2. AI offers Silver member discount + birthday bonus

### Flow 5: Checkout
1. Type: *"Yes, buy it"*
2. Payment processed with saved card

---

## 🛠️ Tech Stack

| Component | Technology |
|-----------|------------|
| Frontend | React 18 + Vite |
| Styling | Vanilla CSS (Glassmorphism) |
| AI/LLM | Amazon Bedrock (Claude 3.5 Sonnet) |
| API | AWS API Gateway + Lambda |
| Database | Amazon DynamoDB |
| Storage | Amazon S3 |
| IaC | AWS SAM |

---

## 📊 AWS Resources Created

| Resource | Name | Purpose |
|----------|------|---------|
| API Gateway | styleai-api | REST API endpoints |
| Lambda (x6) | ey-techathon-* | Serverless functions |
| DynamoDB (x4) | EY-Sessions, EY-Inventory, etc. | Data storage |
| S3 | ey-techathon-products-* | Product images |

---

## 💰 Cost Estimate

For a 24-hour hackathon demo:
- **Bedrock Claude 3.5**: ~$2-5 (depends on usage)
- **DynamoDB**: ~$0 (free tier)
- **Lambda**: ~$0 (free tier)
- **API Gateway**: ~$0 (free tier)

**Total: ~$5 or less**

---

## 🏆 Differentiators

1. **True Omnichannel**: Cart persists App → Kiosk → Back with context
2. **Agentic AI**: Not just chat - makes reservations, applies discounts
3. **Premium UX**: Glassmorphism, animations, carousel interactions
4. **Production Ready**: Full AWS architecture, not just a prototype

---

## 👥 Team

Built for **EY Techathon 2024**

---

## 📜 License

MIT License - Built with ❤️ for EY Techathon
