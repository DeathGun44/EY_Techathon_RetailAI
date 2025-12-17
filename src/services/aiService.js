// AI Agent Mock Service - Simulates AWS Bedrock responses for demo
// Will be replaced with actual API calls when deploying to AWS

import mockData from '../data/mockData.json';

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Size inventory per store (simulated - different sizes available at different stores)
const sizeInventory = {
    'SKU_001': {
        'STORE_001': { 'XS': 0, 'S': 1, 'M': 2, 'L': 0, 'XL': 1 },
        'STORE_002': { 'XS': 1, 'S': 0, 'M': 0, 'L': 2, 'XL': 0 },
        'STORE_003': { 'XS': 0, 'S': 2, 'M': 1, 'L': 1, 'XL': 0 },
        'STORE_004': { 'XS': 1, 'S': 1, 'M': 0, 'L': 2, 'XL': 2 }
    },
    'SKU_002': {
        'STORE_001': { 'Free Size': 2 },
        'STORE_002': { 'Free Size': 1 },
        'STORE_003': { 'Free Size': 0 },
        'STORE_004': { 'Free Size': 3 }
    },
    'SKU_009': {
        'STORE_001': { 'Free Size': 3 },
        'STORE_002': { 'Free Size': 2 },
        'STORE_003': { 'Free Size': 4 },
        'STORE_004': { 'Free Size': 3 }
    },
    'SKU_012': {
        'STORE_001': { 'Free Size': 2 },
        'STORE_002': { 'Free Size': 0 },
        'STORE_003': { 'Free Size': 1 },
        'STORE_004': { 'Free Size': 2 }
    }
};

// Default size inventory for products not specifically defined
const getDefaultSizeInventory = (productId) => {
    const product = mockData.products.find(p => p.id === productId);
    if (!product) return null;

    // Generate random but consistent inventory based on product ID
    const hash = productId.charCodeAt(4) || 5;
    return {
        'STORE_001': { 'XS': hash % 2, 'S': (hash + 1) % 3, 'M': (hash + 2) % 2, 'L': hash % 3, 'XL': (hash + 1) % 2 },
        'STORE_002': { 'XS': (hash + 1) % 2, 'S': hash % 2, 'M': (hash + 2) % 3, 'L': (hash + 1) % 2, 'XL': hash % 3 },
        'STORE_003': { 'XS': hash % 3, 'S': (hash + 2) % 2, 'M': hash % 2, 'L': (hash + 1) % 3, 'XL': (hash + 2) % 2 },
        'STORE_004': { 'XS': (hash + 2) % 2, 'S': hash % 3, 'M': (hash + 1) % 2, 'L': hash % 2, 'XL': (hash + 1) % 3 }
    };
};

// Calculate cart total with tier and birthday discounts
const calculateCartTotal = (cart, userId) => {
    if (!cart || cart.length === 0) return { subtotal: 0, discount: 0, total: 0, discountReasons: [] };

    const user = mockData.users[userId] || mockData.users['USER_123'];
    const subtotal = cart.reduce((sum, item) => sum + item.price, 0);

    let discountPercent = 0;
    let discountReasons = [];

    // Tier discount
    if (user.tier === 'Silver') {
        discountPercent += 10;
        discountReasons.push('Silver Member 10%');
    } else if (user.tier === 'Gold') {
        discountPercent += 15;
        discountReasons.push('Gold Member 15%');
    } else if (user.tier === 'Platinum') {
        discountPercent += 20;
        discountReasons.push('Platinum Member 20%');
    } else {
        discountPercent += 5;
        discountReasons.push('Bronze Member 5%');
    }

    // Birthday bonus
    const currentMonth = new Date().getMonth() + 1;
    if (user.birthdayMonth === currentMonth) {
        discountPercent += 5;
        discountReasons.push('🎂 Birthday +5%');
    }

    const discountAmount = Math.round(subtotal * discountPercent / 100);
    const total = subtotal - discountAmount;

    return { subtotal, discount: discountAmount, discountPercent, total, discountReasons };
};

// Get fabric-specific care instructions
const getCareInstructions = (fabric) => {
    const careGuide = {
        'Silk': [
            "Dry clean only - do not machine wash",
            "Store in a cool, dry place away from direct sunlight",
            "Use a muslin cloth cover for protection",
            "Iron on low heat with a pressing cloth",
            "Avoid perfume or deodorant contact with fabric"
        ],
        'Cotton': [
            "Machine wash cold with similar colors",
            "Tumble dry low or hang dry",
            "Iron on medium heat while slightly damp",
            "Store folded in a cool, dry place",
            "Pre-wash before first wear to prevent shrinkage"
        ],
        'Georgette': [
            "Hand wash in cold water with mild detergent",
            "Do not wring - gently squeeze out water",
            "Hang dry away from direct sunlight",
            "Iron on low heat on reverse side",
            "Store hanging to prevent wrinkles"
        ],
        'Banarasi Silk': [
            "Dry clean only - never machine wash",
            "Store flat with acid-free tissue paper",
            "Air out periodically to prevent moisture damage",
            "Never iron directly - use pressing cloth",
            "Keep away from humidity and direct light"
        ],
        'Velvet': [
            "Professional dry cleaning recommended",
            "Steam to remove wrinkles - never iron directly",
            "Store hanging with padded hanger",
            "Brush gently with soft velvet brush",
            "Avoid crushing or folding"
        ],
        'Rayon': [
            "Hand wash cold or dry clean",
            "Do not wring or twist",
            "Reshape while damp and hang dry",
            "Iron on low heat while slightly damp",
            "Store folded or hanging"
        ]
    };

    // Default care instructions
    return careGuide[fabric] || careGuide['Silk'];
};

// Simulated AI responses based on intent detection
const intentHandlers = {
    // Personal Shopper - Product Search
    productSearch: async (query, context) => {
        const keywords = query.toLowerCase();
        let filteredProducts = [...mockData.products];
        let searchType = 'general';

        // Beach/Vacation search - prioritize this FIRST before other filters
        if (keywords.includes('beach') || keywords.includes('goa') || keywords.includes('vacation') || keywords.includes('resort')) {
            searchType = 'beach';
            filteredProducts = filteredProducts.filter(p =>
                p.occasion.some(o => ['Beach', 'Vacation', 'Resort', 'Pool Party'].includes(o)) ||
                p.category === 'Kaftan' ||
                p.category === 'Dress' && p.tags.some(t => ['beach', 'tropical', 'flowy'].includes(t))
            );
        }
        // Haldi/Yellow search - only if NOT beach search
        else if (keywords.includes('haldi') || keywords.includes('yellow') || keywords.includes('turmeric')) {
            searchType = 'haldi';
            filteredProducts = filteredProducts.filter(p =>
                p.color.toLowerCase().includes('yellow') ||
                p.occasion.some(o => o.toLowerCase().includes('haldi'))
            );
        }
        // Wedding search
        else if (keywords.includes('wedding') || keywords.includes('bridal')) {
            searchType = 'wedding';
            filteredProducts = filteredProducts.filter(p =>
                p.occasion.some(o => o.toLowerCase().includes('wedding'))
            );
        }
        // Red/maroon search
        else if (keywords.includes('red') || keywords.includes('maroon')) {
            searchType = 'red';
            filteredProducts = filteredProducts.filter(p =>
                p.color.toLowerCase().includes('red')
            );
        }
        // Saree search
        else if (keywords.includes('saree') || keywords.includes('sari')) {
            searchType = 'saree';
            filteredProducts = filteredProducts.filter(p =>
                p.category.toLowerCase().includes('saree')
            );
        }

        // Take top 3 results
        const results = filteredProducts.slice(0, 3);

        if (results.length === 0) {
            return {
                type: 'text',
                content: "I couldn't find products matching your exact criteria. Let me show you some popular options instead.",
                products: mockData.products.slice(0, 3)
            };
        }

        // Generate contextual response based on search type
        let responseText = '';
        if (searchType === 'beach') {
            responseText = "For a beach vacation, here are some stunning flowy options perfect for the coastal vibes! 🏖️ Light, comfortable, and absolutely gorgeous:";
        } else if (searchType === 'haldi') {
            responseText = "For the auspicious Haldi ceremony, here are some beautiful yellow outfits that will make you shine: ✨";
        } else if (searchType === 'wedding') {
            responseText = "For a wedding, here are some elegant options that will make you stand out:";
        } else if (searchType === 'red') {
            responseText = "Beautiful red outfits for you! Perfect for celebrations:";
        } else if (searchType === 'saree') {
            responseText = "Here are some gorgeous sarees from our collection:";
        } else {
            responseText = "Based on your preferences, I've found these beautiful pieces for you:";
        }

        return {
            type: 'products',
            content: responseText,
            products: results
        };
    },

    // Size Availability Check - NEW FEATURE
    checkSizeAvailability: async (productId, requestedSize, currentStore) => {
        const product = mockData.products.find(p => p.id === productId);
        const stores = mockData.stores;

        if (!product) {
            return {
                type: 'text',
                content: "I couldn't find that product. Could you tell me which item you're looking for?"
            };
        }

        // Get size inventory
        const productSizeInventory = sizeInventory[productId] || getDefaultSizeInventory(productId);

        // Find stores that have the requested size
        const storesWithSize = [];
        for (const store of stores) {
            const storeInventory = productSizeInventory[store.id];
            if (storeInventory && storeInventory[requestedSize] > 0) {
                storesWithSize.push({
                    ...store,
                    quantity: storeInventory[requestedSize],
                    availableSizes: Object.entries(storeInventory)
                        .filter(([size, qty]) => qty > 0)
                        .map(([size]) => size)
                });
            }
        }

        // Sort by distance (assuming current store is Bandra STORE_001)
        storesWithSize.sort((a, b) => {
            const distA = parseFloat(a.distance) || 0;
            const distB = parseFloat(b.distance) || 0;
            return distA - distB;
        });

        if (storesWithSize.length === 0) {
            // Check what sizes ARE available nearby
            const allAvailableSizes = new Set();
            for (const store of stores) {
                const storeInventory = productSizeInventory[store.id];
                if (storeInventory) {
                    Object.entries(storeInventory).forEach(([size, qty]) => {
                        if (qty > 0) allAvailableSizes.add(size);
                    });
                }
            }

            return {
                type: 'size_unavailable',
                content: `I'm sorry, size ${requestedSize} for the ${product.name} isn't available at any of our nearby stores right now. 😔`,
                product,
                requestedSize,
                alternativeSizes: Array.from(allAvailableSizes),
                suggestion: allAvailableSizes.size > 0
                    ? `However, we do have sizes ${Array.from(allAvailableSizes).join(', ')} available. Would you like to try one of those?`
                    : "Would you like me to check if we can get it shipped from our warehouse?"
            };
        }

        const nearestStore = storesWithSize[0];

        return {
            type: 'size_available',
            content: `Great news! 🎉 I found size ${requestedSize} for the ${product.name}!`,
            product,
            requestedSize,
            nearestStore,
            allStores: storesWithSize,
            reservationOffer: {
                store: nearestStore,
                duration: '12 hours',
                message: `${nearestStore.name} (${nearestStore.distance} away) has ${nearestStore.quantity} in stock. Would you like me to reserve it for 12 hours so you can pick it up?`
            }
        };
    },

    // Inventory Check
    inventoryCheck: async (productId, storeName) => {
        const inventory = mockData.inventory[productId];
        const stores = mockData.stores;

        if (!inventory) {
            return {
                type: 'text',
                content: "I couldn't find inventory information for this product."
            };
        }

        // Find specific store or all stores
        let targetStore = stores.find(s =>
            s.name.toLowerCase().includes(storeName?.toLowerCase() || '')
        );

        const storeAvailability = stores.map(store => {
            const stock = inventory[store.id] || 0;
            return {
                ...store,
                stock,
                available: stock > 0
            };
        });

        const availableStores = storeAvailability.filter(s => s.available);

        if (targetStore) {
            const stock = inventory[targetStore.id];
            if (stock > 0) {
                return {
                    type: 'inventory',
                    content: `Great news! The ${targetStore.name} has ${stock} in stock.`,
                    stores: storeAvailability,
                    targetStore
                };
            } else {
                const nearest = availableStores[0];
                return {
                    type: 'inventory',
                    content: `Sorry, ${targetStore.name} is out of stock. But ${nearest?.name || 'our warehouse'} has it available!`,
                    stores: storeAvailability,
                    suggestion: nearest
                };
            }
        }

        return {
            type: 'inventory',
            content: "Here's the availability across our stores:",
            stores: storeAvailability
        };
    },

    // Reservation with size support
    createReservation: async (productId, storeId, size = null, duration = '12 hours') => {
        const reservationId = `RES${Date.now().toString().slice(-6)}`;
        const product = mockData.products.find(p => p.id === productId);
        const store = mockData.stores.find(s => s.id === storeId);

        return {
            type: 'reservation',
            content: "Your reservation has been confirmed! 🎉",
            reservation: {
                id: reservationId,
                product: product?.name || 'Selected Item',
                size: size,
                store: store?.name || 'Selected Store',
                expiresIn: duration,
                location: store?.address || '',
                message: size
                    ? `Size ${size} has been reserved for you at ${store?.name}. Please visit within ${duration} to try it on!`
                    : `Your item has been reserved at ${store?.name}. Please visit within ${duration}!`
            }
        };
    },

    // Payment - Updated to use cart total with discounts
    processPayment: async (userId, cart, cardType = null) => {
        const user = mockData.users[userId] || mockData.users['USER_123'];

        // Find the requested card or use default
        let card = user.savedCards[0];
        if (cardType) {
            const requestedCard = user.savedCards.find(c =>
                c.type.toLowerCase().includes(cardType.toLowerCase())
            );
            if (requestedCard) card = requestedCard;
        }

        // Calculate cart total with discounts
        const cartTotal = calculateCartTotal(cart, userId);

        await delay(2000); // Simulate payment processing

        const orderId = `ORD${Date.now().toString().slice(-6)}`;
        const transactionId = `TXN${Date.now().toString().slice(-8)}`;

        return {
            type: 'payment',
            content: "Payment successful! 🎉",
            transaction: {
                orderId,
                transactionId,
                subtotal: cartTotal.subtotal,
                discount: cartTotal.discount,
                discountPercent: cartTotal.discountPercent,
                discountReasons: cartTotal.discountReasons,
                amount: cartTotal.total,
                items: cart.map(item => ({ name: item.name, price: item.price, fabric: item.fabric })),
                card: `${card.type} ****${card.last4}`,
                status: 'success'
            }
        };
    },

    // Context handoff - Welcome back message
    welcomeBack: async (userId, mode) => {
        const user = mockData.users[userId] || mockData.users['USER_123'];

        return {
            type: 'welcome',
            content: mode === 'kiosk'
                ? `Welcome to our store, ${user.name.split(' ')[0]}! I see you were browsing our collection online. Would you like to try on any of those items?`
                : `Welcome back, ${user.name.split(' ')[0]}! How can I help you today?`,
            user
        };
    },

    // Post-purchase support - Updated to use actual cart/purchase items
    postPurchaseHelp: async (query, context = {}) => {
        const keywords = query.toLowerCase();

        if (keywords.includes('wash') || keywords.includes('clean') || keywords.includes('care')) {
            // Get items from context - check lastPurchase, cart, or selectedProduct
            const purchasedItems = context.lastPurchase?.items ||
                context.cart ||
                (context.selectedProduct ? [context.selectedProduct] : []);

            if (purchasedItems.length === 0) {
                return {
                    type: 'care',
                    content: "I'd be happy to help with care instructions! Could you tell me which item you'd like care instructions for?",
                    instructions: [],
                    action: "You can ask about any item from your recent purchases or cart."
                };
            }

            // Find the item user is asking about, or use the first/most recent item
            let targetItem = purchasedItems[0];

            // Try to match item name from the query
            for (const item of purchasedItems) {
                const itemNameLower = item.name?.toLowerCase() || '';
                if (keywords.includes('lehenga') && itemNameLower.includes('lehenga')) {
                    targetItem = item;
                    break;
                } else if (keywords.includes('saree') && itemNameLower.includes('saree')) {
                    targetItem = item;
                    break;
                } else if (keywords.includes('dress') && itemNameLower.includes('dress')) {
                    targetItem = item;
                    break;
                } else if (keywords.includes('kurta') && itemNameLower.includes('kurta')) {
                    targetItem = item;
                    break;
                } else if (keywords.includes('kaftan') && itemNameLower.includes('kaftan')) {
                    targetItem = item;
                    break;
                }
            }

            const fabric = targetItem.fabric || 'Silk';
            const careInstructions = getCareInstructions(fabric);

            return {
                type: 'care',
                content: `For your ${targetItem.name} (${fabric}):`,
                instructions: careInstructions,
                action: "Would you like me to schedule a dry cleaning pickup?"
            };
        }

        if (keywords.includes('return') || keywords.includes('exchange')) {
            return {
                type: 'returns',
                content: "Our return policy allows exchanges within 15 days of purchase.",
                action: "Would you like to initiate an exchange?"
            };
        }

        return {
            type: 'text',
            content: "I'm here to help with any post-purchase queries. You can ask about care instructions, returns, styling tips, or reorders!"
        };
    }
};

// Parse size from message
const parseSize = (message) => {
    const sizePatterns = {
        'xxl': 'XXL',
        'xl': 'XL',
        'extra large': 'XL',
        'large': 'L',
        'medium': 'M',
        'small': 'S',
        'xs': 'XS',
        'extra small': 'XS',
        'bigger': 'BIGGER',
        'larger': 'BIGGER',
        'smaller': 'SMALLER',
        'free size': 'Free Size'
    };

    const lowerMessage = message.toLowerCase();
    for (const [pattern, size] of Object.entries(sizePatterns)) {
        if (lowerMessage.includes(pattern)) {
            return size;
        }
    }
    return null;
};

// Determine the next size up or down
const getNextSize = (currentSize, direction) => {
    const sizeOrder = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
    const currentIndex = sizeOrder.indexOf(currentSize);

    if (currentIndex === -1) return 'M'; // Default

    if (direction === 'BIGGER') {
        return sizeOrder[Math.min(currentIndex + 1, sizeOrder.length - 1)];
    } else if (direction === 'SMALLER') {
        return sizeOrder[Math.max(currentIndex - 1, 0)];
    }
    return currentSize;
};

// Main AI processing function
export const processMessage = async (message, context = {}) => {
    const query = message.toLowerCase();

    await delay(800 + Math.random() * 700); // Simulate processing time

    // Size check intent - NEW
    if (query.includes('size') || query.includes('bigger') || query.includes('smaller') ||
        query.includes('larger') || query.includes('doesn\'t fit') || query.includes('too small') ||
        query.includes('too big') || query.includes('too tight') || query.includes('too loose')) {

        let requestedSize = parseSize(message);

        // If user says "bigger" or "smaller", calculate the next size
        if (requestedSize === 'BIGGER' || requestedSize === 'SMALLER') {
            const currentSize = context.selectedProduct?.selectedSize || 'M';
            requestedSize = getNextSize(currentSize, requestedSize);
        }

        // Default to L if asking for bigger, S if asking for smaller
        if (!requestedSize) {
            if (query.includes('bigger') || query.includes('larger') || query.includes('too small') || query.includes('too tight')) {
                requestedSize = 'L';
            } else if (query.includes('smaller') || query.includes('too big') || query.includes('too loose')) {
                requestedSize = 'S';
            } else {
                requestedSize = 'M';
            }
        }

        const response = await intentHandlers.checkSizeAvailability(
            context.selectedProduct?.id || 'SKU_001',
            requestedSize,
            context.currentStore || 'STORE_001'
        );
        return response;
    }

    // Reserve intent (including size reservation)
    if (query.includes('reserve') || query.includes('hold') ||
        (query.includes('yes') && context.lastIntent === 'size_available')) {
        const size = parseSize(message) || context.requestedSize;
        const storeId = context.nearestStore?.id || context.selectedStore?.id || 'STORE_001';

        const response = await intentHandlers.createReservation(
            context.selectedProduct?.id || 'SKU_001',
            storeId,
            size,
            '12 hours'
        );
        return response;
    }

    // Inventory check
    if (query.includes('stock') || query.includes('available') ||
        (query.includes('store') && !query.includes('size'))) {
        const storeMatch = query.match(/(?:at|in)\s+(\w+)/i);
        const storeName = storeMatch ? storeMatch[1] : null;

        const response = await intentHandlers.inventoryCheck(
            context.selectedProduct?.id || 'SKU_001',
            storeName || 'bandra'
        );
        return response;
    }

    // Payment intent - check for checkout keywords
    if (query.includes('buy') || query.includes('purchase') || query.includes('pay') ||
        query.includes('checkout') || query.includes('yes, buy')) {

        // Extract card type from message if specified
        let cardType = null;
        if (query.includes('hdfc')) cardType = 'HDFC';
        else if (query.includes('icici')) cardType = 'ICICI';
        else if (query.includes('sbi')) cardType = 'SBI';
        else if (query.includes('axis')) cardType = 'AXIS';

        // Use cart from context, or create single-item cart from selectedProduct
        const cartToCheckout = context.cart && context.cart.length > 0
            ? context.cart
            : (context.selectedProduct ? [context.selectedProduct] : []);

        if (cartToCheckout.length === 0) {
            return {
                type: 'text',
                content: "Your cart is empty! Add some items first, then I can help you checkout. 🛒"
            };
        }

        const response = await intentHandlers.processPayment(
            context.userId || 'USER_123',
            cartToCheckout,
            cardType
        );
        return response;
    }

    // Post-purchase support - pass full context for item matching
    if (query.includes('wash') || query.includes('care') || query.includes('clean') || query.includes('return')) {
        return await intentHandlers.postPurchaseHelp(query, context);
    }

    // Try on intent in kiosk mode
    if (context.mode === 'kiosk' && (query.includes('try') || query.includes('fitting'))) {
        return {
            type: 'text',
            content: `Of course! The ${context.selectedProduct?.name || 'item'} is available in Aisle 4, Rack B. Head there and our staff will assist you with the fitting room. 👗\n\nAfter you try it on, let me know if you need a different size!`
        };
    }

    // Default: Product search
    return await intentHandlers.productSearch(query, context);
};

// Session management for context handoff
export const getSession = (userId, mode) => {
    const sessionKey = `session_${userId}`;
    const stored = localStorage.getItem(sessionKey);

    if (stored) {
        return JSON.parse(stored);
    }

    return {
        userId,
        mode,
        cart: [],
        recentProducts: [],
        lastStore: null,
        messages: []
    };
};

export const saveSession = (userId, session) => {
    const sessionKey = `session_${userId}`;
    localStorage.setItem(sessionKey, JSON.stringify(session));
};

export const generateWelcomeMessage = async (userId, mode, previousMode) => {
    const session = getSession(userId, mode);
    const user = mockData.users[userId] || mockData.users['USER_123'];

    if (mode === 'kiosk' && session.cart.length > 0) {
        const cartItem = session.cart[0];
        return {
            type: 'welcome',
            content: `Welcome to our store, ${user.name.split(' ')[0]}! 👋\n\nI see you were looking at the ${cartItem.name} online. Great choice! We have it available in Aisle 4.\n\nWould you like to try it on? Just let me know if you need a different size after trying!`,
            showCart: true,
            suggestedAisle: 'Aisle 4, Rack B'
        };
    }

    if (mode === 'app' && session.lastPurchase) {
        return {
            type: 'welcome',
            content: `Welcome back, ${user.name.split(' ')[0]}! 🌟\n\nHope you're loving the ${session.lastPurchase.name} you picked up at our ${session.lastPurchase.store} store!\n\nNeed any styling tips or care instructions?`,
            showLastPurchase: true
        };
    }

    return {
        type: 'welcome',
        content: mode === 'kiosk'
            ? `Welcome to our store! 🛍️\n\nI'm your personal shopping assistant. Scan your phone's QR code or enter your number to access your wishlist and get personalized recommendations!\n\nAfter trying on any item, just tell me if you need a different size - I'll find it at nearby stores!`
            : `Hey there! 👋\n\nI'm your personal shopping assistant. Tell me what you're looking for, and I'll help you find the perfect outfit!\n\nTry saying: "I'm going to a Haldi ceremony in Goa"`,
        isFirstTime: true
    };
};

export default {
    processMessage,
    getSession,
    saveSession,
    generateWelcomeMessage
};
