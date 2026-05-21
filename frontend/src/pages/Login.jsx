import React, { useState } from 'react';

function Login({ setView, onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [isShaking, setIsShaking] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setIsShaking(false);

    fetch('/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email: email.trim(), password })
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          onLoginSuccess(data.user);
          if (data.user.role === 'admin') {
            setView('admin');
          } else {
            setView('home');
          }
        } else {
          setErrorMsg(data.error || 'Invalid credentials.');
          setIsShaking(true);
          setTimeout(() => setIsShaking(false), 500);
        }
      })
      .catch((err) => {
        console.error('Login error:', err);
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
      {/* Dynamic Shake Styles */}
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
          
          <p className="auth-subtitle font-serif">Accedi al Portale — Access Your Account</p>
          
          {errorMsg && (
            <div className="auth-error-box" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <i className="fas fa-exclamation-circle"></i>
              <span>{errorMsg}</span>
            </div>
          )}
          
          <form onSubmit={handleSubmit}>
            
            <div className="auth-form-group">
              <label className="auth-label" htmlFor="loginEmail">Email Address</label>
              <div className="auth-input-wrapper">
                <input 
                  type="email" 
                  id="loginEmail" 
                  className="auth-input" 
                  placeholder="e.g. guest@example.com" 
                  required 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>
            
            <div className="auth-form-group">
              <label className="auth-label" htmlFor="loginPassword">Password</label>
              <div className="auth-input-wrapper">
                <input 
                  type={showPassword ? 'text' : 'password'} 
                  id="loginPassword" 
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
            
            <div className="auth-options">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input type="checkbox" id="rememberMe" style={{ accentColor: 'var(--gold-primary)', cursor: 'pointer' }} />
                <label htmlFor="rememberMe" style={{ color: 'var(--text-muted)', cursor: 'pointer' }}>Remember me</label>
              </div>
              <a 
                href="#forgot" 
                className="auth-forgot" 
                onClick={(e) => { e.preventDefault(); alert('For simulation, try logging in with email admin@bellavista.com and password admin.'); }}
              >
                Forgot Password?
              </a>
            </div>
            
            <button type="submit" className="auth-submit-btn" disabled={loading}>
              {loading ? <><i className="fas fa-spinner fa-spin"></i> Accedi...</> : 'Accedi (Sign In)'}
            </button>
            
          </form>
          
          <p className="auth-footer-link">
            New to Bella Vista? <a href="#signup" onClick={(e) => { e.preventDefault(); setView('signup'); }}>Create an Account</a>
          </p>
          
        </div>
      </div>
    </div>
  );
}

export default Login;
