import React, { useState, useEffect } from 'react';

function CheckoutModal({ isOpen, onClose, cart, appliedPromo, user, onOrderComplete }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Credit Card');
  
  // Card states
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCVV, setCardCVV] = useState('');
  
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      // Prefill details if user session is active
      if (user) {
        setName(user.name || '');
        setEmail(user.email || '');
      }
    } else {
      document.body.style.overflow = 'auto';
    }
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [isOpen, user]);

  const getSubtotal = () => {
    return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  };

  const getDiscount = () => {
    const subtotal = getSubtotal();
    return appliedPromo === 'BELLA20' ? subtotal * 0.2 : 0;
  };

  const getTotal = () => {
    return getSubtotal() - getDiscount();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);

    const orderData = {
      name,
      email,
      address,
      phone,
      payment_method: paymentMethod,
      items: cart,
      total_price: getTotal(),
      coupon_code: appliedPromo || ''
    };

    fetch('/api/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(orderData)
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          alert(`Grazie Mille! Your gourmet order has been successfully placed. Order ID: #${data.order_id}`);
          onOrderComplete();
        } else {
          alert('Failed to place order: ' + (data.error || 'Unknown error.'));
        }
      })
      .catch((err) => {
        console.error('Checkout error:', err);
        alert('Server connectivity error. Please try again.');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  if (!isOpen) return null;

  return (
    <div className="checkout-overlay active" id="checkoutOverlay">
      <div className="checkout-card" id="checkoutCard">
        <button className="checkout-close" id="checkoutCloseBtn" aria-label="Close checkout" onClick={onClose}>
          <i className="fas fa-times"></i>
        </button>
        
        <div className="checkout-header">
          <h2 className="font-serif">Cassa <span className="gold-text">Checkout</span></h2>
          <p className="font-serif">Secure Italian Fine-Dining Order Submission</p>
        </div>
        
        <div className="checkout-body">
          <form id="checkoutForm" onSubmit={handleSubmit}>
            <div className="checkout-grid">
              
              {/* Shipping Form */}
              <div className="checkout-section">
                <h4 className="checkout-subtitle font-serif">1. Delivery Destination</h4>
                
                <div className="form-group-custom">
                  <label className="auth-label">Full Name</label>
                  <input 
                    type="text" 
                    className="auth-input" 
                    placeholder="e.g. Giovanni Bianchi" 
                    required 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                
                <div className="auth-form-row">
                  <div className="form-group-custom" style={{ textAlign: 'left' }}>
                    <label className="auth-label">Email Address</label>
                    <input 
                      type="email" 
                      className="auth-input" 
                      placeholder="e.g. giovanni@example.com" 
                      required 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                  <div className="form-group-custom" style={{ textAlign: 'left' }}>
                    <label className="auth-label">Phone Number</label>
                    <input 
                      type="tel" 
                      className="auth-input" 
                      placeholder="e.g. +39 333 444 5555" 
                      required 
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                </div>
                
                <div className="form-group-custom" style={{ marginTop: '15px' }}>
                  <label className="auth-label">Delivery Address</label>
                  <textarea 
                    className="auth-input" 
                    rows="3" 
                    placeholder="e.g. Via della Scala 15, Firenze, FI" 
                    required 
                    style={{ resize: 'none', fontFamily: 'inherit' }}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  ></textarea>
                </div>
              </div>
              
              {/* Payment Form */}
              <div className="checkout-section">
                <h4 className="checkout-subtitle font-serif">2. Premium Settlement</h4>
                
                <div className="payment-methods">
                  <label className={`payment-method-card ${paymentMethod === 'Credit Card' ? 'active' : ''}`} id="payCardLabel" onClick={() => setPaymentMethod('Credit Card')}>
                    <input type="radio" name="paymentMethod" value="Credit Card" checked={paymentMethod === 'Credit Card'} readOnly />
                    <i className="far fa-credit-card"></i>
                    <span>Credit Card</span>
                  </label>
                  <label className={`payment-method-card ${paymentMethod === 'Cash on Delivery' ? 'active' : ''}`} id="payCashLabel" onClick={() => setPaymentMethod('Cash on Delivery')}>
                    <input type="radio" name="paymentMethod" value="Cash on Delivery" checked={paymentMethod === 'Cash on Delivery'} readOnly />
                    <i className="fas fa-truck"></i>
                    <span>Cash on Delivery</span>
                  </label>
                </div>
                
                {paymentMethod === 'Credit Card' && (
                  <div id="cardDetailsBlock">
                    <div className="form-group-custom" style={{ marginTop: '15px' }}>
                      <label className="auth-label">Card Number</label>
                      <input 
                        type="text" 
                        className="auth-input" 
                        placeholder="1234 5678 9101 1121" 
                        minLength="16" 
                        maxLength="19" 
                        required 
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                      />
                    </div>
                    
                    <div className="auth-form-row" style={{ marginTop: '15px' }}>
                      <div className="form-group-custom" style={{ textAlign: 'left' }}>
                        <label className="auth-label">Expiry Date</label>
                        <input 
                          type="text" 
                          className="auth-input" 
                          placeholder="MM/YY" 
                          maxLength="5" 
                          required 
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                        />
                      </div>
                      <div className="form-group-custom" style={{ textAlign: 'left' }}>
                        <label className="auth-label">CVV</label>
                        <input 
                          type="password" 
                          className="auth-input" 
                          placeholder="•••" 
                          maxLength="3" 
                          required 
                          value={cardCVV}
                          onChange={(e) => setCardCVV(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                )}
                
                <div className="checkout-summary-box">
                  <div className="summary-line font-serif">
                    <span>Order Total:</span>
                    <span id="checkoutSummaryTotal" className="gold-text">${getTotal().toFixed(2)}</span>
                  </div>
                </div>
                
                <button type="submit" className="btn-luxe btn-primary checkout-submit-btn" id="checkoutSubmitBtn" disabled={loading}>
                  {loading ? <><i className="fas fa-spinner fa-spin"></i> Processing Gourmet Order...</> : 'Complete Payment & Order'}
                </button>
              </div>
              
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default CheckoutModal;
