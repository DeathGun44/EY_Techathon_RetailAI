import React from 'react';

const ProductCarousel = ({ products, onAddToCart, onReserve }) => {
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

    if (!products || products.length === 0) return null;

    return (
        <div className="product-carousel">
            <div className="carousel-container">
                {products.map((product) => (
                    <div key={product.id} className="product-card">
                        <div
                            className="product-image"
                            style={{
                                background: `linear-gradient(135deg, ${product.colorHex}20 0%, ${product.colorHex}40 100%)`
                            }}
                        >
                            <span>{getProductEmoji(product.category)}</span>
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
                                <span>({product.reviews} reviews)</span>
                            </div>
                        </div>

                        <div className="product-actions">
                            <button
                                className="btn-add-cart"
                                onClick={() => onAddToCart(product)}
                            >
                                Add to Cart
                            </button>
                            <button
                                className="btn-reserve"
                                onClick={() => onReserve(product)}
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

export default ProductCarousel;
