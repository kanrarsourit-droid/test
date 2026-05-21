import React, { useState, useEffect } from 'react';

function Dashboard({ setView }) {
  const [profile, setProfile] = useState(null);
  const [reservations, setReservations] = useState([]);
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState('reservations');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/users/dashboard')
      .then((res) => {
        if (!res.ok) throw new Error('Unauthorized');
        return res.json();
      })
      .then((data) => {
        if (data.success) {
          setProfile(data.profile);
          setReservations(data.reservations || []);
          setOrders(data.orders || []);
        }
      })
      .catch((err) => {
        console.error('Error loading dashboard:', err);
        setView('login');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [setView]);

  const getStatusBadgeClass = (status) => {
    const s = (status || 'Pending').toLowerCase();
    if (s === 'pending') return 'status-badge status-pending';
    if (s === 'preparing') return 'status-badge status-preparing';
    if (s === 'delivered') return 'status-badge status-delivered';
    return 'status-badge status-cancelled';
  };

  if (loading) {
    return (
      <main className="dashboard-main" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '500px' }}>
        <h3 className="font-serif gold-text"><i className="fas fa-spinner fa-spin" style={{ marginRight: '10px' }}></i> Loading Dining Profile...</h3>
      </main>
    );
  }

  return (
    <main className="dashboard-main" style={{ paddingTop: '100px' }}>
      <div className="container">
        <div className="dashboard-grid">
          
          {/* Column 1: Customer Profile Overview Card */}
          <div className="profile-card">
            <div className="avatar-wrapper">
              <i className="fas fa-user-tie"></i>
            </div>
            <h2 className="profile-name font-serif">{profile?.name || 'Gourmet Guest'}</h2>
            <span className="profile-role">Gourmet Customer</span>
            
            <div className="profile-info-group">
              <div className="info-item">
                <div className="info-label">Email Address</div>
                <div className="info-val">{profile?.email || '...'}</div>
              </div>
              
              <div className="info-item">
                <div className="info-label">Contact Phone</div>
                <div className="info-val">{profile?.phone || '...'}</div>
              </div>
              
              <div className="info-item">
                <div className="info-label">Saved Main Address</div>
                <div className="info-val">Via dei Calzaiuoli 42, FI</div>
              </div>
            </div>
          </div>
          
          {/* Column 2: Interactive Tabs & Panel Summaries */}
          <div className="dashboard-panel">
            
            {/* Navigation Tabs Header */}
            <div className="tab-header">
              <button 
                className={`tab-btn ${activeTab === 'reservations' ? 'active' : ''}`} 
                onClick={() => setActiveTab('reservations')}
              >
                My Table Bookings ({reservations.length})
              </button>
              <button 
                className={`tab-btn ${activeTab === 'orders' ? 'active' : ''}`} 
                onClick={() => setActiveTab('orders')}
              >
                My Gourmet Orders ({orders.length})
              </button>
            </div>
            
            {/* Tab Section A: My Table Bookings List */}
            {activeTab === 'reservations' && (
              <div>
                {reservations.length > 0 ? (
                  <div style={{ overflowX: 'auto' }}>
                    <table className="history-table">
                      <thead>
                        <tr>
                          <th>Booking ID</th>
                          <th>Date Scheduled</th>
                          <th>Time Slot</th>
                          <th>Guests</th>
                          <th>Special Requests</th>
                          <th style={{ textAlign: 'right' }}>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {reservations.map((r) => (
                          <tr key={r.id}>
                            <td>#{r.id}</td>
                            <td>{r.date}</td>
                            <td>{r.time}</td>
                            <td>{r.guests} guests</td>
                            <td>{r.message || <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>None</span>}</td>
                            <td style={{ textAlign: 'right' }}>
                              <span className="status-badge status-delivered">Confirmed</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="empty-state">
                    <i className="fas fa-calendar-times"></i>
                    <h4 className="font-serif">No Table Reservations Found</h4>
                    <p>You have not secured any dining tables at Bella Vista yet.</p>
                    <button 
                      className="btn-luxe btn-primary" 
                      onClick={() => setView('home')} 
                      style={{ marginTop: '20px', display: 'inline-block', fontSize: '0.75rem', padding: '10px 20px' }}
                    >
                      Book Table Now
                    </button>
                  </div>
                )}
              </div>
            )}
            
            {/* Tab Section B: My Food Orders List */}
            {activeTab === 'orders' && (
              <div>
                {orders.length > 0 ? (
                  <div style={{ overflowX: 'auto' }}>
                    <table className="history-table">
                      <thead>
                        <tr>
                          <th>Order ID</th>
                          <th>Date Placed</th>
                          <th>Destination Address</th>
                          <th>Items Ordered</th>
                          <th>Total Price</th>
                          <th>Payment Mode</th>
                          <th style={{ textAlign: 'right' }}>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.map((o) => (
                          <tr key={o.id}>
                            <td>#{o.id}</td>
                            <td>{new Date(o.created_at).toLocaleDateString()}</td>
                            <td style={{ maxWidth: '200px', wordBreak: 'break-word' }}>{o.address}</td>
                            <td>
                              <div className="ordered-items-list">
                                {o.items.map((it, idx) => (
                                  <div key={idx}>{it.title} (x{it.qty})</div>
                                ))}
                              </div>
                            </td>
                            <td className="gold-text">${o.total_price.toFixed(2)}</td>
                            <td>{o.payment_method}</td>
                            <td style={{ textAlign: 'right' }}>
                              <span className={getStatusBadgeClass(o.status)}>{o.status}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="empty-state">
                    <i className="fas fa-receipt"></i>
                    <h4 className="font-serif">No Placed Food Orders Found</h4>
                    <p>You haven't ordered any gourmet dishes from our digital carta yet.</p>
                    <button 
                      className="btn-luxe btn-primary" 
                      onClick={() => setView('home')} 
                      style={{ marginTop: '20px', display: 'inline-block', fontSize: '0.75rem', padding: '10px 20px' }}
                    >
                      Browse Fine Menu
                    </button>
                  </div>
                )}
              </div>
            )}
            
          </div>
        </div>
      </div>
    </main>
  );
}

export default Dashboard;
