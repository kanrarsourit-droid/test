/**
 * Bella Vista - Customer Dashboard Controller
 * API Integration, Session Authentication & Dynamic Tab Rendering
 */

let dashboardData = null;

// ==========================================
// 1. SESSION LOAD ON DOM INITIALIZATION
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  fetchDashboardData();
});

// ==========================================
// 2. RETRIEVE DASHBOARD AGGREGATES FROM SERVER
// ==========================================
function fetchDashboardData() {
  fetch('/api/users/dashboard')
    .then(response => {
      if (response.status === 401) {
        // Not logged in -> secure redirection to sign-in page
        window.location.href = '/login.html';
        return;
      }
      if (!response.ok) {
        throw new Error('Network error loading customer dashboard logs.');
      }
      return response.json();
    })
    .then(data => {
      if (data && data.success) {
        dashboardData = data;
        populateProfile(data.profile);
        renderBookings(data.reservations || []);
        renderOrders(data.orders || []);
      } else {
        window.location.href = '/login.html';
      }
    })
    .catch(error => {
      console.error('Error fetching customer profile dashboard:', error);
      alert('Failed to connect to backend server. Please verify your connection.');
    });
}

// ==========================================
// 3. POPULATE CUSTOMER PROFILE DOM
// ==========================================
function populateProfile(profile) {
  const profileName = document.getElementById('profileName');
  const profileRole = document.getElementById('profileRole');
  const profileEmail = document.getElementById('profileEmail');
  const profilePhone = document.getElementById('profilePhone');
  const profileAddress = document.getElementById('profileAddress');

  if (profileName) profileName.textContent = profile.name;
  if (profileRole) {
    profileRole.textContent = profile.role === 'admin' ? 'Restaurant Manager' : 'Gourmet Club VIP';
  }
  if (profileEmail) profileEmail.textContent = profile.email;
  if (profilePhone) profilePhone.textContent = profile.phone;
  
  // Fill profile address pre-fill (Giovanni's mock address or default)
  if (profileAddress && profile.email === 'giovanni.rossini@example.com') {
    profileAddress.textContent = 'Via dei Calzaiuoli 42, Firenze, FI';
  }
}

// ==========================================
// 4. RENDER PERSONAL TABLE RESERVATIONS
// ==========================================
function renderBookings(list) {
  const table = document.getElementById('reservationsTable');
  const tbody = document.getElementById('reservationsTableBody');
  const emptyState = document.getElementById('reservationsEmpty');

  if (!table || !tbody || !emptyState) return;

  tbody.innerHTML = '';

  if (list.length === 0) {
    table.style.display = 'none';
    emptyState.style.display = 'block';
    return;
  }

  table.style.display = 'table';
  emptyState.style.display = 'none';

  list.forEach(item => {
    const tr = document.createElement('tr');
    
    // Parse date beautifully
    const rawDate = new Date(item.date);
    const cleanDate = isNaN(rawDate.getTime()) 
      ? item.date 
      : rawDate.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });

    tr.innerHTML = `
      <td style="font-weight:700;" class="gold-text">#B-${item.id}</td>
      <td>${cleanDate}</td>
      <td><i class="far fa-clock" style="margin-right:6px; color:var(--gold-primary);"></i> ${escapeHTML(item.time)}</td>
      <td style="font-family:'Playfair Display', serif; font-weight:700;">${escapeHTML(item.guests)} Guests</td>
      <td style="max-width: 250px; font-size: 0.8rem; font-style: italic; color: var(--text-muted);" title="${escapeHTML(item.message || 'None')}">
        ${escapeHTML(item.message || 'None')}
      </td>
      <td style="text-align: right;">
        <span class="status-badge status-delivered">Confirmed</span>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// ==========================================
// 5. RENDER PERSONAL GOURMET ORDERS
// ==========================================
function renderOrders(list) {
  const table = document.getElementById('ordersTable');
  const tbody = document.getElementById('ordersTableBody');
  const emptyState = document.getElementById('ordersEmpty');

  if (!table || !tbody || !emptyState) return;

  tbody.innerHTML = '';

  if (list.length === 0) {
    table.style.display = 'none';
    emptyState.style.display = 'block';
    return;
  }

  table.style.display = 'table';
  emptyState.style.display = 'none';

  list.forEach(item => {
    const tr = document.createElement('tr');
    
    // Format timestamp
    let rawDate = new Date(item.created_at);
    let cleanDate = isNaN(rawDate.getTime())
      ? item.created_at
      : rawDate.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

    // Format item summaries
    const itemStrings = item.items.map(dish => `${dish.qty}x ${dish.title}`);
    const itemsLabel = itemStrings.join(', ');

    tr.innerHTML = `
      <td style="font-weight:700;" class="gold-text">#O-${item.id}</td>
      <td style="font-size:0.85rem;">${cleanDate}</td>
      <td style="max-width: 150px; font-size:0.8rem; line-height: 1.3;" title="${escapeHTML(item.address)}">${escapeHTML(item.address)}</td>
      <td style="max-width: 200px; font-size:0.8rem; color:var(--text-cream); line-height: 1.3;" title="${escapeHTML(itemsLabel)}">
        ${escapeHTML(itemsLabel)}
      </td>
      <td style="font-family:'Playfair Display', serif; font-weight:700; color:var(--gold-light);">$${item.total_price.toFixed(2)}</td>
      <td style="font-size:0.8rem;"><i class="far fa-credit-card" style="margin-right:4px;"></i> ${escapeHTML(item.payment_method)}</td>
      <td style="text-align: right;">
        <span class="status-badge status-${item.status.toLowerCase()}">${item.status}</span>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// ==========================================
// 6. DYNAMIC TAB FILTERS SYSTEM
// ==========================================
function switchDashboardTab(tabName) {
  const tabReservations = document.getElementById('tabReservations');
  const tabOrders = document.getElementById('tabOrders');
  const reservationsSection = document.getElementById('reservationsSection');
  const ordersSection = document.getElementById('ordersSection');

  if (tabName === 'reservations') {
    if (tabReservations) tabReservations.classList.add('active');
    if (tabOrders) tabOrders.classList.remove('active');
    if (reservationsSection) reservationsSection.style.display = 'block';
    if (ordersSection) ordersSection.style.display = 'none';
  } else if (tabName === 'orders') {
    if (tabReservations) tabReservations.classList.remove('active');
    if (tabOrders) tabOrders.classList.add('active');
    if (reservationsSection) reservationsSection.style.display = 'none';
    if (ordersSection) ordersSection.style.display = 'block';
  }
}
window.switchDashboardTab = switchDashboardTab;

// ==========================================
// 7. SECURE SIGN OUT PROCESSOR
// ==========================================
function handleLogout(event) {
  if (event) event.preventDefault();

  fetch('/api/auth/logout', {
    method: 'POST'
  })
  .then(response => {
    if (!response.ok) {
      throw new Error('API server sign-out error.');
    }
    return response.json();
  })
  .then(data => {
    if (data.success) {
      // Clear client cache and redirect home!
      localStorage.removeItem('bella_vista_cart');
      localStorage.removeItem('bella_vista_promo');
      window.location.href = '/';
    } else {
      alert('Failed to log out cleanly.');
    }
  })
  .catch(error => {
    console.error('Logout error:', error);
    alert('Failed to communicate with logout server.');
  });
}
window.handleLogout = handleLogout;

// Helper to escape HTML and prevent injection attacks
function escapeHTML(str) {
  if (!str) return '';
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}
