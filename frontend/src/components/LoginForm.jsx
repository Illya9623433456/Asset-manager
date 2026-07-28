import React, { useState, useEffect } from 'react';
import { apiFetch } from '../api/apiClient'; 

export default function LoginForm({ 
  emailInput, setEmailInput, 
  passwordInput, setPasswordInput, 
  loginError, handleLogin,
  onLoginSuccess 
}) {
  const [mfaStep, setMfaStep] = useState(false);
  const [mfaCode, setMfaCode] = useState('');
  const [mfaError, setMfaError] = useState('');
  const [mfaMessage, setMfaMessage] = useState('');
  const [timeLeft, setTimeLeft] = useState(600); 
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!mfaStep || timeLeft <= 0) return;
    const timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [mfaStep, timeLeft]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const onSubmitLogin = async (e) => {
    e.preventDefault();
    setMfaError('');

    if (handleLogin) {
      try {
        const res = await handleLogin(e);
        if (res && res.status === 'mfa_required') {
          setMfaStep(true);
          setTimeLeft(600);
        }
      } catch (err) {}
    }
  };

  const handleVerifyMfa = async (e) => {
    e.preventDefault();
    setMfaError('');
    setLoading(true);

    try {
      const data = await apiFetch('/login/mfa', {
        method: 'POST',
        body: JSON.stringify({ email: emailInput, code: mfaCode }),
      });

      if (data.csrfToken) {
        localStorage.setItem('csrf_token', data.csrfToken);
      }

      if (onLoginSuccess) {
        onLoginSuccess(data);
      } else {
        window.location.reload();
      }
    } catch (err) {
      setMfaError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    setMfaError('');
    setMfaMessage('');

    try {
      const data = await apiFetch('/login/mfa/resend', {
        method: 'POST',
        body: JSON.stringify({ email: emailInput }),
      });

      setMfaMessage(data.message || 'Nowy kod został wysłany na Twój adres e-mail.');
      setTimeLeft(600);
      setMfaCode('');
    } catch (err) {
      setMfaError(err.message);
    }
  };

  return (
    <div style={{ 
      fontFamily: 'Segoe UI, Roboto, sans-serif', backgroundColor: '#0f172a', minHeight: '100vh', 
      display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#f3f4f6', position: 'relative', overflowX: 'hidden',
      padding: '20px 15px', boxSizing: 'border-box'
    }}>
      <style>{`
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: translateY(0); } }
        .animate-btn { transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1) !important; }
        .animate-btn:hover { transform: translateY(-2px); filter: brightness(1.15); box-shadow: 0 4px 15px rgba(56, 189, 248, 0.4); }
        .animate-btn:active { transform: translateY(0) scale(0.97); }
        .animate-fade-up { animation: fadeInUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        
        .login-input-field {
          width: 100%;
          padding: 12px 14px 12px 42px !important;
          border-radius: 10px;
          border: 1px solid #334155;
          background-color: #0f172a !important;
          color: #f8fafc !important;
          box-sizing: border-box;
          outline: none;
          font-size: 14px;
          transition: border-color 0.2s;
        }
        .login-input-field:focus {
          border-color: #38bdf8 !important;
          box-shadow: 0 0 0 2px rgba(56, 189, 248, 0.15);
        }

        .mfa-code-input {
          width: 100%;
          padding: 12px !important;
          border-radius: 10px;
          border: 1px solid #38bdf8;
          background-color: #0f172a !important;
          color: #38bdf8 !important;
          box-sizing: border-box;
          outline: none;
          font-size: 24px;
          font-family: monospace;
          letter-spacing: 0.4em;
          text-align: center;
        }

        .mfa-btn-action {
          background: rgba(56, 189, 248, 0.1);
          border: 1px solid rgba(56, 189, 248, 0.25);
          color: #38bdf8;
          cursor: pointer;
          font-weight: 600;
          padding: 8px 14px;
          border-radius: 8px;
          transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .mfa-btn-action:hover {
          background: rgba(56, 189, 248, 0.2);
          border-color: #38bdf8;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(56, 189, 248, 0.25);
        }
        .mfa-btn-action:active {
          transform: translateY(0) scale(0.97);
        }

        .mfa-btn-back:hover {
          color: #f8fafc;
          background: rgba(255, 255, 255, 0.05);
          transform: translateY(-1px);
        }
        .mfa-btn-back:active {
          transform: translateY(0) scale(0.97);
        }

        @media (max-width: 480px) {
          .login-card {
            padding: 25px 20px !important;
            border-radius: 16px !important;
          }
          .login-header-margin {
            margin-bottom: 25px !important;
          }
          .login-title {
            font-size: 22px !important;
          }
          .login-subtitle {
            font-size: 13px !important;
          }
        }
      `}</style>

      <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '350px', height: '350px', background: 'radial-gradient(circle, rgba(56,189,248,0.1) 0%, rgba(15,23,42,0) 70%)', pointerEvents: 'none' }}></div>
      <div className="animate-fade-up login-card" style={{ backgroundColor: '#1e293b', padding: '40px 35px', borderRadius: '20px', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(51, 65, 85, 0.5)', width: '100%', maxWidth: '400px', position: 'relative', zIndex: 1, boxSizing: 'border-box' }}>
        <div className="login-header-margin" style={{ textAlign: 'center', marginBottom: '30px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '50px', height: '56px', borderRadius: '14px', backgroundColor: 'rgba(56, 189, 248, 0.1)', color: '#38bdf8', fontSize: '24px', marginBottom: '12px', border: '1px solid rgba(56, 189, 248, 0.2)' }}>
            {mfaStep ? '🔐' : '⚡'}
          </div>
          <h2 className="login-title" style={{ margin: '0 0 6px 0', fontSize: '24px', fontWeight: '800', color: '#f8fafc', letterSpacing: '-0.02em' }}>
            {mfaStep ? 'Weryfikacja MFA' : 'Asset Manager'}
          </h2>
          <p className="login-subtitle" style={{ margin: 0, color: '#94a3b8', fontSize: '14px' }}>
            {mfaStep ? `Wpisz kod wysłany na ${emailInput}` : 'Zaloguj się do panelu zarządzania zasobami'}
          </p>
        </div>

        {(loginError || mfaError) && (
          <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#f87171', padding: '10px 14px', borderRadius: '10px', marginBottom: '20px', fontSize: '13px', fontWeight: '500', border: '1px solid rgba(239, 68, 68, 0.2)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>⎋</span> {mfaError || loginError}
          </div>
        )}

        {mfaMessage && (
          <div style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', color: '#34d399', padding: '10px 14px', borderRadius: '10px', marginBottom: '20px', fontSize: '13px', fontWeight: '500', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
            ✓ {mfaMessage}
          </div>
        )}

        {mfaStep ? (
          <form onSubmit={handleVerifyMfa}>
            <div style={{ marginBottom: '18px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '13px', color: '#cbd5e1', textAlign: 'center' }}>
                Kod jednorazowy (6 cyfr)
              </label>
              <input 
                type="text" 
                maxLength={6} 
                required 
                value={mfaCode} 
                onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, ''))} 
                placeholder="123456" 
                className="mfa-code-input" 
                autoFocus
              />
            </div>
            <div style={{ textAlign: 'center', marginBottom: '20px', fontSize: '13px', color: '#94a3b8' }}>
              Kod wygasa za: <strong style={{ color: '#f59e0b' }}>{formatTime(timeLeft)}</strong>
            </div>
            <button 
              type="submit" 
              disabled={loading || mfaCode.length !== 6 || timeLeft === 0} 
              className="animate-btn" 
              style={{ width: '100%', padding: '12px', background: 'linear-gradient(135deg, #38bdf8 0%, #0284c7 100%)', color: '#f8fafc', border: 'none', borderRadius: '10px', fontWeight: '700', cursor: 'pointer', fontSize: '15px', boxShadow: '0 4px 6px -1px rgba(2, 132, 199, 0.3)', opacity: (loading || mfaCode.length !== 6 || timeLeft === 0) ? 0.6 : 1 }}
            >
              {loading ? 'Weryfikacja...' : 'Zaloguj się'}
            </button>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px', paddingTop: '15px', borderTop: '1px solid #334155', fontSize: '13px' }}>
              <button type="button" onClick={() => setMfaStep(false)} className="mfa-btn-action">
                Wróć
              </button>
              <button type="button" onClick={handleResendCode} className="mfa-btn-action">
                Wyślij kod ponownie
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={onSubmitLogin}>
            <div style={{ marginBottom: '18px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '13px', color: '#cbd5e1' }}>E-mail</label>
              <div style={{ position: 'relative' }}>
                <svg style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#64748b', zIndex: 2 }} xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
                <input 
                  type="email" 
                  required 
                  autoComplete="username" 
                  value={emailInput} 
                  onChange={(e) => setEmailInput(e.target.value)} 
                  placeholder="np. pracownik@firma.pl" 
                  className="login-input-field" 
                />
              </div>
            </div>
            <div style={{ marginBottom: '25px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '13px', color: '#cbd5e1' }}>Hasło</label>
              <div style={{ position: 'relative' }}>
                <svg style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#64748b', zIndex: 2 }} xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                <input 
                  type="password" 
                  required 
                  autoComplete="current-password" 
                  value={passwordInput} 
                  onChange={(e) => setPasswordInput(e.target.value)} 
                  placeholder="••••••••" 
                  className="login-input-field" 
                />
              </div>
            </div>
            <button type="submit" className="animate-btn" style={{ width: '100%', padding: '12px', background: 'linear-gradient(135deg, #38bdf8 0%, #0284c7 100%)', color: '#f8fafc', border: 'none', borderRadius: '10px', fontWeight: '700', cursor: 'pointer', fontSize: '15px', boxShadow: '0 4px 6px -1px rgba(2, 132, 199, 0.3)' }}>
              Zaloguj się
            </button>
          </form>
        )}
      </div>
    </div>
  );
}