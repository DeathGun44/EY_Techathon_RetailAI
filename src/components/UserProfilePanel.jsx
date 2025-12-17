import React, { useState } from 'react';
import mockData from '../data/mockData.json';

const UserProfilePanel = ({ isOpen, onClose, userId = 'USER_123' }) => {
    const [activeTab, setActiveTab] = useState('profile');
    const [showAddCard, setShowAddCard] = useState(false);
    const user = mockData.users[userId];

    // Mock order history
    const orderHistory = [
        {
            id: 'ORD-2024-1215',
            date: '2024-12-15',
            items: ['Golden Sunshine Lehenga', 'Ruby Red Saree'],
            total: 21000,
            status: 'Delivered',
            statusColor: '#10b981'
        },
        {
            id: 'ORD-2024-1201',
            date: '2024-12-01',
            items: ['Lavender Salwar Suit'],
            total: 3200,
            status: 'Delivered',
            statusColor: '#10b981'
        },
        {
            id: 'ORD-2024-1118',
            date: '2024-11-18',
            items: ['Tropical Breeze Dress', 'Beach Kaftan'],
            total: 4700,
            status: 'Delivered',
            statusColor: '#10b981'
        }
    ];

    // Tier benefits
    const tierBenefits = {
        Silver: {
            discount: 10,
            perks: [
                '10% off on all purchases',
                'Early access to sales',
                'Free shipping on orders above ₹2,000',
                'Birthday month bonus: Extra 5% off'
            ],
            nextTier: 'Gold',
            pointsNeeded: 5000 - user.tierPoints
        },
        Gold: {
            discount: 15,
            perks: [
                '15% off on all purchases',
                'Priority customer support',
                'Free shipping on all orders',
                'Exclusive Gold member events',
                'Birthday month bonus: Extra 10% off'
            ],
            nextTier: 'Platinum',
            pointsNeeded: 10000 - user.tierPoints
        },
        Platinum: {
            discount: 20,
            perks: [
                '20% off on all purchases',
                'Personal stylist consultation',
                'Free same-day delivery',
                'VIP access to new collections',
                'Birthday month bonus: Extra 15% off'
            ],
            nextTier: null,
            pointsNeeded: 0
        }
    };

    const currentBenefits = tierBenefits[user.tier] || tierBenefits.Silver;

    const formatPrice = (price) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(price);
    };

    const formatDate = (dateStr) => {
        return new Date(dateStr).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };

    if (!isOpen) return null;

    return (
        <div className="profile-overlay" onClick={onClose}>
            <div className="profile-panel" onClick={(e) => e.stopPropagation()}>
                {/* Header */}
                <div className="profile-header">
                    <div className="profile-header-content">
                        <div className="profile-avatar-large">
                            {user.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div>
                            <h2 className="profile-name">{user.name}</h2>
                            <div className={`profile-tier-badge ${user.tier.toLowerCase()}`}>
                                ⭐ {user.tier} Member
                            </div>
                        </div>
                    </div>
                    <button className="profile-close" onClick={onClose}>✕</button>
                </div>

                {/* Loyalty Points Card */}
                <div className="loyalty-points-card">
                    <div className="points-display">
                        <span className="points-number">{user.tierPoints.toLocaleString()}</span>
                        <span className="points-label">Loyalty Points</span>
                    </div>
                    {currentBenefits.nextTier && (
                        <div className="points-progress">
                            <div className="points-progress-bar">
                                <div
                                    className="points-progress-fill"
                                    style={{ width: `${(user.tierPoints / (user.tierPoints + currentBenefits.pointsNeeded)) * 100}%` }}
                                ></div>
                            </div>
                            <span className="points-next-tier">
                                {currentBenefits.pointsNeeded} more points to {currentBenefits.nextTier}
                            </span>
                        </div>
                    )}
                </div>

                {/* Tabs */}
                <div className="profile-tabs">
                    <button
                        className={`profile-tab ${activeTab === 'profile' ? 'active' : ''}`}
                        onClick={() => setActiveTab('profile')}
                    >
                        Profile
                    </button>
                    <button
                        className={`profile-tab ${activeTab === 'orders' ? 'active' : ''}`}
                        onClick={() => setActiveTab('orders')}
                    >
                        Orders
                    </button>
                    <button
                        className={`profile-tab ${activeTab === 'payments' ? 'active' : ''}`}
                        onClick={() => setActiveTab('payments')}
                    >
                        Payments
                    </button>
                    <button
                        className={`profile-tab ${activeTab === 'benefits' ? 'active' : ''}`}
                        onClick={() => setActiveTab('benefits')}
                    >
                        Benefits
                    </button>
                </div>

                {/* Tab Content */}
                <div className="profile-content">
                    {/* Profile Tab */}
                    {activeTab === 'profile' && (
                        <div className="tab-content">
                            <div className="info-section">
                                <h3>Personal Information</h3>
                                <div className="info-grid">
                                    <div className="info-item">
                                        <span className="info-label">Email</span>
                                        <span className="info-value">{user.email}</span>
                                    </div>
                                    <div className="info-item">
                                        <span className="info-label">Phone</span>
                                        <span className="info-value">{user.phone}</span>
                                    </div>
                                    <div className="info-item">
                                        <span className="info-label">Birthday Month</span>
                                        <span className="info-value">December 🎂</span>
                                    </div>
                                </div>
                            </div>

                            <div className="info-section">
                                <h3>Saved Addresses</h3>
                                {user.addresses.map((addr, idx) => (
                                    <div key={idx} className="address-card">
                                        <span className="address-type">{addr.type}</span>
                                        <span className="address-text">{addr.address}</span>
                                    </div>
                                ))}
                            </div>

                            <div className="info-section">
                                <h3>Style Preferences</h3>
                                <div className="preferences-grid">
                                    <div className="pref-item">
                                        <span className="pref-label">Favorite Colors</span>
                                        <div className="pref-colors">
                                            {user.preferences.favoriteColors.map(color => (
                                                <span key={color} className="color-tag">{color}</span>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="pref-item">
                                        <span className="pref-label">Preferred Fabric</span>
                                        <span className="pref-value">{user.preferences.preferredFabric}</span>
                                    </div>
                                    <div className="pref-item">
                                        <span className="pref-label">Size (Top)</span>
                                        <span className="pref-value">{user.preferences.sizeTop}</span>
                                    </div>
                                    <div className="pref-item">
                                        <span className="pref-label">Size (Bottom)</span>
                                        <span className="pref-value">{user.preferences.sizeBottom}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Orders Tab */}
                    {activeTab === 'orders' && (
                        <div className="tab-content">
                            <h3>Order History</h3>
                            <div className="orders-list">
                                {orderHistory.map(order => (
                                    <div key={order.id} className="order-card">
                                        <div className="order-header">
                                            <span className="order-id">{order.id}</span>
                                            <span
                                                className="order-status"
                                                style={{ color: order.statusColor }}
                                            >
                                                {order.status}
                                            </span>
                                        </div>
                                        <div className="order-date">{formatDate(order.date)}</div>
                                        <div className="order-items">
                                            {order.items.map((item, idx) => (
                                                <span key={idx} className="order-item-name">{item}</span>
                                            ))}
                                        </div>
                                        <div className="order-total">
                                            Total: {formatPrice(order.total)}
                                        </div>
                                        <div className="order-actions">
                                            <button className="btn-order-action">View Details</button>
                                            <button className="btn-order-action">Buy Again</button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Payments Tab */}
                    {activeTab === 'payments' && (
                        <div className="tab-content">
                            <div className="section-header">
                                <h3>Saved Payment Methods</h3>
                                <button
                                    className="btn-add-new"
                                    onClick={() => setShowAddCard(!showAddCard)}
                                >
                                    + Add New
                                </button>
                            </div>

                            {showAddCard && (
                                <div className="add-card-form">
                                    <div className="form-group">
                                        <label>Card Number</label>
                                        <input type="text" placeholder="1234 5678 9012 3456" />
                                    </div>
                                    <div className="form-row">
                                        <div className="form-group">
                                            <label>Expiry</label>
                                            <input type="text" placeholder="MM/YY" />
                                        </div>
                                        <div className="form-group">
                                            <label>CVV</label>
                                            <input type="text" placeholder="123" />
                                        </div>
                                    </div>
                                    <button className="btn-save-card">Save Card</button>
                                </div>
                            )}

                            <div className="cards-list">
                                {user.savedCards.map((card, idx) => (
                                    <div key={idx} className="payment-card">
                                        <div className="card-icon">
                                            {card.type === 'HDFC' ? '🏦' : '💳'}
                                        </div>
                                        <div className="card-details">
                                            <span className="card-type">{card.type} Bank</span>
                                            <span className="card-number">•••• •••• •••• {card.last4}</span>
                                            <span className="card-expiry">Expires {card.expiry}</span>
                                        </div>
                                        <div className="card-actions">
                                            {idx === 0 && <span className="card-default">Default</span>}
                                            <button className="btn-card-remove">Remove</button>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="other-methods">
                                <h4>Other Payment Options</h4>
                                <div className="payment-options">
                                    <div className="payment-option">
                                        <span>📱</span> UPI / GPay / PhonePe
                                    </div>
                                    <div className="payment-option">
                                        <span>🏪</span> Cash on Delivery
                                    </div>
                                    <div className="payment-option">
                                        <span>💰</span> EMI (0% interest available)
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Benefits Tab */}
                    {activeTab === 'benefits' && (
                        <div className="tab-content">
                            <div className="current-tier-card">
                                <div className="tier-icon">
                                    {user.tier === 'Silver' ? '🥈' : user.tier === 'Gold' ? '🥇' : '💎'}
                                </div>
                                <div className="tier-info">
                                    <h3>{user.tier} Member</h3>
                                    <p>{currentBenefits.discount}% discount on all purchases</p>
                                </div>
                            </div>

                            <div className="benefits-section">
                                <h4>Your {user.tier} Benefits</h4>
                                <ul className="benefits-list">
                                    {currentBenefits.perks.map((perk, idx) => (
                                        <li key={idx} className="benefit-item">
                                            <span className="benefit-check">✓</span>
                                            {perk}
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {/* Birthday Bonus Highlight */}
                            <div className="birthday-bonus-card">
                                <span className="birthday-icon">🎂</span>
                                <div>
                                    <h4>It's Your Birthday Month!</h4>
                                    <p>Enjoy an extra 5% off on all purchases this December</p>
                                </div>
                            </div>

                            {currentBenefits.nextTier && (
                                <div className="next-tier-section">
                                    <h4>Unlock {currentBenefits.nextTier} Status</h4>
                                    <p>Earn {currentBenefits.pointsNeeded} more points to enjoy:</p>
                                    <ul className="next-tier-perks">
                                        {tierBenefits[currentBenefits.nextTier]?.perks.slice(0, 3).map((perk, idx) => (
                                            <li key={idx}>{perk}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default UserProfilePanel;
