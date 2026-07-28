import React, { useState, useEffect } from 'react';

export default function MfaScreen({ email, onMfaSuccess, onBackToLogin }) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [timeLeft, setTimeLeft] = useState(600); 
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('http://localhost:8000/api/login/mfa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, code }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Błąd weryfikacji kodu MFA');
      }

      onMfaSuccess(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError('');
    setMessage('');

    try {
      const res = await fetch('http://localhost:8000/api/login/mfa/resend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setMessage('Nowy kod został wysłany do Mailpita!');
      setTimeLeft(600);
      setCode('');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={{ 
      fontFamily: 'Segoe UI, Roboto, sans-serif', 
      backgroundColor: '#0f172a', 
      minHeight: '100vh', 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      color: '#f3f4f6', 
      padding: '20px' 
    }}>
      <style>{`
        .mfa-input {
          width: 100%;
          padding: 14px !important;
          border-radius: 12px;
          border: 2px solid #0284c7;
          background-color: #0f172a !important;
          color: #38bdf8 !important;
          font-size: 28px;
          font-family: monospace;
          letter-spacing: 0.5em;
          text-align: center;
          outline: none;
          box-sizing: border-box;
        }
        .mfa-input:focus {
          box-shadow: 0 0 15px rgba(56, 189, 248, 0.3);
        }
      `}</style>
      <div style={{ 
        backgroundColor: '#1e293b', 
        padding: '40px 35px', 
        borderRadius: '24px', 
        boxShadow: '0 25px 50px -12px rgba(0,0,0,0.7)', 
        maxWidth: '420px', 
        width: '100%',
        border: '1px solid #334155'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '25px' }}>
          <div style={{ fontSize: '40px', marginBottom: '10px' }}>🔐</div>
          <h2 style={{ margin: '0 0 8px 0', fontSize: '24px', fontWeight: '800' }}>
            Weryfikacja dwuetapowa
          </h2>
          <p style={{ margin: 0, color: '#94a3b8', fontSize: '14px', lineHeight: '1.5' }}>
            Wysłaliśmy 6-cyfrowy kod na Twój e-mail:<br />
            <strong style={{ color: '#38bdf8' }}>{email}</strong>
          </p>
        </div>
        {error && (
          <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.15)', color: '#f87171', padding: '12px', borderRadius: '10px', marginBottom: '20px', fontSize: '13px', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
            ⚠️ {error}
          </div>
        )}
        {message && (
          <div style={{ backgroundColor: 'rgba(16, 185, 129, 0.15)', color: '#34d399', padding: '12px', borderRadius: '10px', marginBottom: '20px', fontSize: '13px', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
            ✓ {message}
          </div>
        )}
        <form onSubmit={handleVerify}>
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '12px', fontWeight: '700', color: '#cbd5e1', textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: 'center' }}>
              Wprowadź kod z e-maila
            </label>
            <input 
              type="text" 
              maxLength={6} 
              required 
              value={code} 
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} 
              placeholder="000000" 
              className="mfa-input" 
              autoFocus
            />
          </div>
          <div style={{ textAlign: 'center', marginBottom: '25px', fontSize: '13px', color: '#94a3b8' }}>
            Kod wygaśnie za: <span style={{ color: '#f59e0b', fontWeight: 'bold' }}>{formatTime(timeLeft)}</span>
          </div>
          <button 
            type="submit" 
            disabled={loading || code.length !== 6 || timeLeft === 0} 
            style={{ 
              width: '100%', 
              padding: '14px', 
              background: 'linear-gradient(135deg, #38bdf8 0%, #0284c7 100%)', 
              color: '#ffffff', 
              border: 'none', 
              borderRadius: '12px', 
              fontWeight: '700', 
              fontSize: '16px',
              cursor: 'pointer',
              opacity: (loading || code.length !== 6 || timeLeft === 0) ? 0.6 : 1
            }}
          >
            {loading ? 'Weryfikacja...' : 'Zatwierdź i zaloguj'}
          </button>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '25px', paddingTop: '18px', borderTop: '1px solid #334155', fontSize: '13px' }}>
            <button type="button" onClick={onBackToLogin} style={{ background: 'none', border: 'none', color: '#38bdf8', cursor: 'pointer', fontWeight: '600'}}>
              Wróć
            </button>
            <button type="button" onClick={handleResend} style={{ background: 'none', border: 'none', color: '#38bdf8', cursor: 'pointer', fontWeight: '600' }}>
              Wyślij kod ponownie
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}