import { useState, useCallback, useRef, useEffect } from 'react';
import { processMessage, getSession, saveSession, generateWelcomeMessage } from '../services/aiService';

export const useChat = (userId = 'USER_123', initialMode = 'app') => {
    const [messages, setMessages] = useState([]);
    const [isTyping, setIsTyping] = useState(false);
    const [mode, setMode] = useState(initialMode);
    const [cart, setCart] = useState([]);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [context, setContext] = useState({});
    const messagesEndRef = useRef(null);

    // Initialize with welcome message
    useEffect(() => {
        const initChat = async () => {
            const session = getSession(userId, mode);
            if (session.cart) setCart(session.cart);

            setIsTyping(true);
            const welcome = await generateWelcomeMessage(userId, mode, null);

            setMessages([{
                id: Date.now(),
                role: 'ai',
                content: welcome.content,
                type: welcome.type,
                timestamp: new Date(),
                data: welcome
            }]);
            setIsTyping(false);
        };

        initChat();
    }, [userId, mode]);

    // Scroll to bottom on new messages
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    // Send message function
    const sendMessage = useCallback(async (text) => {
        if (!text.trim()) return;

        // Add user message
        const userMessage = {
            id: Date.now(),
            role: 'user',
            content: text,
            timestamp: new Date()
        };

        setMessages(prev => [...prev, userMessage]);
        setIsTyping(true);

        try {
            // Process with AI
            const response = await processMessage(text, {
                userId,
                mode,
                selectedProduct,
                cart,
                ...context
            });

            // Add AI response
            const aiMessage = {
                id: Date.now() + 1,
                role: 'ai',
                content: response.content,
                type: response.type,
                timestamp: new Date(),
                data: response
            };

            setMessages(prev => [...prev, aiMessage]);

            // Update context based on response
            if (response.products && response.products.length > 0) {
                setSelectedProduct(response.products[0]);
                setContext(prev => ({ ...prev, selectedProduct: response.products[0] }));
            }

            // Handle size availability context
            if (response.type === 'size_available') {
                setContext(prev => ({
                    ...prev,
                    lastIntent: 'size_available',
                    requestedSize: response.requestedSize,
                    nearestStore: response.nearestStore,
                    selectedProduct: response.product
                }));
            }

            // Handle reservation context
            if (response.type === 'reservation') {
                setContext(prev => ({
                    ...prev,
                    lastIntent: 'reservation',
                    lastReservation: response.reservation
                }));
            }

            // Handle successful payment - clear cart and store purchase history
            if (response.type === 'payment' && response.transaction?.status === 'success') {
                // Store last purchase for care instructions
                setContext(prev => ({
                    ...prev,
                    lastIntent: 'payment',
                    lastPurchase: {
                        orderId: response.transaction.orderId,
                        items: response.transaction.items || cart,
                        total: response.transaction.amount,
                        date: new Date().toISOString()
                    }
                }));

                // Clear cart after successful payment
                setCart([]);
                saveSession(userId, {
                    cart: [],
                    lastPurchase: {
                        orderId: response.transaction.orderId,
                        items: response.transaction.items || cart,
                        total: response.transaction.amount
                    }
                });
            }

        } catch (error) {
            console.error('Error processing message:', error);
            setMessages(prev => [...prev, {
                id: Date.now() + 1,
                role: 'ai',
                content: "I apologize, but I encountered an issue. Please try again.",
                type: 'error',
                timestamp: new Date()
            }]);
        } finally {
            setIsTyping(false);
        }
    }, [userId, mode, selectedProduct, cart, context]);

    // Add to cart function
    const addToCart = useCallback((product) => {
        setCart(prev => {
            const exists = prev.find(p => p.id === product.id);
            if (exists) return prev;

            const newCart = [...prev, product];
            saveSession(userId, { cart: newCart });
            return newCart;
        });
        setSelectedProduct(product);
        setContext(prev => ({ ...prev, selectedProduct: product }));
    }, [userId]);

    // Remove from cart
    const removeFromCart = useCallback((productId) => {
        setCart(prev => {
            const newCart = prev.filter(p => p.id !== productId);
            saveSession(userId, { cart: newCart });
            return newCart;
        });
    }, [userId]);

    // Switch mode (App <-> Kiosk)
    const switchMode = useCallback(async (newMode) => {
        setMode(newMode);
        setIsTyping(true);

        // Generate context-aware welcome for mode switch
        const welcome = await generateWelcomeMessage(userId, newMode, mode);

        setMessages([{
            id: Date.now(),
            role: 'ai',
            content: welcome.content,
            type: welcome.type,
            timestamp: new Date(),
            data: welcome
        }]);

        setIsTyping(false);
    }, [userId, mode]);

    // Clear chat
    const clearChat = useCallback(() => {
        setMessages([]);
        setContext({});
    }, []);

    return {
        messages,
        isTyping,
        mode,
        cart,
        selectedProduct,
        sendMessage,
        addToCart,
        removeFromCart,
        switchMode,
        clearChat,
        messagesEndRef
    };
};

export default useChat;
