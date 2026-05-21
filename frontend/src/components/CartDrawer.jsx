import React, { useState, useEffect } from 'react';

function CartDrawer({ isOpen, onClose, cart, onUpdateQty, onRemove, onCheckout, appliedPromo, onApplyPromo }) {
  const [promoCode, setPromoCode] = useState('');
  const [promoError, setPromoError] = useState('');
  const [promoSuccess, setPromoSuccess] = useState('');

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [isOpen]);

  const handleApplyPromo = () => {
    const code = promoCode.trim().toUpperCase();
    if (code === 'BELLA20') {
      onApplyPromo('BELLA20');
      setPromoSuccess('Promo Code applied! 20% discount activated.');
      setPromoError('');
    } else if (code === '') {
      onApplyPromo(null);
      setPromoSuccess('');
      setPromoError('');
    } else {
      setPromoError('Invalid promo coupon code.');
      setPromoSuccess('');
    }
  };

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

  if (!isOpen) return null;

  return (
    <div className="cart-drawer active" id="cartDrawer">
      <div className="cart-drawer-overlay" id="cartDrawerOverlay" onClick={onClose}></div>
      <div className="cart-drawer-content">
        <div className="cart-drawer-header">
          <h3 className="font-serif">Il Tuo Carrello <span className="gold-text">Cart</span></h3>
          <button className="cart-drawer-close" id="cartDrawerClose" aria-label="Close cart drawer" onClick={onClose}>
            <i className="fas fa-times"></i>
          </button>
        </div>
        
        <div className="cart-drawer-body">
          {cart.length === 0 ? (
            <div className="cart-empty-state" id="cartEmptyState">
              <i className="fas fa-shopping-basket"></i>
              <p className="font-serif">Your dining basket is currently empty.</p>
              <button className="btn-luxe btn-primary" onClick={onClose} style={{ marginTop: '15px', fontSize: '0.75rem', padding: '10px 20px' }}>
                Explore La Carta
              </button>
            </div>
          ) : (
            <div className="cart-items-list" id="cartItemsList">
              {cart.map((item) => (
                <div key={item.id} className="cart-item-row">
                  <img className="cart-item-thumb" src={item.image} alt={item.title} />
                  <div className="cart-item-info">
                    <h4 className="cart-item-title">{item.title}</h4>
                    <div className="cart-item-price">${(item.price * item.qty).toFixed(2)}</div>
                  </div>
                  <div className="cart-item-stepper">
                    <button onClick={() => onUpdateQty(item.id, -1)}><i className="fas fa-minus"></i></button>
                    <span className="cart-item-qty">{item.qty}</span>
                    <button onClick={() => onUpdateQty(item.id, 1)}><i className="fas fa-plus"></i></button>
                  </div>
                  <button className="cart-item-remove" onClick={() => onRemove(item.id)} aria-label="Remove item">
                    <i className="far fa-trash-alt"></i>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
        
        {cart.length > 0 && (
          <div className="cart-drawer-footer" id="cartDrawerFooter">
            <div className="cart-coupon-wrap">
              <input 
                type="text" 
                placeholder="Promo Code (e.g. BELLA20)" 
                className="cart-coupon-input" 
                value={promoCode} 
                onChange={(e) => setPromoCode(e.target.value)}
              />
              <button className="cart-coupon-btn" id="couponApplyBtn" onClick={handleApplyPromo}>Apply</button>
            </div>
            {promoError && <div className="cart-coupon-feedback" id="couponFeedback" style={{ color: '#e04f4f' }}>{promoError}</div>}
            {(promoSuccess || appliedPromo === 'BELLA20') && (
              <div className="cart-coupon-feedback" id="couponFeedback" style={{ color: '#2ecc71' }}>
                {promoSuccess || 'Promo Code active: 20% discount.'}
              </div>
            )}
            
            <div className="cart-summary-row">
              <span>Subtotal</span>
              <span id="cartSubtotal">${getSubtotal().toFixed(2)}</span>
            </div>
            {appliedPromo === 'BELLA20' && (
              <div className="cart-summary-row" id="discountRow" style={{ color: '#2ecc71' }}>
                <span>Discount (20% OFF)</span>
                <span id="cartDiscount">-${getDiscount().toFixed(2)}</span>
              </div>
            )}
            <div className="cart-summary-row cart-total-row">
              <span>Total Price</span>
              <span id="cartTotal" className="gold-text">${getTotal().toFixed(2)}</span>
            </div>
            
            <button className="btn-luxe btn-primary cart-checkout-btn" id="cartCheckoutBtn" onClick={onCheckout}>
              Proceed to Checkout
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default CartDrawer;
