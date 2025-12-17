import React from 'react';

const MessageBubble = ({ message, onAddToCart, onReserve }) => {
    const formatTime = (date) => {
        return new Date(date).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const formatPrice = (price) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(price);
    };

    const renderContent = () => {
        const { type, data } = message;

        // Render special content types
        if (type === 'products' && data?.products) {
            return (
                <>
                    <p className="message-text">{message.content}</p>
                    <ProductCarouselInline
                        products={data.products}
                        onAddToCart={onAddToCart}
                        onReserve={onReserve}
                    />
                </>
            );
        }

        if (type === 'reservation' && data?.reservation) {
            return (
                <>
                    <p className="message-text">{message.content}</p>
                    <div className="reservation-card">
                        <div className="reservation-header">
                            <span>✅</span> Reservation Confirmed
                        </div>
                        <div className="reservation-details">
                            <p><span>Reservation ID:</span> #{data.reservation.id}</p>
                            <p><span>Item:</span> {data.reservation.product}</p>
                            {data.reservation.size && (
                                <p><span>Size:</span> {data.reservation.size}</p>
                            )}
                            <p><span>Store:</span> {data.reservation.store}</p>
                            <p><span>Valid for:</span> {data.reservation.expiresIn}</p>
                            {data.reservation.location && (
                                <p><span>Address:</span> {data.reservation.location}</p>
                            )}
                        </div>
                        {data.reservation.message && (
                            <div style={{
                                marginTop: 'var(--space-md)',
                                padding: 'var(--space-sm)',
                                background: 'rgba(16, 185, 129, 0.15)',
                                borderRadius: 'var(--radius-sm)',
                                fontSize: '0.875rem'
                            }}>
                                ⏰ {data.reservation.message}
                            </div>
                        )}
                    </div>
                </>
            );
        }

        if (type === 'inventory' && data?.stores) {
            return (
                <>
                    <p className="message-text">{message.content}</p>
                    <div className="store-availability">
                        {data.stores.map((store) => (
                            <div key={store.id} className="store-item">
                                <div>
                                    <span className="store-name">{store.name}</span>
                                    <span className="store-distance"> • {store.distance}</span>
                                </div>
                                <span className={`store-stock ${store.available ? 'in-stock' : 'out-of-stock'}`}>
                                    {store.available ? `${store.stock} in stock` : 'Out of stock'}
                                </span>
                            </div>
                        ))}
                    </div>
                </>
            );
        }

        if (type === 'loyalty' && data?.offer) {
            const { offer } = data;
            return (
                <>
                    <p className="message-text">{message.content}</p>
                    <div className="loyalty-offer">
                        <div className="offer-badge">
                            <span>🏷️</span> {offer.tier} Member Exclusive
                        </div>
                        <p className="offer-details">
                            {offer.isBirthdayMonth && "🎂 It's your birthday month! "}
                            You get <strong>{offer.discount}% off</strong> on this purchase!
                        </p>
                        <div className="price-breakdown">
                            <div className="price-row">
                                <span>Original Price</span>
                                <span>{formatPrice(offer.originalPrice)}</span>
                            </div>
                            <div className="price-row">
                                <span>Discount ({offer.discount}%)</span>
                                <span style={{ color: '#10b981' }}>-{formatPrice(offer.discountAmount)}</span>
                            </div>
                            <div className="price-row total">
                                <span>Final Price</span>
                                <span>{formatPrice(offer.finalPrice)}</span>
                            </div>
                        </div>
                    </div>
                </>
            );
        }

        if (type === 'payment' && data?.transaction) {
            const { transaction } = data;
            return (
                <div className="payment-success">
                    <div className="payment-icon">✓</div>
                    <h3 className="payment-title">Payment Successful!</h3>
                    <p className="order-id">Order #{transaction.orderId}</p>

                    {/* Items purchased */}
                    {transaction.items && transaction.items.length > 0 && (
                        <div style={{
                            marginTop: 'var(--space-md)',
                            textAlign: 'left',
                            background: 'rgba(16, 185, 129, 0.1)',
                            padding: 'var(--space-md)',
                            borderRadius: 'var(--radius-md)'
                        }}>
                            <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: 'var(--space-sm)' }}>
                                Items Purchased:
                            </div>
                            {transaction.items.map((item, idx) => (
                                <div key={idx} style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    marginBottom: '4px',
                                    fontSize: '0.875rem'
                                }}>
                                    <span>{item.name}</span>
                                    <span>{formatPrice(item.price)}</span>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Price breakdown */}
                    <div className="reservation-details" style={{ marginTop: 'var(--space-md)', textAlign: 'left' }}>
                        {transaction.subtotal && (
                            <p><span>Subtotal:</span> {formatPrice(transaction.subtotal)}</p>
                        )}
                        {transaction.discount > 0 && (
                            <p style={{ color: '#10b981' }}>
                                <span>Discount ({transaction.discountPercent}%):</span> -{formatPrice(transaction.discount)}
                                {transaction.discountReasons && (
                                    <span style={{
                                        display: 'block',
                                        fontSize: '0.75rem',
                                        color: 'var(--text-muted)',
                                        marginTop: '2px'
                                    }}>
                                        {transaction.discountReasons.join(' + ')}
                                    </span>
                                )}
                            </p>
                        )}
                        <p style={{ fontWeight: 600, fontSize: '1.125rem', color: '#10b981' }}>
                            <span>Total Paid:</span> {formatPrice(transaction.amount)}
                        </p>
                        <p><span>Card Used:</span> {transaction.card}</p>
                        <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                            <span>Transaction ID:</span> {transaction.transactionId}
                        </p>
                    </div>
                </div>
            );
        }

        if (type === 'care' && data?.instructions) {
            return (
                <>
                    <p className="message-text">{message.content}</p>
                    <div className="care-instructions" style={{
                        background: 'var(--bg-glass)',
                        padding: 'var(--space-md)',
                        borderRadius: 'var(--radius-md)',
                        marginTop: 'var(--space-sm)'
                    }}>
                        <ul style={{ paddingLeft: '1.25rem', margin: 0 }}>
                            {data.instructions.map((instruction, idx) => (
                                <li key={idx} style={{ marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>
                                    {instruction}
                                </li>
                            ))}
                        </ul>
                        {data.action && (
                            <p style={{ marginTop: 'var(--space-md)', fontWeight: 500 }}>
                                {data.action}
                            </p>
                        )}
                    </div>
                </>
            );
        }

        // Size Available - NEW
        if (type === 'size_available' && data?.reservationOffer) {
            return (
                <>
                    <p className="message-text">{message.content}</p>
                    <div style={{
                        background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.2) 0%, rgba(16, 185, 129, 0.05) 100%)',
                        border: '1px solid rgba(16, 185, 129, 0.5)',
                        borderRadius: 'var(--radius-lg)',
                        padding: 'var(--space-lg)',
                        marginTop: 'var(--space-md)'
                    }}>
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 'var(--space-sm)',
                            marginBottom: 'var(--space-md)'
                        }}>
                            <span style={{ fontSize: '1.5rem' }}>📍</span>
                            <div>
                                <div style={{ fontWeight: 600, color: '#10b981' }}>
                                    Size {data.requestedSize} Found!
                                </div>
                                <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                                    {data.nearestStore.name} • {data.nearestStore.distance} away
                                </div>
                            </div>
                        </div>

                        <p style={{ fontSize: '0.9375rem', marginBottom: 'var(--space-md)' }}>
                            {data.reservationOffer.message}
                        </p>

                        {data.allStores && data.allStores.length > 1 && (
                            <div style={{
                                fontSize: '0.8125rem',
                                color: 'var(--text-muted)',
                                marginBottom: 'var(--space-md)',
                                paddingTop: 'var(--space-sm)',
                                borderTop: '1px solid rgba(255,255,255,0.1)'
                            }}>
                                Also available at: {data.allStores.slice(1).map(s => s.name).join(', ')}
                            </div>
                        )}

                        <div style={{
                            background: 'rgba(16, 185, 129, 0.2)',
                            padding: 'var(--space-sm) var(--space-md)',
                            borderRadius: 'var(--radius-sm)',
                            fontSize: '0.8125rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 'var(--space-sm)'
                        }}>
                            <span>⏰</span>
                            <span>Reply "Yes, reserve it" to hold for 12 hours</span>
                        </div>
                    </div>
                </>
            );
        }

        // Size Unavailable - NEW
        if (type === 'size_unavailable') {
            return (
                <>
                    <p className="message-text">{message.content}</p>
                    <div style={{
                        background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.15) 0%, rgba(239, 68, 68, 0.05) 100%)',
                        border: '1px solid rgba(239, 68, 68, 0.3)',
                        borderRadius: 'var(--radius-lg)',
                        padding: 'var(--space-lg)',
                        marginTop: 'var(--space-md)'
                    }}>
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 'var(--space-sm)',
                            marginBottom: 'var(--space-md)'
                        }}>
                            <span style={{ fontSize: '1.25rem' }}>📏</span>
                            <span style={{ fontWeight: 500 }}>Size {data.requestedSize} not available nearby</span>
                        </div>

                        {data.alternativeSizes && data.alternativeSizes.length > 0 && (
                            <div style={{ marginBottom: 'var(--space-md)' }}>
                                <div style={{
                                    fontSize: '0.8125rem',
                                    color: 'var(--text-secondary)',
                                    marginBottom: 'var(--space-sm)'
                                }}>
                                    Available sizes nearby:
                                </div>
                                <div style={{ display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap' }}>
                                    {data.alternativeSizes.map(size => (
                                        <span key={size} style={{
                                            background: 'var(--bg-glass)',
                                            border: '1px solid var(--border-color)',
                                            padding: '4px 12px',
                                            borderRadius: 'var(--radius-full)',
                                            fontSize: '0.8125rem'
                                        }}>
                                            {size}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {data.suggestion && (
                            <p style={{ fontSize: '0.9375rem', color: 'var(--text-secondary)' }}>
                                {data.suggestion}
                            </p>
                        )}
                    </div>
                </>
            );
        }

        // Default text message
        return <p className="message-text">{message.content}</p>;
    };

    return (
        <div className={`message ${message.role}`}>
            <div className="message-avatar">
                {message.role === 'ai' ? '🤖' : '👤'}
            </div>
            <div className="message-content">
                {renderContent()}
                <span className="message-time">{formatTime(message.timestamp)}</span>
            </div>
        </div>
    );
};

// Inline product carousel for message bubbles
const ProductCarouselInline = ({ products, onAddToCart, onReserve }) => {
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

    return (
        <div className="product-carousel">
            <div className="carousel-container">
                {products.map((product) => (
                    <div key={product.id} className="product-card">
                        <div
                            className="product-image"
                            style={{
                                background: product.image
                                    ? `url(${product.image}) center/cover no-repeat`
                                    : `linear-gradient(135deg, ${product.colorHex}20 0%, ${product.colorHex}40 100%)`
                            }}
                        >
                            {!product.image && <span>{getProductEmoji(product.category)}</span>}
                            {product.discount > 0 && (
                                <span className="product-discount">-{product.discount}%</span>
                            )}
                        </div>

                        <div className="product-info">
                            <h4 className="product-name" title={product.name}>
                                {product.name}
                            </h4>
                            <p className="product-category">
                                {product.category} • {product.fabric}
                            </p>

                            <div className="product-price">
                                <span className="price-current">
                                    {formatPrice(product.price)}
                                </span>
                                {product.originalPrice > product.price && (
                                    <span className="price-original">
                                        {formatPrice(product.originalPrice)}
                                    </span>
                                )}
                            </div>

                            <div className="product-rating">
                                <span className="rating-star">★</span>
                                <span>{product.rating}</span>
                                <span>({product.reviews})</span>
                            </div>
                        </div>

                        <div className="product-actions">
                            <button
                                className="btn-add-cart"
                                onClick={() => onAddToCart?.(product)}
                            >
                                Add to Cart
                            </button>
                            <button
                                className="btn-reserve"
                                onClick={() => onReserve?.(product)}
                            >
                                Reserve
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default MessageBubble;
