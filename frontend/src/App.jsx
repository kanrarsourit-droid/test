import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import DishCard from './components/DishCard';
import DishModal from './components/DishModal';
import CartDrawer from './components/CartDrawer';
import CheckoutModal from './components/CheckoutModal';
import BookingForm from './components/BookingForm';

// Page Views
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Admin from './pages/Admin';

function App() {
  // Navigation & Sessions
  const [view, setView] = useState('home');
  const [user, setUser] = useState(null);
  const [activeView, setActiveView] = useState('home');

  // Dynamic Data & Cart States
  const [menu, setMenu] = useState([]);
  const [cart, setCart] = useState([]);
  const [activeMenuTab, setActiveMenuTab] = useState('all');

  // Modals & Sliders Visibility
  const [selectedDish, setSelectedDish] = useState(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [appliedPromo, setAppliedPromo] = useState(null);

  // 1. Check Authenticated Session and Load Menu on Mount
  useEffect(() => {
    // Verify login state
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.user) {
          setUser(data.user);
        }
      })
      .catch((err) => console.log('Auth check error (session inactive):', err));

    // Retrieve active cart items from localStorage if present
    const savedCart = localStorage.getItem('bellavista_cart');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (e) {
        localStorage.removeItem('bellavista_cart');
      }
    }

    // Retrieve menu dishes
    fetch('/api/menu')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.menu) {
          setMenu(data.menu);
        }
      })
      .catch((err) => {
        console.error('Failed to load dynamic menu, using local fallback:', err);
        // Bulletproof local backup dataset matching SQLite schemas
        setMenu([
          {
            id: 'antipasti-1', title: 'Bruschetta al Pomodoro', price: '$14', image: 'assets/antipasti_bruschetta.png', category: 'antipasti',
            description: 'Grilled sourdough rubbed with garlic, heirloom cherry tomatoes, fresh Genovese basil, and 25-year aged Modena balsamic reduction.',
            calories: '240', carbs: '34g', protein: '6g', fat: '8g',
            ingredients: 'Artisanal crusty sourdough, Organic cherry tomatoes, Olive oil, Genovese basil, Garlic, Aged Balsamic vinegar, Sea salt.'
          },
          {
            id: 'antipasti-2', title: 'Carpaccio di Manzo', price: '$22', image: 'assets/hero_background.png', category: 'antipasti',
            description: 'Paper-thin prime Piedmontese beef tenderloin, wild baby arugula, wild salted capers, shaved Parmigiano-Reggiano, and lemon white truffle emulsion.',
            calories: '310', carbs: '2g', protein: '28g', fat: '21g',
            ingredients: 'Beef tenderloin, Wild arugula, Parmigiano-Reggiano, Capers, Olive oil, White truffle essence, Lemon juice.'
          },
          {
            id: 'secondi-1', title: 'Tagliatelle al Tartufo', price: '$32', image: 'assets/secondi_pasta.png', category: 'secondi',
            description: 'House-crafted hand-rolled egg tagliatelle pasta swirled in an rich, velvety organic butter sauce infused with luxurious shaved black winter truffles.',
            calories: '580', carbs: '62g', protein: '18g', fat: '28g',
            ingredients: 'Egg pasta, Fresh black winter truffles, Parmigiano-Reggiano, Sweet butter, Organic stock, Truffle salt.'
          },
          {
            id: 'secondi-2', title: 'Bistecca alla Fiorentina', price: '$56', image: 'assets/hero_background.png', category: 'secondi',
            description: '18oz prime dry-aged Chianina T-bone steak flame-grilled over local oak wood embers, seasoned with coarse sea salt, fresh rosemary oil.',
            calories: '890', carbs: '0g', protein: '72g', fat: '66g',
            ingredients: 'Chianina beef T-bone, Rosemary, Extra virgin olive oil, Whole garlic, Maldon sea salt, Coarse peppercorns.'
          },
          {
            id: 'dolci-1', title: 'Tiramisù Moderno', price: '$16', image: 'assets/dolci_tiramisu.png', category: 'dolci',
            description: 'Elegant modern deconstruction of Italian Tiramisù. Espresso-soaked ladyfingers, whipped organic mascarpone cheese, cocoa powder, chocolate curls.',
            calories: '420', carbs: '45g', protein: '8g', fat: '22g',
            ingredients: 'Organic mascarpone, Single-Origin Espresso, Ladyfingers, Dark Spiced Rum, Premium Dutch Cocoa.'
          },
          {
            id: 'dolci-2', title: 'Panna Cotta al Lampone', price: '$14', image: 'assets/antipasti_bruschetta.png', category: 'dolci',
            description: 'Silky Madagascar vanilla bean panna cotta served with a tart wild raspberry coulis reduction, fresh mint, and edible 24k gold leaf foil.',
            calories: '350', carbs: '32g', protein: '5g', fat: '22g',
            ingredients: 'Heavy cream, Vanilla bean, Sugar, Raspberries, Fresh mint, Edible gold leaf.'
          }
        ]);
      });
  }, []);

  // 2. Active Viewport Scrolling Listener (Updates active section links)
  useEffect(() => {
    if (view !== 'home') return;

    const handleScroll = () => {
      const sections = ['home', 'about', 'menu', 'cellar', 'reserve'];
      const scrollPos = window.scrollY + 200;

      for (const sectionId of sections) {
        const el = document.getElementById(sectionId);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPos >= top && scrollPos < top + height) {
            setActiveView(sectionId);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [view]);

  // 3. User Authentication Actions
  const handleLogout = () => {
    fetch('/api/auth/logout', { method: 'POST' })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setUser(null);
          setView('home');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      })
      .catch((err) => console.error('Logout error:', err));
  };

  const handleLoginSuccess = (userData) => {
    setUser(userData);
  };

  // 4. Shopping Cart Controllers
  const handleAddToCart = (dish) => {
    const numericPrice = parseFloat(dish.price.replace('$', ''));
    const existingIndex = cart.findIndex((item) => item.id === dish.id);

    let updatedCart;
    if (existingIndex > -1) {
      updatedCart = cart.map((item, idx) =>
        idx === existingIndex ? { ...item, qty: item.qty + 1 } : item
      );
    } else {
      updatedCart = [...cart, {
        id: dish.id,
        title: dish.title,
        price: numericPrice,
        image: dish.image,
        qty: 1
      }];
    }

    setCart(updatedCart);
    localStorage.setItem('bellavista_cart', JSON.stringify(updatedCart));

    // Custom Luxury Alert Notification
    const toast = document.createElement('div');
    toast.className = 'cart-notification';
    toast.style.cssText = `
      position: fixed; bottom: 30px; right: 30px;
      background: var(--bg-card); border: 1px solid var(--gold-primary);
      padding: 15px 25px; border-radius: var(--radius-sm); z-index: 99999;
      color: var(--text-white); font-family: 'Playfair Display', serif;
      box-shadow: var(--shadow-luxe); transform: translateY(100px);
      opacity: 0; transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    `;
    toast.innerHTML = `<i class="fas fa-check-circle" style="color: var(--gold-primary); margin-right: 10px;"></i> Added <strong>${dish.title}</strong> to basket!`;
    document.body.appendChild(toast);

    setTimeout(() => {
      toast.style.transform = 'translateY(0)';
      toast.style.opacity = '1';
    }, 50);

    setTimeout(() => {
      toast.style.transform = 'translateY(100px)';
      toast.style.opacity = '0';
      setTimeout(() => toast.remove(), 400);
    }, 2800);
  };

  const handleUpdateQty = (itemId, delta) => {
    const updated = cart.map((item) => {
      if (item.id === itemId) {
        const nextQty = item.qty + delta;
        return nextQty > 0 ? { ...item, qty: nextQty } : null;
      }
      return item;
    }).filter(Boolean);

    setCart(updated);
    localStorage.setItem('bellavista_cart', JSON.stringify(updated));
  };

  const handleRemoveItem = (itemId) => {
    const updated = cart.filter((item) => item.id !== itemId);
    setCart(updated);
    localStorage.setItem('bellavista_cart', JSON.stringify(updated));
  };

  const handleApplyPromo = (code) => {
    setAppliedPromo(code);
  };

  const handleCheckoutTrigger = () => {
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  const handleOrderComplete = () => {
    // Clear all states on success
    setCart([]);
    localStorage.removeItem('bellavista_cart');
    setAppliedPromo(null);
    setIsCheckoutOpen(false);
    setView('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // 5. Details Modal Controllers
  const handleOpenDetails = (dish) => {
    setSelectedDish(dish);
    setIsDetailsOpen(true);
  };

  // Filtered dishes menu array
  const filteredMenu = activeMenuTab === 'all'
    ? menu
    : menu.filter((dish) => dish.category.toLowerCase() === activeMenuTab);

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  return (
    <>
      {/* Dynamic Header Component */}
      <Header
        user={user}
        onLogout={handleLogout}
        setView={setView}
        activeView={activeView}
        cartCount={cartCount}
        onCartClick={() => setIsCartOpen(true)}
      />

      {/* ==========================================
           ROUTER VIEW ENGINE
           ========================================== */}
      {view === 'home' && (
        <>
          {/* HERO BANNER SECTION */}
          <section className="hero" id="home">
            <div className="hero-content">
              <p className="hero-tagline">Authentic Italian Culinary Craft</p>
              <h1 className="hero-title">
                Bella Vista
                <span>Tradition Meets Gastronomical Artistry</span>
              </h1>
              <p className="hero-desc">
                Indulge in a premium gastronomic journey through Naples and Tuscany. Hand-rolled artisan pasta, imported truffles, and rare vintage Chiantis await your palate.
              </p>
              <div className="hero-btns">
                <a href="#menu" className="btn-luxe btn-primary" onClick={(e) => { e.preventDefault(); document.getElementById('menu').scrollIntoView({ behavior: 'smooth' }); }}>Explore Menu</a>
                <a href="#reserve" className="btn-luxe btn-secondary" onClick={(e) => { e.preventDefault(); document.getElementById('reserve').scrollIntoView({ behavior: 'smooth' }); }}>Reserve Table</a>
              </div>
            </div>

            <div className="scroll-down">
              <span>Scroll</span>
              <a href="#about" onClick={(e) => { e.preventDefault(); document.getElementById('about').scrollIntoView({ behavior: 'smooth' }); }}><i className="fas fa-chevron-down"></i></a>
            </div>
          </section>

          {/* ABOUT OUR STORY SECTION */}
          <section className="about section-padding" id="about">
            <div className="container">
              <div className="about-grid">
                <div className="about-content">
                  <span className="section-subtitle">Since 1982</span>
                  <h2 className="section-title">The Culinary Soul of Italy</h2>
                  <p className="about-text">
                    At Bella Vista, we honor the multi-generational recipes that define Italian heritage. Our kitchen, led by Master Chef Giovanni Rossi, fuses sacred regional traditions with contemporary execution.
                  </p>
                  <p className="about-text">
                    Every ingredient tells a story. From our hand-pressed olive oil sourced directly from a family grove in Lucca, to our hand-made daily egg pasta, and our rich San Marzano tomatoes ripened at the foot of Mount Vesuvius. We craft sensory memories, not just plates.
                  </p>
                  <div className="about-signature">
                    <span className="chef-sig">Giovanni Rossi</span>
                    <div>
                      <p className="chef-title">Executive Chef & Owner</p>
                    </div>
                  </div>
                </div>

                <div className="about-images">
                  <div className="img-frame img-frame-main">
                    <img src="assets/hero_background.png" alt="Bella Vista Dining Atmosphere" />
                  </div>
                  <div className="img-frame img-frame-sub">
                    <img src="assets/secondi_pasta.png" alt="Chef plating fresh Tagliatelle" />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* INTERACTIVE MENU SECTION */}
          <section className="menu section-padding" id="menu">
            <div className="container">
              <div className="text-center">
                <span className="section-subtitle">Discover Our Masterpieces</span>
                <h2 className="section-title">La Carta del Giorno</h2>
              </div>

              {/* Filtering Tabs */}
              <div className="menu-tabs">
                <button className={`menu-tab-btn ${activeMenuTab === 'all' ? 'active' : ''}`} onClick={() => setActiveMenuTab('all')}>Full Menu</button>
                <button className={`menu-tab-btn ${activeMenuTab === 'antipasti' ? 'active' : ''}`} onClick={() => setActiveMenuTab('antipasti')}>Antipasti</button>
                <button className={`menu-tab-btn ${activeMenuTab === 'secondi' ? 'active' : ''}`} onClick={() => setActiveMenuTab('secondi')}>Secondi</button>
                <button className={`menu-tab-btn ${activeMenuTab === 'dolci' ? 'active' : ''}`} onClick={() => setActiveMenuTab('dolci')}>Dolci & Caffè</button>
              </div>

              {/* Dishes Grid */}
              <div className="menu-grid" id="menuGrid">
                {filteredMenu.map((dish) => (
                  <DishCard
                    key={dish.id}
                    dish={dish}
                    onOpenDetails={handleOpenDetails}
                    onAddToCart={handleAddToCart}
                  />
                ))}
              </div>
            </div>
          </section>

          {/* VINTAGE CELLAR SECTION */}
          <section className="drinks section-padding" id="cellar">
            <div className="container">
              <div className="drinks-grid">
                <div className="drinks-info">
                  <span className="section-subtitle">L'Angolo dei Cocktails & Vini</span>
                  <h2 className="section-title">The Vintage Cellar</h2>
                  <p className="drinks-desc">
                    An Italian dining experience is never fully realized without the divine harmony of the vine. Our hand-selected cellar houses rare, historic labels and classic aperitivi designed to elevate every single notes of your gastronomic journey.
                  </p>

                  <div className="cellar-list">
                    <div className="cellar-item">
                      <div className="cellar-meta">
                        <div className="cellar-name-row">
                          <h3 className="cellar-name">Brunello di Montalcino DOCG</h3>
                          <span className="cellar-badge">DOCG Red</span>
                        </div>
                        <span className="cellar-vintage">Tenuta Greppo | Vintage 2017</span>
                        <p className="cellar-notes">Full-bodied, intense ruby color. Bold aromas of dark cherry, leather, pipe tobacco, and structured, velvet tannins.</p>
                      </div>
                      <span className="cellar-price">$28</span>
                    </div>

                    <div className="cellar-item">
                      <div className="cellar-meta">
                        <div className="cellar-name-row">
                          <h3 className="cellar-name">Chianti Classico Gran Selezione</h3>
                          <span className="cellar-badge">DOCG Red</span>
                        </div>
                        <span className="cellar-vintage">Castello di Ama | Vintage 2018</span>
                        <p className="cellar-notes">Balanced and complex. Elegant layers of ripe plum, earthy forest floor, crushed dry rose petals, with a minerals-rich finish.</p>
                      </div>
                      <span className="cellar-price">$22</span>
                    </div>

                    <div className="cellar-item">
                      <div className="cellar-meta">
                        <div className="cellar-name-row">
                          <h3 className="cellar-name">Classico Negroni</h3>
                          <span className="cellar-badge">Craft Cocktail</span>
                        </div>
                        <span className="cellar-vintage">House Special Aperitivo</span>
                        <p className="cellar-notes">Tanqueray No. TEN Gin, Campari Bitter, Cocchi Storico Vermouth di Torino, stirred over custom clear ice, singed orange peel.</p>
                      </div>
                      <span className="cellar-price">$18</span>
                    </div>
                  </div>
                </div>

                <div className="drinks-showcase">
                  <div className="showcase-content">
                    <span className="showcase-tag">Featured Drink</span>
                    <h3 className="showcase-title">Il Negroni Perfetto</h3>
                    <p className="showcase-desc">Crafted using dry London gin, authentic red Campari bitter, and sweet Italian vermouth. It is stirred precisely 30 times and served with block craft crystal ice.</p>
                    <span className="showcase-action">Curated by head mixologist Enzo Rossi <i className="fas fa-glass-martini-alt" style={{ marginLeft: '8px' }}></i></span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* TABLE BOOKING RESERVATION SECTION */}
          <section className="reservation section-padding" id="reserve">
            <div className="container">
              <div className="reservation-grid">
                <div className="reservation-info">
                  <span className="section-subtitle">Experience Bella Vista</span>
                  <h2 className="section-title">Table Reservation</h2>
                  <p className="reservation-desc">
                    We highly recommend reserving your table in advance, particularly for weekend dining and sunset terrace seatings. For larger gatherings of eight or more, please contact our events concierges directly.
                  </p>

                  <div className="booking-contacts">
                    <div className="contact-item-box">
                      <div className="contact-icon"><i className="fas fa-map-marker-alt"></i></div>
                      <div className="contact-details">
                        <h4>Address Location</h4>
                        <p>124 Via di Roma, Florence, Italy</p>
                      </div>
                    </div>

                    <div className="contact-item-box">
                      <div className="contact-icon"><i className="fas fa-phone-alt"></i></div>
                      <div className="contact-details">
                        <h4>Phone Bookings</h4>
                        <p>+39 055 123 4567</p>
                      </div>
                    </div>

                    <div className="contact-item-box">
                      <div className="contact-icon"><i className="fas fa-envelope"></i></div>
                      <div className="contact-details">
                        <h4>Corporate & Events</h4>
                        <p>concierge@bellavista-ristorante.it</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Form component */}
                <BookingForm />
              </div>
            </div>
          </section>

          {/* COHESIVE FOOTER SECTION */}
          <footer className="footer">
            <div className="container">
              <div className="footer-grid">
                <div className="footer-brand">
                  <a href="/" className="logo" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
                    <span className="logo-main">Bella Vista</span>
                    <span className="logo-sub">Ristorante Italiano</span>
                  </a>
                  <p>
                    An intimate culinary retreat dedicated to serving outstanding regional Italian food with uncompromising hospitality since 1982.
                  </p>
                  <div className="footer-socials">
                    <a href="#social" className="social-link" aria-label="Facebook"><i className="fab fa-facebook-f"></i></a>
                    <a href="#social" className="social-link" aria-label="Instagram"><i className="fab fa-instagram"></i></a>
                    <a href="#social" className="social-link" aria-label="Tripadvisor"><i className="fab fa-tripadvisor"></i></a>
                    <a href="#social" className="social-link" aria-label="Yelp"><i className="fab fa-yelp"></i></a>
                  </div>
                </div>

                <div className="footer-col">
                  <h3>Opening Hours</h3>
                  <ul>
                    <li><i className="far fa-clock"></i> <strong>Mon - Thu:</strong> 5:00 PM - 11:00 PM</li>
                    <li><i className="far fa-clock"></i> <strong>Fri - Sat:</strong> 4:30 PM - 12:00 AM</li>
                    <li><i className="far fa-clock"></i> <strong>Sunday:</strong> 12:00 PM - 10:00 PM</li>
                    <li><i className="fas fa-glass-cheers"></i> <strong>Aperitivo Hour:</strong> 5:00 PM - 6:30 PM (Daily)</li>
                  </ul>
                </div>

                <div className="footer-col">
                  <h3>Quick Links</h3>
                  <ul>
                    <li><i className="fas fa-angle-right"></i> <a href="#home" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Home</a></li>
                    <li><i className="fas fa-angle-right"></i> <a href="#about" onClick={(e) => { e.preventDefault(); document.getElementById('about').scrollIntoView({ behavior: 'smooth' }); }}>Our Story</a></li>
                    <li><i className="fas fa-angle-right"></i> <a href="#menu" onClick={(e) => { e.preventDefault(); document.getElementById('menu').scrollIntoView({ behavior: 'smooth' }); }}>La Carta (Menu)</a></li>
                    <li><i className="fas fa-angle-right"></i> <a href="#cellar" onClick={(e) => { e.preventDefault(); document.getElementById('cellar').scrollIntoView({ behavior: 'smooth' }); }}>Wine & Drinks</a></li>
                    <li><i className="fas fa-angle-right"></i> <a href="#reserve" onClick={(e) => { e.preventDefault(); document.getElementById('reserve').scrollIntoView({ behavior: 'smooth' }); }}>Reservations</a></li>
                  </ul>
                </div>
              </div>

              <div className="footer-bottom">
                <p>&copy; 2026 Bella Vista Ristorante. All rights reserved. Crafted with authentic passion.</p>
                <div className="footer-legal">
                  <a href="#privacy">Privacy Policy</a>
                  <a href="#terms">Terms of Service</a>
                  <a href="#sitemap">Sitemap</a>
                </div>
              </div>
            </div>
          </footer>
        </>
      )}

      {view === 'login' && <Login setView={setView} onLoginSuccess={handleLoginSuccess} />}
      {view === 'signup' && <Signup setView={setView} onLoginSuccess={handleLoginSuccess} />}
      {view === 'dashboard' && <Dashboard setView={setView} />}
      {view === 'admin' && <Admin setView={setView} />}

      {/* ==========================================
           GLOBAL DIALOG MODALS & SLIDE INS
           ========================================== */}

      {/* Details Card Modal */}
      <DishModal
        dish={selectedDish}
        isOpen={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
      />

      {/* Cart Slider Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemoveItem}
        onCheckout={handleCheckoutTrigger}
        appliedPromo={appliedPromo}
        onApplyPromo={handleApplyPromo}
      />

      {/* Checkout Forms Overlay */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cart={cart}
        appliedPromo={appliedPromo}
        user={user}
        onOrderComplete={handleOrderComplete}
      />
    </>
  );
}

export default App;
