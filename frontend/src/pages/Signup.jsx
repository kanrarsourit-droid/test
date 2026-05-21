import React, { useState } from 'react';

function Signup({ setView, onLoginSuccess }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [isShaking, setIsShaking] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setIsShaking(false);

    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      setLoading(false);
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 500);
      return;
    }

    const signupData = {
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      password,
      confirm_password: confirmPassword
    };

    fetch('/api/auth/signup', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(signupData)
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          alert('Benvenuto! Account created and logged in successfully.');
          onLoginSuccess(data.user);
          setView('home');
        } else {
          setErrorMsg(data.error || 'Failed to create account.');
          setIsShaking(true);
          setTimeout(() => setIsShaking(false), 500);
        }
      })
      .catch((err) => {
        console.error('Signup error:', err);
        setErrorMsg('Failed to connect to authentication server.');
        setIsShaking(true);
        setTimeout(() => setIsShaking(false), 500);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const shakeStyle = {
    animation: isShaking ? 'shake 0.4s ease' : 'none'
  };

  return (
    <div className="auth-body-wrapper" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', width: '100%' }}>
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20%, 60% { transform: translateX(-6px); }
          40%, 80% { transform: translateX(6px); }
        }
        .auth-body-wrapper {
          background: linear-gradient(135deg, #050507 0%, #0c0c10 100%);
          position: relative;
        }
      `}} />

      <div className="auth-container" style={{ width: '100%', maxWidth: '480px' }}>
        <div className="auth-card" style={shakeStyle}>
          
          <div className="auth-logo">
            <a href="#home" onClick={(e) => { e.preventDefault(); setView('home'); }} style={{ textDecoration: 'none' }}>
              <span className="auth-logo-main">Bella Vista</span>
              <span className="auth-logo-sub">Ristorante Italiano</span>
            </a>
          </div>
          
          <p className="auth-subtitle font-serif">Crea un Account — Register Account</p>
          
          {errorMsg && (
            <div className="auth-error-box" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <i className="fas fa-exclamation-circle"></i>
              <span>{errorMsg}</span>
            </div>
          )}
          
          <form onSubmit={handleSubmit}>
            
            <div className="auth-form-group">
              <label className="auth-label" htmlFor="registerName">Full Name</label>
              <div className="auth-input-wrapper">
                <input 
                  type="text" 
                  id="registerName" 
                  className="auth-input" 
                  placeholder="e.g. Giovanni Rossi" 
                  required 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            </div>

            <div className="auth-form-group">
              <label className="auth-label" htmlFor="registerEmail">Email Address</label>
              <div className="auth-input-wrapper">
                <input 
                  type="email" 
                  id="registerEmail" 
                  className="auth-input" 
                  placeholder="e.g. giovanni@example.com" 
                  required 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="auth-form-group">
              <label className="auth-label" htmlFor="registerPhone">Phone Number</label>
              <div className="auth-input-wrapper">
                <input 
                  type="tel" 
                  id="registerPhone" 
                  className="auth-input" 
                  placeholder="e.g. +39 333 444 5555" 
                  required 
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </div>
            
            <div className="auth-form-group">
              <label className="auth-label" htmlFor="registerPassword">Password</label>
              <div className="auth-input-wrapper">
                <input 
                  type={showPassword ? 'text' : 'password'} 
                  id="registerPassword" 
                  className="auth-input" 
                  placeholder="••••••••" 
                  required 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button 
                  type="button" 
                  className="auth-eye-btn" 
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ top: '50%', transform: 'translateY(-50%)' }}
                >
                  <i className={`far ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                </button>
              </div>
            </div>

            <div className="auth-form-group">
              <label className="auth-label" htmlFor="confirmPassword">Confirm Password</label>
              <div className="auth-input-wrapper">
                <input 
                  type={showPassword ? 'text' : 'password'} 
                  id="confirmPassword" 
                  className="auth-input" 
                  placeholder="••••••••" 
                  required 
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            </div>
            
            <button type="submit" className="auth-submit-btn" disabled={loading} style={{ marginTop: '20px' }}>
              {loading ? <><i className="fas fa-spinner fa-spin"></i> Registrazione...</> : 'Registrati (Create Account)'}
            </button>
            
          </form>
          
          <p className="auth-footer-link">
            Already have an account? <a href="#login" onClick={(e) => { e.preventDefault(); setView('login'); }}>Sign In Instead</a>
          </p>
          
        </div>
      </div>
    </div>
  );
}

export default Signup;
