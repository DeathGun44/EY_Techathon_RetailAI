import React, { useState, useRef, useEffect } from 'react';
import MessageBubble from './MessageBubble';
import ModeSwitch from './ModeSwitch';
import CartView from './CartView';
import UserProfilePanel from './UserProfilePanel';
import useChat from '../hooks/useChat';
import mockData from '../data/mockData.json';

const ChatInterface = () => {
    const {
        messages,
        isTyping,
        mode,
        cart,
        selectedProduct,
        sendMessage,
        addToCart,
        removeFromCart,
        switchMode,
        messagesEndRef
    } = useChat('USER_123', 'app');

    const [inputValue, setInputValue] = useState('');
    const [showProfile, setShowProfile] = useState(false);
    const inputRef = useRef(null);
    const user = mockData.users['USER_123'];

    const handleSubmit = (e) => {
        e.preventDefault();
        if (inputValue.trim()) {
            sendMessage(inputValue);
            setInputValue('');
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit(e);
        }
    };

    const handleQuickAction = (action) => {
        sendMessage(action);
    };

    const handleReserve = (product) => {
        addToCart(product);
        sendMessage(`Can I reserve the ${product.name} for a try-on at the Bandra store?`);
    };

    const quickActions = mode === 'app'
        ? [
            "Show me yellow outfits for Haldi",
            "I need a beach dress for Goa",
            "Find me a red wedding saree"
        ]
        : [
            "I need a bigger size",
            "This is too tight, check other stores",
            "Reserve this for 12 hours"
        ];

    return (
        <div className={`app-container ${mode === 'kiosk' ? 'kiosk-mode' : ''}`}>
            {/* User Profile Panel */}
            <UserProfilePanel
                isOpen={showProfile}
                onClose={() => setShowProfile(false)}
                userId="USER_123"
            />

            {/* Sidebar */}
            <aside className="sidebar">
                <div className="sidebar-header">
                    <div className="logo">✨</div>
                    <div>
                        <div className="brand-name">RetailAI</div>
                        <div className="brand-tagline">Your Personal Shopper</div>
                    </div>
                </div>

                {/* Mode Switcher */}
                <ModeSwitch mode={mode} onModeChange={switchMode} />

                {/* User Profile - Clickable */}
                <div
                    className="user-card user-card-clickable"
                    onClick={() => setShowProfile(true)}
                    title="Click to view profile"
                >
                    <div className="user-info">
                        <div className="user-avatar">
                            {user.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div>
                            <div className="user-name">{user.name}</div>
                            <span className={`user-tier ${user.tier.toLowerCase()}`}>
                                ⭐ {user.tier} Member
                            </span>
                        </div>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span>{user.tierPoints} points • Birthday: Dec</span>
                        <span style={{ color: 'var(--text-secondary)' }}>▸</span>
                    </div>
                </div>

                {/* Cart */}
                <CartView cart={cart} onRemove={removeFromCart} />
            </aside>

            {/* Main Chat Area */}
            <main className="chat-area">
                {/* Kiosk Banner */}
                {mode === 'kiosk' && (
                    <div className="kiosk-banner">
                        <span>🏪</span>
                        Welcome to our Bandra Flagship Store
                    </div>
                )}

                {/* Chat Header */}
                <header className="chat-header">
                    <div>
                        <h1 className="chat-title">
                            {mode === 'app' ? 'RetailAI Assistant' : 'In-Store Assistant'}
                        </h1>
                        <p className="chat-subtitle">
                            {mode === 'app'
                                ? 'Your personal AI fashion advisor'
                                : 'Try on recommendations & instant checkout'}
                        </p>
                    </div>
                    <div className="ai-status">
                        <span>Online</span>
                    </div>
                </header>

                {/* Messages */}
                <div className="messages-container">
                    {messages.map((message) => (
                        <MessageBubble
                            key={message.id}
                            message={message}
                            onAddToCart={addToCart}
                            onReserve={handleReserve}
                        />
                    ))}

                    {/* Typing Indicator */}
                    {isTyping && (
                        <div className="message ai">
                            <div className="message-avatar">🤖</div>
                            <div className="typing-indicator">
                                <div className="typing-dots">
                                    <span></span>
                                    <span></span>
                                    <span></span>
                                </div>
                            </div>
                        </div>
                    )}

                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="chat-input-container">
                    <div className="chat-input-wrapper">
                        <textarea
                            ref={inputRef}
                            className="chat-input"
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder={mode === 'app'
                                ? "Tell me what you're looking for..."
                                : "Ask about products, reservations, or try-ons..."}
                            rows={1}
                        />
                        <button
                            className="btn-send"
                            onClick={handleSubmit}
                            disabled={!inputValue.trim() || isTyping}
                        >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M22 2L11 13M22 2L15 22L11 13L2 9L22 2Z" />
                            </svg>
                        </button>
                    </div>

                    {/* Quick Actions */}
                    <div className="quick-actions">
                        {quickActions.map((action, idx) => (
                            <button
                                key={idx}
                                className="quick-action"
                                onClick={() => handleQuickAction(action)}
                            >
                                {action}
                            </button>
                        ))}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default ChatInterface;
