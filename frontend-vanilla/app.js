/**
 * Bella Vista - Premium Italian Restaurant
 * Core Interactivity & Animations
 */

// ==========================================
// 1. DISH DETAILS DATABASE
// ==========================================
const dishesDb = {
  'antipasti-1': {
    title: 'Bruschetta al Pomodoro',
    price: '$14',
    image: 'assets/antipasti_bruschetta.png',
    desc: 'Fresh vine-ripened heirloom cherry tomatoes tossed with cold-pressed extra virgin olive oil, micro-planed garlic, and sweet Genovese basil. Served on grilled rustic Italian sourdough and crowned with a 25-year aged traditional sweet balsamic vinegar reduction from Modena.',
    calories: '240',
    carbs: '34g',
    protein: '6g',
    fat: '8g',
    ingredients: 'Artisanal crusty sourdough, Organic red & yellow cherry tomatoes, Extra virgin olive oil, Fresh sweet Genovese basil, Fresh garlic clove, 25-Year Traditional Balsamic Vinegar of Modena, Sea salt flakes, Cracked black pepper.'
  },
  'antipasti-2': {
    title: 'Carpaccio di Manzo',
    price: '$22',
    image: 'assets/hero_background.png',
    desc: 'Razor-thin shavings of raw, melt-in-your-mouth beef tenderloin sourced from Piedmont. Dressed elegantly with hand-plucked wild baby arugula leaves, salted wild capers, shaved aged Parmigiano-Reggiano, and a luxurious white Alba truffle oil emulsion.',
    calories: '310',
    carbs: '2g',
    protein: '28g',
    fat: '21g',
    ingredients: 'Prime beef tenderloin (Piedmontese), Wild baby arugula, Shaved Parmigiano-Reggiano (24 months aged), Salted capers, Cold-pressed olive oil, White Alba truffle essence, Fresh lemon juice, Flaky sea salt.'
  },
  'secondi-1': {
    title: 'Tagliatelle al Tartufo',
    price: '$32',
    image: 'assets/secondi_pasta.png',
    desc: 'Freshly made daily egg-rich tagliatelle pasta cooked al dente. Tossed in a velvet-like emulsion of organic sweet pasture butter, pasta cooking water, and grated Parmigiano-Reggiano. Generously crowned at the table with thin shavings of highly prized fresh black winter truffles.',
    calories: '580',
    carbs: '62g',
    protein: '18g',
    fat: '28g',
    ingredients: 'Double-zero flour egg pasta, Shaved fresh black winter truffles, Aged Parmigiano-Reggiano, Pasteurized organic sweet butter, Organic vegetable stock, Micro-arugula greens, Truffle salt.'
  },
  'secondi-2': {
    title: 'Bistecca alla Fiorentina',
    price: '$56',
    image: 'assets/hero_background.png',
    desc: 'A classic Tuscan thick-cut T-bone steak sourced from Chianina cattle. Dry-aged for 28 days to enhance flavor and tenderness. Seared over glowing oak and hickory embers, brushed with fresh rosemary branches dipped in olive oil, and served with roasted garlic heads.',
    calories: '890',
    carbs: '0g',
    protein: '72g',
    fat: '66g',
    ingredients: '28-day dry-aged Chianina beef T-bone, Organic rosemary sprigs, Cold-pressed extra virgin olive oil, Whole garlic bulbs, Maldon sea salt, Coarse black peppercorns.'
  },
  'dolci-1': {
    title: 'Tiramisù Moderno',
    price: '$16',
    image: 'assets/dolci_tiramisu.png',
    desc: 'An artistic, modern approach to the beloved Venetian classic. House-baked ladyfinger biscuits soaked in strong single-origin espresso and dark rum, topped with piped clouds of sweetened, airy organic mascarpone mousse, and dusted with high-grade Dutch cocoa.',
    calories: '420',
    carbs: '45g',
    protein: '8g',
    fat: '22g',
    ingredients: 'Organic mascarpone cheese, Fresh farm egg yolks, Savoiardi ladyfingers, Strong single-origin espresso, Dark spiced rum, Fair-trade cane sugar, Premium Dutch cocoa powder, 70% dark chocolate curls.'
  },
  'dolci-2': {
    title: 'Panna Cotta al Lampone',
    price: '$14',
    image: 'assets/antipasti_bruschetta.png',
    desc: 'An incredibly smooth, silky chilled cream dessert infused with aromatic Madagascar vanilla beans. Draped with a vibrant, tangy raspberry coulis made from organic forest raspberries, garnished with fresh wild mint, and decorated with delicate flakes of edible 24-karat gold leaf.',
    calories: '350',
    carbs: '32g',
    protein: '5g',
    fat: '22g',
    ingredients: 'Organic heavy cream, Whole milk, Madagascar vanilla bean pods, Organic sugar, Gelatin, Fresh wild raspberries, Fresh lemon juice, Edible 24k gold leaf, Fresh mint leaves.'
  }
};

// ==========================================
// 2. DOM CONTENT LOADED INITIALIZATION
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  
  // Element Hooks
  const header = document.getElementById('header');
  const mobileToggle = document.getElementById('mobileToggle');
  const navMenu = document.getElementById('navMenu');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section');
  const tabBtns = document.querySelectorAll('.menu-tab-btn');
  const menuCards = document.querySelectorAll('.menu-card');
  const bookingDateInput = document.getElementById('bookingDate');

  // Set minimum date in booking date input to today
  if (bookingDateInput) {
    const today = new Date().toISOString().split('T')[0];
    bookingDateInput.setAttribute('min', today);
  }

  // ==========================================
  // 3. NAVIGATION & SCROLL SYSTEMS
  // ==========================================
  
  // Header background on scroll
  const handleScroll = () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
    
    // Auto-update active nav menu items based on scroll position
    let currentSectionId = '';
    sections.forEach(section => {
      const sectionTop = section.offsetTop - 120;
      const sectionHeight = section.clientHeight;
      if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
        currentSectionId = section.getAttribute('id');
      }
    });

    if (currentSectionId) {
      navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${currentSectionId}`) {
          link.classList.add('active');
        }
      });
    }
  };

  window.addEventListener('scroll', handleScroll);
  handleScroll(); // Initial run on boot

  // Mobile navigation drawer toggle
  mobileToggle.addEventListener('click', () => {
    mobileToggle.classList.toggle('active');
    navMenu.classList.toggle('active');
  });

  // Close mobile menu drawer on clicking nav links
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      mobileToggle.classList.remove('active');
      navMenu.classList.remove('active');
    });
  });

  // ==========================================
  // 4. SCROLL REVEAL (OBSERVER) SYSTEM
  // ==========================================
  const revealCallback = (entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        observer.unobserve(entry.target); // Reveal only once
      }
    });
  };

  const revealObserver = new IntersectionObserver(revealCallback, {
    root: null, // Viewport
    threshold: 0.12, // 12% item visible before reveal
    rootMargin: '0px 0px -40px 0px' // Margins
  });

  document.querySelectorAll('.reveal').forEach(el => {
    revealObserver.observe(el);
  });

  // ==========================================
  // 5. INTERACTIVE MENU TABS FILTERING
  // ==========================================
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Toggle active states on buttons
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const selectedCategory = btn.getAttribute('data-category');

      // Animate out all cards smoothly first
      menuCards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(15px) scale(0.97)';
      });

      // Filter and animate in
      setTimeout(() => {
        menuCards.forEach(card => {
          const cardCategory = card.getAttribute('data-category');
          
          if (selectedCategory === 'all' || cardCategory === selectedCategory) {
            card.style.display = 'flex';
            
            // Re-trigger visual rendering engine
            setTimeout(() => {
              card.style.opacity = '1';
              card.style.transform = 'translateY(0) scale(1)';
            }, 50);
          } else {
            card.style.display = 'none';
          }
        });
      }, 350); // Match CSS transition timing
    });
  });

  // ==========================================
  // 5.5 SESSION AUTH OBSERVER SYSTEM
  // ==========================================
  const checkSession = () => {
    fetch('/api/auth/me')
      .then(res => res.json())
      .then(data => {
        if (!navMenu) return;
        
        // Remove existing dynamic auth links to prevent duplication
        const existingAuth = navMenu.querySelectorAll('.nav-auth-item');
        existingAuth.forEach(el => el.remove());
        
        const ctaBtn = navMenu.querySelector('.nav-cta');
        
        if (data.success && data.user) {
          const user = data.user;
          
          // User / Admin panel button
          const profileLink = document.createElement('a');
          profileLink.classList.add('nav-link', 'nav-auth-item');
          if (user.role === 'admin') {
            profileLink.setAttribute('href', 'admin.html');
            profileLink.innerHTML = '<i class="fas fa-cog" style="color: var(--gold-primary); margin-right: 6px;"></i> Admin Console';
          } else {
            profileLink.setAttribute('href', 'dashboard.html');
            profileLink.innerHTML = `<i class="fas fa-user" style="color: var(--gold-primary); margin-right: 6px;"></i> Ciao, ${user.name.split(' ')[0]}`;
          }
          
          // Logout button
          const logoutLink = document.createElement('a');
          logoutLink.classList.add('nav-link', 'nav-auth-item');
          logoutLink.setAttribute('href', '#');
          logoutLink.innerHTML = '<i class="fas fa-sign-out-alt" style="margin-right: 6px;"></i> Logout';
          logoutLink.addEventListener('click', (e) => {
            e.preventDefault();
            fetch('/api/auth/logout', { method: 'POST' })
              .then(res => res.json())
              .then(d => {
                if (d.success) {
                  window.location.reload();
                }
              });
          });
          
          if (ctaBtn) {
            navMenu.insertBefore(profileLink, ctaBtn);
            navMenu.insertBefore(logoutLink, ctaBtn);
          } else {
            navMenu.appendChild(profileLink);
            navMenu.appendChild(logoutLink);
          }
        } else {
          // Logged out state: add Sign In link
          const loginLink = document.createElement('a');
          loginLink.classList.add('nav-link', 'nav-auth-item');
          loginLink.setAttribute('href', 'login.html');
          loginLink.innerHTML = '<i class="fas fa-user-circle" style="margin-right: 6px;"></i> Sign In';
          
          if (ctaBtn) {
            navMenu.insertBefore(loginLink, ctaBtn);
          } else {
            navMenu.appendChild(loginLink);
          }
        }
        
        // Re-attach mobile menu toggling behaviors for dynamic items
        const newNavLinks = document.querySelectorAll('.nav-link');
        newNavLinks.forEach(link => {
          link.addEventListener('click', () => {
            mobileToggle.classList.remove('active');
            navMenu.classList.remove('active');
          });
        });
      })
      .catch(err => console.error('Error verifying auth profile:', err));
  };
  
  checkSession();

});

// ==========================================
// 6. INGREDIENTS & NUTRITION DETAIL DIALOG SYSTEM
// ==========================================
const detailsModal = document.getElementById('detailsModal');
const modalImg = document.getElementById('modalImg');
const modalTitle = document.getElementById('modalTitle');
const modalPrice = document.getElementById('modalPrice');
const modalDesc = document.getElementById('modalDesc');
const nutriCalories = document.getElementById('nutriCalories');
const nutriCarbs = document.getElementById('nutriCarbs');
const nutriProteins = document.getElementById('nutriProteins');
const nutriFats = document.getElementById('nutriFats');
const modalIngredientsList = document.getElementById('modalIngredientsList');

// Open modal and populate fields
function openDetails(dishId) {
  const dish = dishesDb[dishId];
  if (!dish) return;

  modalImg.setAttribute('src', dish.image);
  modalImg.setAttribute('alt', dish.title);
  modalTitle.textContent = dish.title;
  modalPrice.textContent = dish.price;
  modalDesc.textContent = dish.desc;
  nutriCalories.textContent = dish.calories;
  nutriCarbs.textContent = dish.carbs;
  nutriProteins.textContent = dish.protein;
  nutriFats.textContent = dish.fat;
  modalIngredientsList.textContent = dish.ingredients;

  detailsModal.classList.add('active');
  document.body.style.overflow = 'hidden'; // Lock background scrolling
}

// Close Modal
function closeDetails() {
  detailsModal.classList.remove('active');
  document.body.style.overflow = 'auto'; // Re-enable background scrolling
}

// Close details modal on clicking overlay background
if (detailsModal) {
  detailsModal.addEventListener('click', (e) => {
    if (e.target === detailsModal) {
      closeDetails();
    }
  });

  // Support closing with Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && detailsModal.classList.contains('active')) {
      closeDetails();
    }
  });
}

// ==========================================
// 7. LUXURY BOOKING SIMULATION SYSTEM
// ==========================================
const bookingForm = document.getElementById('bookingForm');
const bookingSuccess = document.getElementById('bookingSuccess');
const bookingCard = document.getElementById('bookingCard');

function handleBooking(event) {
  event.preventDefault(); // Stop standard redirect

  // Custom Form Validation
  const inputs = bookingForm.querySelectorAll('.form-control[required]');
  let isFormValid = true;

  inputs.forEach(input => {
    if (!input.value.trim()) {
      input.classList.add('invalid');
      isFormValid = false;
    } else {
      input.classList.remove('invalid');
    }
  });

  // Custom Email Check
  const emailInput = document.getElementById('bookingEmail');
  if (emailInput && emailInput.value) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailInput.value)) {
      emailInput.classList.add('invalid');
      isFormValid = false;
    }
  }

  if (!isFormValid) {
    // Micro-shake effect on error
    bookingCard.style.animation = 'none';
    setTimeout(() => {
      bookingCard.style.animation = 'shake 0.4s ease';
    }, 10);
    return;
  }

  // Visual feedback: animate complete reservation
  const submitBtn = bookingForm.querySelector('.booking-submit-btn');
  const originalBtnText = submitBtn.textContent;
  
  submitBtn.disabled = true;
  submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Securing Your Table...';

  // Gather values for database entry
  const bookingData = {
    name: document.getElementById('bookingName').value,
    email: emailInput.value,
    phone: document.getElementById('bookingPhone').value,
    guests: document.getElementById('bookingGuests').value,
    date: document.getElementById('bookingDate').value,
    time: document.getElementById('bookingTime').value,
    message: document.getElementById('bookingMessage').value
  };

  // Perform real HTTP POST to our Flask database backend
  fetch('/api/reservations', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(bookingData)
  })
  .then(response => response.json())
  .then(data => {
    if (data.success) {
      // Show success overlay
      bookingSuccess.classList.add('active');
    } else {
      alert('Failed to book table: ' + (data.error || 'Server error occurred.'));
    }
  })
  .catch(error => {
    console.error('Error during reservation submission:', error);
    alert('Failed to connect to the reservation server. Please check that the server is running and try again.');
  })
  .finally(() => {
    // Reset button state
    submitBtn.disabled = false;
    submitBtn.textContent = originalBtnText;
  });
}

// Reset booking form and transition back
function resetBooking() {
  if (bookingForm) {
    bookingForm.reset();
  }
  bookingSuccess.classList.remove('active');
}

// CSS Injection for dynamic form shake animation
const styleSheet = document.createElement('style');
styleSheet.textContent = `
@keyframes shake {
  0%, 100% { transform: translateX(0); }
  20%, 60% { transform: translateX(-6px); }
  40%, 80% { transform: translateX(6px); }
}
`;
document.head.appendChild(styleSheet);


// ==========================================
// 8. ONLINE ORDERING CART & checkout DRAWER HANDLERS
// ==========================================

// Initialize cart array from local storage cache
let cart = JSON.parse(localStorage.getItem('bella_vista_cart')) || [];
let appliedPromo = localStorage.getItem('bella_vista_promo') || null;

// Hook up cart elements
const cartDrawer = document.getElementById('cartDrawer');
const cartTrigger = document.getElementById('cartTrigger');
const cartDrawerClose = document.getElementById('cartDrawerClose');
const cartDrawerOverlay = document.getElementById('cartDrawerOverlay');
const cartCount = document.getElementById('cartCount');
const cartEmptyState = document.getElementById('cartEmptyState');
const cartItemsList = document.getElementById('cartItemsList');
const cartDrawerFooter = document.getElementById('cartDrawerFooter');

const exploreMenuCartBtn = document.getElementById('exploreMenuCartBtn');
const cartCheckoutBtn = document.getElementById('cartCheckoutBtn');
const couponInput = document.getElementById('couponInput');
const couponApplyBtn = document.getElementById('couponApplyBtn');
const couponFeedback = document.getElementById('couponFeedback');

// Trigger event listeners
if (cartTrigger) {
  cartTrigger.addEventListener('click', () => toggleCartDrawer(true));
}
if (cartDrawerClose) {
  cartDrawerClose.addEventListener('click', () => toggleCartDrawer(false));
}
if (cartDrawerOverlay) {
  cartDrawerOverlay.addEventListener('click', () => toggleCartDrawer(false));
}
if (exploreMenuCartBtn) {
  exploreMenuCartBtn.addEventListener('click', () => toggleCartDrawer(false));
}

// Toggle drawer panels
function toggleCartDrawer(isOpen) {
  if (!cartDrawer) return;
  if (isOpen) {
    cartDrawer.classList.add('active');
    document.body.style.overflow = 'hidden';
    renderCart();
  } else {
    cartDrawer.classList.remove('active');
    document.body.style.overflow = 'auto';
  }
}
window.toggleCartDrawer = toggleCartDrawer;

// Adding items to cart
function addToCart(dishId) {
  const dish = dishesDb[dishId];
  if (!dish) return;
  
  const existingItem = cart.find(item => item.id === dishId);
  if (existingItem) {
    existingItem.qty += 1;
  } else {
    cart.push({
      id: dishId,
      title: dish.title,
      price: parseFloat(dish.price.replace('$', '')),
      image: dish.image,
      qty: 1
    });
  }
  
  saveCart();
  updateCartCountBubble();
  toggleCartDrawer(true);
}
window.addToCart = addToCart;

// Steppers quantity updates
function updateCartQty(dishId, change) {
  const item = cart.find(item => item.id === dishId);
  if (!item) return;
  
  item.qty += change;
  if (item.qty <= 0) {
    removeFromCart(dishId);
  } else {
    saveCart();
    renderCart();
    updateCartCountBubble();
  }
}
window.updateCartQty = updateCartQty;

// Remove items entirely
function removeFromCart(dishId) {
  cart = cart.filter(item => item.id !== dishId);
  saveCart();
  renderCart();
  updateCartCountBubble();
}
window.removeFromCart = removeFromCart;

// Save cart to storage
function saveCart() {
  localStorage.setItem('bella_vista_cart', JSON.stringify(cart));
}

// Render dynamic count numbers in header
function updateCartCountBubble() {
  if (!cartCount) return;
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  cartCount.textContent = totalQty;
}

// Render cart item rows in drawer body
function renderCart() {
  if (!cartEmptyState || !cartItemsList || !cartDrawerFooter) return;
  
  if (cart.length === 0) {
    cartEmptyState.style.display = 'block';
    cartItemsList.style.display = 'none';
    cartDrawerFooter.style.display = 'none';
  } else {
    cartEmptyState.style.display = 'none';
    cartItemsList.style.display = 'block';
    cartDrawerFooter.style.display = 'block';
    
    cartItemsList.innerHTML = '';
    cart.forEach(item => {
      const itemEl = document.createElement('div');
      itemEl.classList.add('cart-item-row');
      itemEl.innerHTML = `
        <img class="cart-item-thumb" src="${item.image}" alt="${item.title}">
        <div class="cart-item-info">
          <h4 class="cart-item-title">${item.title}</h4>
          <div class="cart-item-price">$${(item.price * item.qty).toFixed(2)}</div>
        </div>
        <div class="cart-item-stepper">
          <button onclick="updateCartQty('${item.id}', -1)"><i class="fas fa-minus"></i></button>
          <span class="cart-item-qty">${item.qty}</span>
          <button onclick="updateCartQty('${item.id}', 1)"><i class="fas fa-plus"></i></button>
        </div>
        <button class="cart-item-remove" onclick="removeFromCart('${item.id}')" aria-label="Remove item"><i class="far fa-trash-alt"></i></button>
      `;
      cartItemsList.appendChild(itemEl);
    });
    
    // Load active coupons if stored
    if (appliedPromo && couponInput) {
      couponInput.value = appliedPromo;
      if (couponFeedback) {
        couponFeedback.style.color = '#2ecc71';
        couponFeedback.textContent = 'Promo Code active: 20% discount.';
      }
    }
    
    calculateCartTotals();
  }
}

// Perform cart subtotal and discount calculations
function calculateCartTotals() {
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  let discount = 0;
  
  const subtotalEl = document.getElementById('cartSubtotal');
  const discountRow = document.getElementById('discountRow');
  const discountEl = document.getElementById('cartDiscount');
  const totalEl = document.getElementById('cartTotal');
  
  if (appliedPromo === 'BELLA20') {
    discount = subtotal * 0.2;
    if (discountRow && discountEl) {
      discountRow.style.display = 'flex';
      discountEl.textContent = `-$${discount.toFixed(2)}`;
    }
  } else {
    if (discountRow) discountRow.style.display = 'none';
  }
  
  const grandTotal = subtotal - discount;
  
  if (subtotalEl) subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
  if (totalEl) totalEl.textContent = `$${grandTotal.toFixed(2)}`;
  
  // Update checkout overlay subtotals
  const checkoutSummaryTotal = document.getElementById('checkoutSummaryTotal');
  if (checkoutSummaryTotal) {
    checkoutSummaryTotal.textContent = `$${grandTotal.toFixed(2)}`;
  }
}

// Apply coupon promo discount codes
function applyPromoCode() {
  if (!couponInput || !couponFeedback) return;
  const code = couponInput.value.trim().toUpperCase();
  if (code === 'BELLA20') {
    appliedPromo = 'BELLA20';
    localStorage.setItem('bella_vista_promo', 'BELLA20');
    couponFeedback.style.color = '#2ecc71';
    couponFeedback.textContent = 'Promo Code applied! 20% discount activated.';
    calculateCartTotals();
  } else if (code === '') {
    appliedPromo = null;
    localStorage.removeItem('bella_vista_promo');
    couponFeedback.style.color = 'inherit';
    couponFeedback.textContent = '';
    calculateCartTotals();
  } else {
    couponFeedback.style.color = '#e04f4f';
    couponFeedback.textContent = 'Invalid promo coupon code.';
  }
}
window.applyPromoCode = applyPromoCode;

if (couponApplyBtn) {
  couponApplyBtn.addEventListener('click', applyPromoCode);
}

// ==========================================
// 9. CHECKOUT OVERLAY MODAL FORM HANDLERS
// ==========================================
const checkoutOverlay = document.getElementById('checkoutOverlay');
const checkoutCloseBtn = document.getElementById('checkoutCloseBtn');
const checkoutCard = document.getElementById('checkoutCard');

function openCheckoutOverlay() {
  if (!checkoutOverlay) return;
  
  // Prefill details if user is currently logged in
  fetch('/api/auth/me')
    .then(res => res.json())
    .then(data => {
      if (data.success && data.user) {
        const checkoutName = document.getElementById('checkoutName');
        const checkoutEmail = document.getElementById('checkoutEmail');
        if (checkoutName) checkoutName.value = data.user.name;
        if (checkoutEmail) checkoutEmail.value = data.user.email;
      }
    })
    .catch(err => console.error('Prefill session error:', err));
    
  calculateCartTotals();
  toggleCartDrawer(false);
  checkoutOverlay.classList.add('active');
  document.body.style.overflow = 'hidden';
}
window.openCheckoutOverlay = openCheckoutOverlay;

function closeCheckoutOverlay() {
  if (checkoutOverlay) {
    checkoutOverlay.classList.remove('active');
    document.body.style.overflow = 'auto';
  }
}
window.closeCheckoutOverlay = closeCheckoutOverlay;

if (checkoutCloseBtn) {
  checkoutCloseBtn.addEventListener('click', closeCheckoutOverlay);
}
if (checkoutOverlay) {
  checkoutOverlay.addEventListener('click', (e) => {
    if (e.target === checkoutOverlay) {
      closeCheckoutOverlay();
    }
  });
}

if (cartCheckoutBtn) {
  cartCheckoutBtn.addEventListener('click', openCheckoutOverlay);
}

// Payment visual toggling outlines
const payCardRadio = document.getElementById('payCardRadio');
const payCashRadio = document.getElementById('payCashRadio');
const payCardLabel = document.getElementById('payCardLabel');
const payCashLabel = document.getElementById('payCashLabel');
const cardDetailsBlock = document.getElementById('cardDetailsBlock');

function toggleCardDetails(show) {
  if (!cardDetailsBlock) return;
  
  const cardInputs = cardDetailsBlock.querySelectorAll('input');
  if (show) {
    cardDetailsBlock.style.display = 'block';
    cardInputs.forEach(input => input.setAttribute('required', ''));
    if (payCardLabel) payCardLabel.classList.add('active');
    if (payCashLabel) payCashLabel.classList.remove('active');
  } else {
    cardDetailsBlock.style.display = 'none';
    cardInputs.forEach(input => input.removeAttribute('required'));
    if (payCardLabel) payCardLabel.classList.remove('active');
    if (payCashLabel) payCashLabel.classList.add('active');
  }
}
window.toggleCardDetails = toggleCardDetails;

if (payCardLabel) {
  payCardLabel.addEventListener('click', () => {
    if (payCardRadio) payCardRadio.checked = true;
    toggleCardDetails(true);
  });
}
if (payCashLabel) {
  payCashLabel.addEventListener('click', () => {
    if (payCashRadio) payCashRadio.checked = true;
    toggleCardDetails(false);
  });
}

// Order checkout form submissions REST POST
function handleCheckout(event) {
  event.preventDefault();
  
  const submitBtn = document.getElementById('checkoutSubmitBtn');
  const originalBtnText = submitBtn.textContent;
  
  submitBtn.disabled = true;
  submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing Gourmet Order...';
  
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const discount = appliedPromo === 'BELLA20' ? subtotal * 0.2 : 0;
  const grandTotal = subtotal - discount;
  
  const orderData = {
    name: document.getElementById('checkoutName').value.trim(),
    email: document.getElementById('checkoutEmail').value.trim(),
    address: document.getElementById('checkoutAddress').value.trim(),
    phone: document.getElementById('checkoutPhone').value.trim(),
    payment_method: document.querySelector('input[name="paymentMethod"]:checked').value,
    items: cart,
    total_price: grandTotal,
    coupon_code: appliedPromo || ''
  };
  
  fetch('/api/orders', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(orderData)
  })
  .then(res => res.json())
  .then(data => {
    if (data.success) {
      alert(`Grazie Mille! Your gourmet order has been successfully placed. Order ID: #${data.order_id}`);
      
      // Clear Cart state
      cart = [];
      saveCart();
      updateCartCountBubble();
      closeCheckoutOverlay();
      
      const chForm = document.getElementById('checkoutForm');
      if (chForm) chForm.reset();
      
      appliedPromo = null;
      localStorage.removeItem('bella_vista_promo');
      if (couponInput) couponInput.value = '';
      if (couponFeedback) couponFeedback.textContent = '';
    } else {
      alert('Failed to secure order: ' + (data.error || 'Server error occurred.'));
    }
  })
  .catch(err => {
    console.error('Error during checkout submission:', err);
    alert('Failed to connect to the ordering server. Please ensure the server is active.');
  })
  .finally(() => {
    submitBtn.disabled = false;
    submitBtn.textContent = originalBtnText;
  });
}
window.handleCheckout = handleCheckout;

// Update dynamically loaded active cart counts on DOM loaded!
updateCartCountBubble();
