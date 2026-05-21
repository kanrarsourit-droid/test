/**
 * Bella Vista - Admin Console Controller
 * API Integration & Filtering for Reservations and Gourmet Orders
 */

let reservations = [];
let orders = [];
let activeTab = 'reservations';

// ==========================================
// 1. DATA LOAD ON DOM READY
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  const searchNameInput = document.getElementById('searchName');
  const filterDateInput = document.getElementById('filterDate');
  const searchOrderCustomerInput = document.getElementById('searchOrderCustomer');
  const filterOrderStatusInput = document.getElementById('filterOrderStatus');

  // Load initial reservations
  fetchReservations();

  // Attach search and filter events in real-time for Reservations
  if (searchNameInput) {
    searchNameInput.addEventListener('input', applyFilters);
  }
  if (filterDateInput) {
    filterDateInput.addEventListener('change', applyFilters);
  }

  // Attach search and filter events in real-time for Orders
  if (searchOrderCustomerInput) {
    searchOrderCustomerInput.addEventListener('input', applyOrderFilters);
  }
  if (filterOrderStatusInput) {
    filterOrderStatusInput.addEventListener('change', applyOrderFilters);
  }
});

// ==========================================
// 2. TAB CONTROLLERS
// ==========================================
function switchAdminTab(tabName) {
  activeTab = tabName;
  
  const tabReservationsBtn = document.getElementById('tabReservationsBtn');
  const tabOrdersBtn = document.getElementById('tabOrdersBtn');
  const reservationsSection = document.getElementById('reservationsSection');
  const ordersSection = document.getElementById('ordersSection');
  
  if (tabName === 'reservations') {
    if (tabReservationsBtn) tabReservationsBtn.classList.add('active');
    if (tabOrdersBtn) tabOrdersBtn.classList.remove('active');
    if (reservationsSection) reservationsSection.style.display = 'block';
    if (ordersSection) ordersSection.style.display = 'none';
    fetchReservations();
  } else if (tabName === 'orders') {
    if (tabReservationsBtn) tabReservationsBtn.classList.remove('active');
    if (tabOrdersBtn) tabOrdersBtn.classList.add('active');
    if (reservationsSection) reservationsSection.style.display = 'none';
    if (ordersSection) ordersSection.style.display = 'block';
    fetchOrders();
  }
}
window.switchAdminTab = switchAdminTab;

// ==========================================
// 3. BACKEND RESERVATIONS API GET OPERATIONS
// ==========================================
function fetchReservations() {
  const tableBody = document.getElementById('bookingsTableBody');
  if (tableBody) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="8" style="text-align: center; padding: 40px; color: var(--gold-primary);">
          <i class="fas fa-spinner fa-spin fa-2x" style="margin-bottom: 12px; display: block;"></i>
          Retrieving active reservations...
        </td>
      </tr>
    `;
  }

  fetch('/api/reservations')
    .then(response => {
      if (!response.ok) {
        throw new Error('Network response error fetching active listings.');
      }
      return response.json();
    })
    .then(data => {
      if (data.success) {
        reservations = data.reservations || [];
        calculateStats(reservations);
        renderTable(reservations);
      } else {
        alert('Failed to retrieve bookings: ' + (data.error || 'Server error.'));
      }
    })
    .catch(error => {
      console.error('Error fetching reservations:', error);
      const tableBody = document.getElementById('bookingsTableBody');
      if (tableBody) {
        tableBody.innerHTML = `
          <tr>
            <td colspan="8" style="text-align: center; padding: 40px; color: #e04f4f;">
              <i class="fas fa-exclamation-triangle fa-2x" style="margin-bottom: 12px; display: block;"></i>
              Failed to connect to backend server. Ensure application is running.
            </td>
          </tr>
        `;
      }
    });
}

// ==========================================
// 4. STATISTICAL CALCULATOR ENGINE (RESERVATIONS)
// ==========================================
function calculateStats(list) {
  const statTotal = document.getElementById('statTotal');
  const statGuests = document.getElementById('statGuests');
  const statToday = document.getElementById('statToday');

  if (!statTotal || !statGuests || !statToday) return;

  statTotal.textContent = list.length;

  let guestSum = 0;
  list.forEach(item => {
    const sizeStr = item.guests || '0';
    const parsed = parseInt(sizeStr.replace('+', ''));
    if (!isNaN(parsed)) {
      guestSum += parsed;
    }
  });
  statGuests.textContent = guestSum;

  const todayStr = new Date().toISOString().split('T')[0];
  const todayCount = list.filter(item => item.date === todayStr).length;
  statToday.textContent = todayCount;
}

// ==========================================
// 5. DATA RENDERING ENGINE (RESERVATIONS)
// ==========================================
function renderTable(list) {
  const tableBody = document.getElementById('bookingsTableBody');
  const bookingsTable = document.getElementById('bookingsTable');
  const emptyState = document.getElementById('emptyState');

  if (!tableBody || !bookingsTable || !emptyState) return;

  tableBody.innerHTML = '';

  if (list.length === 0) {
    bookingsTable.style.display = 'none';
    emptyState.style.display = 'block';
    return;
  }

  bookingsTable.style.display = 'table';
  emptyState.style.display = 'none';

  list.forEach(item => {
    const tr = document.createElement('tr');
    tr.setAttribute('id', `row-${item.id}`);

    const rawDate = new Date(item.date);
    const cleanDate = isNaN(rawDate.getTime()) 
      ? item.date 
      : rawDate.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });

    tr.innerHTML = `
      <td class="td-name">${escapeHTML(item.name)}</td>
      <td>${escapeHTML(item.email)}</td>
      <td>${escapeHTML(item.phone)}</td>
      <td class="td-party">${escapeHTML(item.guests)} Guests</td>
      <td class="td-date">${cleanDate}</td>
      <td class="td-time"><i class="far fa-clock" style="margin-right:6px; color:var(--gold-primary);"></i> ${escapeHTML(item.time)}</td>
      <td class="td-message" title="${escapeHTML(item.message || 'None')}">${escapeHTML(item.message || 'None')}</td>
      <td style="text-align: right;">
        <button class="btn-cancel" onclick="cancelReservation(${item.id})">
          <i class="fas fa-trash-alt"></i> Cancel Table
        </button>
      </td>
    `;

    tableBody.appendChild(tr);
  });
}

function applyFilters() {
  const searchVal = document.getElementById('searchName').value.toLowerCase().trim();
  const dateVal = document.getElementById('filterDate').value;

  const filtered = reservations.filter(item => {
    const matchName = item.name.toLowerCase().includes(searchVal) || item.email.toLowerCase().includes(searchVal);
    const matchDate = !dateVal || item.date === dateVal;
    return matchName && matchDate;
  });

  renderTable(filtered);
}

// ==========================================
// 6. BACKEND API DELETE CANCELLATIONS
// ==========================================
function cancelReservation(bookingId) {
  const confirmCancel = confirm("Are you sure you want to cancel and remove this reservation? This cannot be undone.");
  if (!confirmCancel) return;

  const row = document.getElementById(`row-${bookingId}`);
  const cancelBtn = row ? row.querySelector('.btn-cancel') : null;

  if (cancelBtn) {
    cancelBtn.disabled = true;
    cancelBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Cancelling...';
  }

  fetch(`/api/reservations/${bookingId}`, {
    method: 'DELETE'
  })
  .then(response => {
    if (!response.ok) {
      throw new Error('API server returned deletion error.');
    }
    return response.json();
  })
  .then(data => {
    if (data.success) {
      if (row) {
        row.classList.add('row-fade-out');
        setTimeout(() => {
          reservations = reservations.filter(item => item.id !== bookingId);
          calculateStats(reservations);
          applyFilters();
        }, 550);
      } else {
        fetchReservations();
      }
    } else {
      alert('Failed to cancel reservation: ' + (data.error || 'Server error.'));
      if (cancelBtn) {
        cancelBtn.disabled = false;
        cancelBtn.innerHTML = '<i class="fas fa-trash-alt"></i> Cancel Table';
      }
    }
  })
  .catch(error => {
    console.error('Error deleting reservation:', error);
    alert('Failed to connect to backend server. Booking was not deleted.');
    if (cancelBtn) {
      cancelBtn.disabled = false;
      cancelBtn.innerHTML = '<i class="fas fa-trash-alt"></i> Cancel Table';
    }
  });
}

// ==========================================
// 7. BACKEND ORDERS API GET & PUT OPERATIONS
// ==========================================
function fetchOrders() {
  const tableBody = document.getElementById('ordersTableBody');
  if (tableBody) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="9" style="text-align: center; padding: 40px; color: var(--gold-primary);">
          <i class="fas fa-spinner fa-spin fa-2x" style="margin-bottom: 12px; display: block;"></i>
          Retrieving customer orders...
        </td>
      </tr>
    `;
  }

  fetch('/api/orders')
    .then(response => {
      if (!response.ok) {
        throw new Error('Network response error fetching placed orders.');
      }
      return response.json();
    })
    .then(data => {
      if (data.success) {
        orders = data.orders || [];
        calculateOrderStats(orders);
        renderOrdersTable(orders);
      } else {
        alert('Failed to retrieve orders: ' + (data.error || 'Server error.'));
      }
    })
    .catch(error => {
      console.error('Error fetching orders:', error);
      const tableBody = document.getElementById('ordersTableBody');
      if (tableBody) {
        tableBody.innerHTML = `
          <tr>
            <td colspan="9" style="text-align: center; padding: 40px; color: #e04f4f;">
              <i class="fas fa-exclamation-triangle fa-2x" style="margin-bottom: 12px; display: block;"></i>
              Failed to connect to backend server. Ensure application is active.
            </td>
          </tr>
        `;
      }
    });
}

function calculateOrderStats(list) {
  const statOrdersTotal = document.getElementById('statOrdersTotal');
  const statRevenue = document.getElementById('statRevenue');
  const statPendingOrders = document.getElementById('statPendingOrders');

  if (!statOrdersTotal || !statRevenue || !statPendingOrders) return;

  statOrdersTotal.textContent = list.length;

  // Calculate gross revenue (sum of successfully non-cancelled orders)
  const revenueSum = list
    .filter(order => order.status !== 'Cancelled')
    .reduce((sum, order) => sum + order.total_price, 0);
  statRevenue.textContent = `$${revenueSum.toFixed(2)}`;

  // Calculate pending shipments count
  const pendingCount = list.filter(order => order.status === 'Pending' || order.status === 'Preparing').length;
  statPendingOrders.textContent = pendingCount;
}

function renderOrdersTable(list) {
  const tableBody = document.getElementById('ordersTableBody');
  const ordersTable = document.getElementById('ordersTable');
  const ordersEmptyState = document.getElementById('ordersEmptyState');

  if (!tableBody || !ordersTable || !ordersEmptyState) return;

  tableBody.innerHTML = '';

  if (list.length === 0) {
    ordersTable.style.display = 'none';
    ordersEmptyState.style.display = 'block';
    return;
  }

  ordersTable.style.display = 'table';
  ordersEmptyState.style.display = 'none';

  list.forEach(item => {
    const tr = document.createElement('tr');
    tr.setAttribute('id', `order-row-${item.id}`);

    // Parse item list representation
    const itemStrings = item.items.map(dish => `${dish.qty}x ${dish.title}`);
    const itemsLabel = itemStrings.join(', ');

    tr.innerHTML = `
      <td style="font-weight:700;" class="gold-text">#${item.id}</td>
      <td>
        <div class="td-name">${escapeHTML(item.name)}</div>
        <div style="font-size:0.75rem; color:var(--text-muted);">${escapeHTML(item.email)}</div>
      </td>
      <td style="max-width: 180px; font-size: 0.8rem; line-height: 1.3;" title="${escapeHTML(item.address)}">${escapeHTML(item.address)}</td>
      <td style="font-size: 0.85rem;">${escapeHTML(item.phone)}</td>
      <td style="max-width: 200px; font-size: 0.8rem; color: var(--text-cream); line-height: 1.3;" title="${escapeHTML(itemsLabel)}">
        ${escapeHTML(itemsLabel)}
      </td>
      <td class="td-party" style="font-size: 0.95rem;">$${item.total_price.toFixed(2)}</td>
      <td style="font-size: 0.8rem;"><i class="far fa-money-bill-1" style="margin-right:4px;"></i> ${escapeHTML(item.payment_method)}</td>
      <td>
        <span class="status-badge status-${item.status.toLowerCase()}">${item.status}</span>
      </td>
      <td style="text-align: right;">
        <select class="status-select" onchange="updateOrderStatus(${item.id}, this.value)">
          <option value="Pending" ${item.status === 'Pending' ? 'selected' : ''}>Pending</option>
          <option value="Preparing" ${item.status === 'Preparing' ? 'selected' : ''}>Preparing</option>
          <option value="Delivered" ${item.status === 'Delivered' ? 'selected' : ''}>Delivered</option>
          <option value="Cancelled" ${item.status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
        </select>
      </td>
    `;

    tableBody.appendChild(tr);
  });
}

function applyOrderFilters() {
  const searchVal = document.getElementById('searchOrderCustomer').value.toLowerCase().trim();
  const statusVal = document.getElementById('filterOrderStatus').value;

  const filtered = orders.filter(item => {
    const matchName = item.name.toLowerCase().includes(searchVal) || item.email.toLowerCase().includes(searchVal);
    const matchStatus = statusVal === 'all' || item.status === statusVal;
    return matchName && matchStatus;
  });

  renderOrdersTable(filtered);
}

function updateOrderStatus(orderId, newStatus) {
  fetch(`/api/orders/${orderId}/status`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ status: newStatus })
  })
  .then(response => {
    if (!response.ok) {
      throw new Error('API server status updates failed.');
    }
    return response.json();
  })
  .then(data => {
    if (data.success) {
      fetchOrders();
    } else {
      alert('Failed to update status: ' + (data.error || 'Server error.'));
    }
  })
  .catch(error => {
    console.error('Error modifying order status:', error);
    alert('Failed to connect to backend server. Status unchanged.');
  });
}
window.updateOrderStatus = updateOrderStatus;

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
