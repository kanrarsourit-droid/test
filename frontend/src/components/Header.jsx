import React, { useState, useEffect } from 'react';

function Header({ user, onLogout, setView, activeView, cartCount, onCartClick }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileActive, setIsMobileActive] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (e, targetView, anchorId) => {
    e.preventDefault();
    setIsMobileActive(false);
    setView(targetView);
    
    if (targetView === 'home') {
      setTimeout(() => {
        const element = document.getElementById(anchorId);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }, 50);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <header className={`header ${isScrolled ? 'scrolled' : ''}`} id="header">
      <div className="container">
        <a href="/" className="logo" onClick={(e) => handleNavClick(e, 'home', 'home')}>
          <span className="logo-main">Bella Vista</span>
          <span className="logo-sub">Ristorante Italiano</span>
        </a>
        
        <nav className={`nav-menu ${isMobileActive ? 'active' : ''}`} id="navMenu">
          <a href="#home" className={`nav-link ${activeView === 'home' ? 'active' : ''}`} onClick={(e) => handleNavClick(e, 'home', 'home')}>Home</a>
          <a href="#about" className="nav-link" onClick={(e) => handleNavClick(e, 'home', 'about')}>Our Story</a>
          <a href="#menu" className="nav-link" onClick={(e) => handleNavClick(e, 'home', 'menu')}>La Carta</a>
          <a href="#cellar" className="nav-link" onClick={(e) => handleNavClick(e, 'home', 'cellar')}>Wine & Bar</a>
          
          {user ? (
            <>
              {user.role === 'admin' ? (
                <a href="#admin" className="nav-link nav-auth-item" onClick={(e) => handleNavClick(e, 'admin')}>
                  <i className="fas fa-cog" style={{ color: 'var(--gold-primary)', marginRight: '6px' }}></i> Admin Console
                </a>
              ) : (
                <a href="#dashboard" className="nav-link nav-auth-item" onClick={(e) => handleNavClick(e, 'dashboard')}>
                  <i className="fas fa-user" style={{ color: 'var(--gold-primary)', marginRight: '6px' }}></i> Ciao, {user.name.split(' ')[0]}
                </a>
              )}
              <a href="#logout" className="nav-link nav-auth-item" onClick={(e) => { e.preventDefault(); onLogout(); }}>
                <i className="fas fa-sign-out-alt" style={{ marginRight: '6px' }}></i> Logout
              </a>
            </>
          ) : (
            <a href="#login" className="nav-link nav-auth-item" onClick={(e) => handleNavClick(e, 'login')}>
              <i className="fas fa-user-circle" style={{ marginRight: '6px' }}></i> Sign In
            </a>
          )}

          <a href="#reserve" className="nav-link nav-cta btn-luxe btn-primary" onClick={(e) => handleNavClick(e, 'home', 'reserve')}>Book a Table</a>
        </nav>
        
        {/* Cart Icon Trigger with Count Bubble */}
        <div className="cart-trigger" id="cartTrigger" aria-label="Open Cart" onClick={onCartClick}>
          <i className="fas fa-shopping-bag"></i>
          <span className="cart-count" id="cartCount">{cartCount}</span>
        </div>
        
        <div className={`mobile-toggle ${isMobileActive ? 'active' : ''}`} id="mobileToggle" aria-label="Toggle Navigation" onClick={() => setIsMobileActive(!isMobileActive)}>
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
    </header>
  );
}

export default Header;
