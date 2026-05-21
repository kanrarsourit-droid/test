import React, { useState, useEffect } from 'react';

function Admin({ setView }) {
  const [activeTab, setActiveTab] = useState('reservations');
  const [reservations, setReservations] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchName, setSearchName] = useState('');
  const [filterDate, setFilterDate] = useState('');
  
  const [searchOrderCustomer, setSearchOrderCustomer] = useState('');
  const [filterOrderStatus, setFilterOrderStatus] = useState('all');

  useEffect(() => {
    // Load both tables on load
    Promise.all([
      fetch('/api/reservations').then((res) => {
        if (!res.ok) throw new Error('Unauthorized');
        return res.json();
      }),
      fetch('/api/orders').then((res) => {
        if (!res.ok) throw new Error('Unauthorized');
        return res.json();
      })
    ])
      .then(([resData, ordersData]) => {
        if (resData.success) setReservations(resData.reservations || []);
        if (ordersData.success) setOrders(ordersData.orders || []);
      })
      .catch((err) => {
        console.error('Error fetching admin data:', err);
        setView('login');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [setView]);

  // Actions
  const handleCancelBooking = (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel and delete this table reservation?')) return;

    fetch(`/api/reservations/${bookingId}`, {
      method: 'DELETE'
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setReservations(reservations.filter((r) => r.id !== bookingId));
        } else {
          alert('Failed to cancel reservation: ' + (data.error || 'Server error.'));
        }
      })
      .catch((err) => {
        console.error('Cancel booking error:', err);
        alert('Server connection error.');
      });
  };

  const handleUpdateOrderStatus = (orderId, newStatus) => {
    fetch(`/api/orders/${orderId}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ status: newStatus })
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setOrders(orders.map((o) => o.id === orderId ? { ...o, status: newStatus } : o));
        } else {
          alert('Failed to update status: ' + (data.error || 'Server error.'));
        }
      })
      .catch((err) => {
        console.error('Update status error:', err);
        alert('Server connection error.');
      });
  };

  // Stats calculation
  const getReservationsStats = () => {
    const total = reservations.length;
    const guests = reservations.reduce((sum, r) => sum + parseInt(r.guests || 0, 10), 0);
    const todayStr = new Date().toISOString().split('T')[0];
    const todayBookings = reservations.filter((r) => r.date === todayStr).length;

    return { total, guests, todayBookings };
  };

  const getOrdersStats = () => {
    const total = orders.length;
    const gross = orders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + o.total_price, 0);
    const pending = orders.filter((o) => o.status === 'Pending').length;

    return { total, gross, pending };
  };

  const resStats = getReservationsStats();
  const ordStats = getOrdersStats();

  // Filters application
  const filteredReservations = reservations.filter((r) => {
    const nameMatch = r.name.toLowerCase().includes(searchName.toLowerCase());
    const dateMatch = filterDate === '' || r.date === filterDate;
    return nameMatch && dateMatch;
  });

  const filteredOrders = orders.filter((o) => {
    const custMatch = o.name.toLowerCase().includes(searchOrderCustomer.toLowerCase());
    const statusMatch = filterOrderStatus === 'all' || o.status === filterOrderStatus;
    return custMatch && statusMatch;
  });

  if (loading) {
    return (
      <main className="admin-main" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '500px' }}>
        <h3 className="font-serif gold-text"><i className="fas fa-spinner fa-spin" style={{ marginRight: '10px' }}></i> Loading Admin Console...</h3>
      </main>
    );
  }

  return (
    <main className="admin-main" style={{ paddingTop: '100px' }}>
      <div className="container">
        
        {/* Interactive Admin Tab Panel Navigation */}
        <div className="menu-tabs" style={{ marginBottom: '45px', justifyContent: 'center', borderBottom: '1px solid rgba(212, 175, 55, 0.15)', paddingBottom: '15px' }}>
          <button 
            className={`menu-tab-btn ${activeTab === 'reservations' ? 'active' : ''}`}
            onClick={() => setActiveTab('reservations')}
          >
            Table Reservations
          </button>
          <button 
            className={`menu-tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            Gourmet Food Orders
          </button>
        </div>
        
        {/* ==========================================
             SECTION A: RESERVATIONS MANAGER
             ========================================== */}
        {activeTab === 'reservations' && (
          <div>
            <div className="admin-stats-grid">
              <div className="stat-card">
                <div className="stat-icon"><i className="fas fa-calendar-check"></i></div>
                <div className="stat-details">
                  <h4>Total Bookings</h4>
                  <div className="stat-val">{resStats.total}</div>
                </div>
              </div>
              
              <div className="stat-card">
                <div className="stat-icon"><i className="fas fa-users"></i></div>
                <div className="stat-details">
                  <h4>Total Guests Covered</h4>
                  <div className="stat-val">{resStats.guests}</div>
                </div>
              </div>
              
              <div className="stat-card">
                <div className="stat-icon"><i className="fas fa-clock"></i></div>
                <div className="stat-details">
                  <h4>Upcoming Today</h4>
                  <div className="stat-val">{resStats.todayBookings}</div>
                </div>
              </div>
            </div>
            
            <div className="admin-toolbar">
              <h2 className="toolbar-title font-serif">Reserved Tables</h2>
              
              <div className="toolbar-filters">
                <div className="filter-group">
                  <label htmlFor="searchName">Search Guest</label>
                  <input 
                    type="text" 
                    id="searchName" 
                    className="filter-input" 
                    placeholder="Type name..." 
                    value={searchName}
                    onChange={(e) => setSearchName(e.target.value)}
                  />
                </div>
                
                <div className="filter-group">
                  <label htmlFor="filterDate">Filter Date</label>
                  <input 
                    type="date" 
                    id="filterDate" 
                    className="filter-input" 
                    value={filterDate}
                    onChange={(e) => setFilterDate(e.target.value)}
                  />
                </div>
              </div>
            </div>
            
            <div className="table-container">
              {filteredReservations.length > 0 ? (
                <div style={{ overflowX: 'auto' }}>
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Guest Name</th>
                        <th>Email</th>
                        <th>Phone</th>
                        <th>Party Size</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Special Requests</th>
                        <th style={{ textAlign: 'right' }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredReservations.map((r) => (
                        <tr key={r.id}>
                          <td className="td-name">{r.name}</td>
                          <td>{r.email}</td>
                          <td>{r.phone}</td>
                          <td className="td-party">{r.guests} guests</td>
                          <td>{r.date}</td>
                          <td>{r.time}</td>
                          <td>{r.message || <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>None</span>}</td>
                          <td style={{ textAlign: 'right' }}>
                            <button className="btn-cancel" onClick={() => handleCancelBooking(r.id)}>
                              <i className="far fa-trash-alt"></i> Cancel
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="empty-state" style={{ display: 'block' }}>
                  <i className="fas fa-calendar-times"></i>
                  <h3 className="font-serif">No Reservations Found</h3>
                  <p>No customer tables have been secured or match the filter parameters.</p>
                </div>
              )}
            </div>
          </div>
        )}
        
        {/* ==========================================
             SECTION B: ORDERS MANAGER
             ========================================== */}
        {activeTab === 'orders' && (
          <div>
            <div className="admin-stats-grid">
              <div className="stat-card">
                <div className="stat-icon"><i className="fas fa-shopping-basket"></i></div>
                <div className="stat-details">
                  <h4>Total Orders</h4>
                  <div className="stat-val">{ordStats.total}</div>
                </div>
              </div>
              
              <div className="stat-card">
                <div className="stat-icon"><i className="fas fa-coins"></i></div>
                <div className="stat-details">
                  <h4>Gross Revenue</h4>
                  <div className="stat-val">${ordStats.gross.toFixed(2)}</div>
                </div>
              </div>
              
              <div className="stat-card">
                <div className="stat-icon"><i className="fas fa-truck-loading"></i></div>
                <div className="stat-details">
                  <h4>Pending Shipments</h4>
                  <div className="stat-val">{ordStats.pending}</div>
                </div>
              </div>
            </div>
            
            <div className="admin-toolbar">
              <h2 className="toolbar-title font-serif">Customer Food Orders</h2>
              
              <div className="toolbar-filters">
                <div className="filter-group">
                  <label htmlFor="searchOrderCustomer">Search Customer</label>
                  <input 
                    type="text" 
                    id="searchOrderCustomer" 
                    className="filter-input" 
                    placeholder="Type name..." 
                    value={searchOrderCustomer}
                    onChange={(e) => setSearchOrderCustomer(e.target.value)}
                  />
                </div>
                
                <div className="filter-group">
                  <label htmlFor="filterOrderStatus">Order Status</label>
                  <select 
                    id="filterOrderStatus" 
                    className="filter-input"
                    value={filterOrderStatus}
                    onChange={(e) => setFilterOrderStatus(e.target.value)}
                  >
                    <option value="all">All Statuses</option>
                    <option value="Pending">Pending</option>
                    <option value="Preparing">Preparing</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
            </div>
            
            <div className="table-container">
              {filteredOrders.length > 0 ? (
                <div style={{ overflowX: 'auto' }}>
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Order ID</th>
                        <th>Customer</th>
                        <th>Destination Address</th>
                        <th>Phone</th>
                        <th>Items Ordered</th>
                        <th>Total Paid</th>
                        <th>Method</th>
                        <th>Status</th>
                        <th style={{ textAlign: 'right' }}>Update Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredOrders.map((o) => (
                        <tr key={o.id}>
                          <td>#{o.id}</td>
                          <td className="td-name">{o.name} <br/> <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 'normal' }}>{o.email}</span></td>
                          <td style={{ maxWidth: '200px', wordBreak: 'break-word' }}>{o.address}</td>
                          <td>{o.phone}</td>
                          <td>
                            <div className="ordered-items-list">
                              {o.items.map((it, idx) => (
                                <div key={idx}>{it.title} (x{it.qty})</div>
                              ))}
                            </div>
                          </td>
                          <td className="gold-text">${o.total_price.toFixed(2)}</td>
                          <td>{o.payment_method}</td>
                          <td>
                            <span className={
                              o.status === 'Pending' ? 'status-badge status-pending' :
                              o.status === 'Preparing' ? 'status-badge status-preparing' :
                              o.status === 'Delivered' ? 'status-badge status-delivered' :
                              'status-badge status-cancelled'
                            }>
                              {o.status}
                            </span>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <select 
                              className="status-select" 
                              value={o.status} 
                              onChange={(e) => handleUpdateOrderStatus(o.id, e.target.value)}
                            >
                              <option value="Pending">Pending</option>
                              <option value="Preparing">Preparing</option>
                              <option value="Delivered">Delivered</option>
                              <option value="Cancelled">Cancelled</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="empty-state" style={{ display: 'block' }}>
                  <i className="fas fa-utensils"></i>
                  <h3 className="font-serif">No Food Orders Found</h3>
                  <p>No customer checkout orders match the current status or search filter parameters.</p>
                </div>
              )}
            </div>
          </div>
        )}
        
      </div>
    </main>
  );
}

export default Admin;
