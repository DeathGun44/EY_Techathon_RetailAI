import React from 'react';
import mockData from '../data/mockData.json';

const CartView = ({ cart, onRemove, userId = 'USER_123' }) => {
    const user = mockData.users[userId] || mockData.users['USER_123'];

    const formatPrice = (price) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(price);
    };

    const getProductEmoji = (category) => {
        const emojis = {
            'Lehenga': '👗',
            'Saree': '🥻',
            'Dress': '👘',
            'Kurta': '👔',
            'Anarkali': '💃',
            'Chaniya Choli': '💫',
            'Co-ord Set': '✨',
            'Sharara': '🌟',
            'Gown': '👸',
            'Salwar Suit': '🌸',
            'Kaftan': '🏖️'
        };
        return emojis[category] || '👗';
    };

    // Calculate loyalty discount
    const calculateDiscount = () => {
        const currentMonth = new Date().getMonth() + 1;
        const isBirthdayMonth = user.birthdayMonth === currentMonth;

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
        if (isBirthdayMonth) {
            discountPercent += 5;
            discountReasons.push('🎂 Birthday +5%');
        }

        return { discountPercent, discountReasons, isBirthdayMonth };
    };

    const subtotal = cart.reduce((sum, item) => sum + item.price, 0);
    const { discountPercent, discountReasons, isBirthdayMonth } = calculateDiscount();
    const discountAmount = Math.round(subtotal * (discountPercent / 100));
    const total = subtotal - discountAmount;

    return (
        <div className="cart-preview">
            <div className="cart-header">
                <span className="cart-title">
                    🛒 Cart
                    {cart.length > 0 && <span className="cart-count">{cart.length}</span>}
                </span>
            </div>

            {cart.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                    Your cart is empty
                </p>
            ) : (
                <>
                    {cart.map((item) => (
                        <div key={item.id} className="cart-item">
                            <div
                                className="cart-item-image"
                                style={{
                                    background: item.image
                                        ? `url(${item.image}) center/cover no-repeat`
                                        : `linear-gradient(135deg, ${item.colorHex}20 0%, ${item.colorHex}40 100%)`
                                }}
                            >
                                {!item.image && getProductEmoji(item.category)}
                            </div>
                            <div className="cart-item-details">
                                <p className="cart-item-name">{item.name}</p>
                                <p className="cart-item-price">{formatPrice(item.price)}</p>
                            </div>
                            <button
                                onClick={() => onRemove?.(item.id)}
                                style={{
                                    background: 'transparent',
                                    border: 'none',
                                    color: 'var(--text-muted)',
                                    cursor: 'pointer',
                                    fontSize: '1rem'
                                }}
                            >
                                ✕
                            </button>
                        </div>
                    ))}

                    {/* Discount Section */}
                    <div className="cart-discount-section" style={{
                        background: 'linear-gradient(135deg, rgba(245, 175, 25, 0.15) 0%, rgba(241, 39, 17, 0.08) 100%)',
                        border: '1px solid rgba(245, 175, 25, 0.3)',
                        borderRadius: 'var(--radius-md)',
                        padding: 'var(--space-sm)',
                        marginTop: 'var(--space-sm)',
                        marginBottom: 'var(--space-sm)'
                    }}>
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 'var(--space-xs)',
                            marginBottom: 'var(--space-xs)'
                        }}>
                            <span style={{ fontSize: '0.75rem' }}>🏷️</span>
                            <span style={{
                                fontSize: '0.75rem',
                                fontWeight: '600',
                                color: '#f5af19'
                            }}>
                                Loyalty Discounts Applied!
                            </span>
                        </div>
                        {discountReasons.map((reason, idx) => (
                            <div key={idx} style={{
                                fontSize: '0.7rem',
                                color: 'var(--text-secondary)',
                                paddingLeft: 'var(--space-md)'
                            }}>
                                ✓ {reason}
                            </div>
                        ))}
                    </div>

                    {/* Price Breakdown */}
                    <div style={{
                        borderTop: '1px solid var(--border-color)',
                        paddingTop: 'var(--space-sm)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 'var(--space-xs)'
                    }}>
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            fontSize: '0.8125rem',
                            color: 'var(--text-secondary)'
                        }}>
                            <span>Subtotal</span>
                            <span>{formatPrice(subtotal)}</span>
                        </div>
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            fontSize: '0.8125rem',
                            color: '#10b981'
                        }}>
                            <span>Discount ({discountPercent}%)</span>
                            <span>-{formatPrice(discountAmount)}</span>
                        </div>
                    </div>

                    <div className="cart-total" style={{
                        background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.2) 0%, rgba(16, 185, 129, 0.05) 100%)',
                        padding: 'var(--space-sm)',
                        borderRadius: 'var(--radius-sm)',
                        marginTop: 'var(--space-sm)'
                    }}>
                        <span style={{ fontWeight: '700' }}>You Pay</span>
                        <span style={{
                            fontWeight: '700',
                            fontSize: '1.125rem',
                            color: '#10b981'
                        }}>
                            {formatPrice(total)}
                        </span>
                    </div>

                    <div style={{
                        fontSize: '0.7rem',
                        color: 'var(--text-muted)',
                        textAlign: 'center',
                        marginTop: 'var(--space-xs)'
                    }}>
                        You save {formatPrice(discountAmount)} 🎉
                    </div>
                </>
            )}
        </div>
    );
};

export default CartView;
