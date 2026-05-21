import React, { useState, useEffect } from 'react';

function BookingForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [guests, setGuests] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [message, setMessage] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  
  const [minDate, setMinDate] = useState('');

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    setMinDate(today);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);

    const bookingData = {
      name,
      email,
      phone,
      guests,
      date,
      time,
      message
    };

    fetch('/api/reservations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(bookingData)
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setSuccess(true);
        } else {
          alert('Failed to book table: ' + (data.error || 'Server error.'));
        }
      })
      .catch((err) => {
        console.error('Reservation error:', err);
        alert('Failed to connect to the reservation server.');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const handleReset = () => {
    setName('');
    setEmail('');
    setPhone('');
    setGuests('');
    setDate('');
    setTime('');
    setMessage('');
    setSuccess(false);
  };

  return (
    <div className="reservation-card" id="bookingCard">
      {!success ? (
        <form className="booking-form" id="bookingForm" onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="bookingName">Full Name</label>
              <input 
                type="text" 
                id="bookingName" 
                className="form-control" 
                placeholder="Your Name" 
                required 
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label htmlFor="bookingEmail">Email Address</label>
              <input 
                type="email" 
                id="bookingEmail" 
                className="form-control" 
                placeholder="Your Email" 
                required 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="bookingPhone">Phone Number</label>
              <input 
                type="tel" 
                id="bookingPhone" 
                className="form-control" 
                placeholder="+39 333 123 456" 
                required 
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            <div className="form-group form-group-select">
              <label htmlFor="bookingGuests">Party Size</label>
              <select 
                id="bookingGuests" 
                className="form-control" 
                required
                value={guests}
                onChange={(e) => setGuests(e.target.value)}
              >
                <option value="" disabled>Select Guests</option>
                <option value="1">1 Guest</option>
                <option value="2">2 Guests</option>
                <option value="3">3 Guests</option>
                <option value="4">4 Guests</option>
                <option value="5">5 Guests</option>
                <option value="6">6 Guests</option>
                <option value="7">7 Guests</option>
                <option value="8+">8+ Guests</option>
              </select>
            </div>
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="bookingDate">Date Selection</label>
              <input 
                type="date" 
                id="bookingDate" 
                className="form-control" 
                required 
                min={minDate}
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div className="form-group form-group-select">
              <label htmlFor="bookingTime">Dining Time</label>
              <select 
                id="bookingTime" 
                className="form-control" 
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
              >
                <option value="" disabled>Select Time</option>
                <option value="17:00">5:00 PM</option>
                <option value="18:00">6:00 PM</option>
                <option value="19:00">7:00 PM</option>
                <option value="20:00">8:00 PM</option>
                <option value="21:00">9:00 PM</option>
                <option value="22:00">10:00 PM</option>
              </select>
            </div>
          </div>
          
          <div className="form-group">
            <label htmlFor="bookingMessage">Special Requests (Allergies, Seating Preference)</label>
            <textarea 
              id="bookingMessage" 
              className="form-control" 
              rows="3" 
              placeholder="Let us know if you are celebrating a special occasion..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            ></textarea>
          </div>
          
          <button type="submit" className="btn-luxe btn-primary booking-submit-btn" disabled={loading}>
            {loading ? <><i className="fas fa-spinner fa-spin"></i> Securing Your Table...</> : 'Complete Reservation'}
          </button>
        </form>
      ) : (
        <div className="booking-success-overlay active" id="bookingSuccess">
          <div className="success-icon">
            <i className="fas fa-check"></i>
          </div>
          <h3 className="success-title font-serif">Table Reserved!</h3>
          <p className="success-desc">Benvenuto! A confirmation email and booking details have been dispatched to your address.</p>
          <button onClick={handleReset} className="btn-luxe btn-primary">Book Another Table</button>
        </div>
      )}
    </div>
  );
}

export default BookingForm;
