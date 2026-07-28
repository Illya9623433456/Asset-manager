import React, { useState, useEffect } from 'react';

let globalConfigCache = null;
let isConfigFetching = false; 
let globalLicensesCache = {}; 
let globalLastDays = 30; 

export default function ReportsView() {
  const [licenses, setLicenses] = useState(globalLicensesCache[globalLastDays] || []);
  const [days, setDays] = useState(globalLastDays);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [isFreqOpen, setIsFreqOpen] = useState(false);

  const [config, setConfig] = useState(globalConfigCache || {
    recipients: '',
    daysThreshold: 30,
    frequency: 'daily',
    isActive: true,
    lastSentAt: null,
    lastStatus: null
  });

  const fetchLicenses = async (daysVal) => {
    setLoading(true);
    try {
      const res = await fetch(`http://localhost:8000/api/reports/licenses?days=${daysVal}`);
      const data = await res.json();
      globalLicensesCache[daysVal] = data; 
      setLicenses(data);
    } catch (err) {
      console.error('Błąd pobierania licencji:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchConfig = async () => {
    if (isConfigFetching) return; 
    isConfigFetching = true;
    
    try {
      const res = await fetch('http://localhost:8000/api/reports/config');
      const data = await res.json();
      globalConfigCache = data; 
      setConfig(data);
    } catch (err) {
      console.error('Błąd pobierania konfiguracji:', err);
    } finally {
      isConfigFetching = false;
    }
  };

  useEffect(() => {
    globalLastDays = days; 
    
    const timeoutId = setTimeout(() => {
      if (!globalLicensesCache[days]) {
        fetchLicenses(days);
      } else {
        setLicenses(globalLicensesCache[days]); 
      }
    }, 500); 
    
    return () => clearTimeout(timeoutId);
  }, [days]);

  useEffect(() => {
    if (!globalConfigCache) {
      fetchConfig();
    }
  }, []);

  const handleDaysChange = (newDays) => {
    const val = Math.max(1, newDays);
    setDays(val);
  };

  const handleConfigDaysChange = (newDays) => {
    const val = Math.max(1, newDays);
    setConfig({ ...config, daysThreshold: val });
  };

  const handleSaveConfig = async (e) => {
    e.preventDefault();
    setStatusMsg('');
    try {
      const res = await fetch('http://localhost:8000/api/reports/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      });
      if (res.ok) {
        setStatusMsg('✓ Zapisano ustawienia wysyłki!');
        globalConfigCache = null; 
        fetchConfig();
      }
    } catch (err) {
      setStatusMsg('❌ Błąd zapisu konfiguracji');
    }
  };

  const handleDownloadCsv = () => {
    window.location.href = `http://localhost:8000/api/reports/licenses/download?days=${days}`;
  };

  const freqLabels = {
    daily: 'Codziennie',
    weekly: 'Co tydzień'
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
      <div style={{ backgroundColor: '#1e293b', padding: '25px', borderRadius: '16px', border: '1px solid #334155', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.3)' }}>
        <h3 style={{ margin: '0 0 18px 0', color: '#38bdf8', fontSize: '18px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span>𝌆</span> Konfiguracja automatycznego raportu e-mail
        </h3>
        {statusMsg && (
          <div style={{ padding: '10px 14px', borderRadius: '8px', backgroundColor: 'rgba(56, 189, 248, 0.1)', color: '#38bdf8', marginBottom: '18px', fontSize: '13px', fontWeight: '600', border: '1px solid rgba(56, 189, 248, 0.2)' }}>
            {statusMsg}
          </div>
        )}
        <form onSubmit={handleSaveConfig} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '16px', alignItems: 'end' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '12px', fontWeight: '700', color: '#94a3b8', letterSpacing: '0.04em' }}>
            </label>
            <input 
              type="text" 
              value={config.recipients} 
              onChange={(e) => setConfig({ ...config, recipients: e.target.value })} 
              placeholder="admin@firma.pl, it@firma.pl" 
              className="dark-input-field"
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '12px', fontWeight: '700', color: '#94a3b8', letterSpacing: '0.04em' }}>
              DNI DO WYGAŚNIĘCIA
            </label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#0f172a', padding: '6px 10px', borderRadius: '8px', border: '1px solid #334155', height: '42px', boxSizing: 'border-box' }}>
              <button 
                type="button"
                onClick={() => handleConfigDaysChange(config.daysThreshold - 5)} 
                className="action-btn"
                style={{ background: 'rgba(51, 65, 85, 0.6)', border: 'none', color: '#38bdf8', borderRadius: '6px', width: '26px', height: '26px', cursor: 'pointer', fontWeight: '800', fontSize: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                -
              </button>
              <div style={{ flex: 1, textAlign: 'center', fontWeight: '800', color: '#38bdf8', fontSize: '15px', fontFamily: 'monospace' }}>
                {config.daysThreshold}
              </div>
              <button 
                type="button"
                onClick={() => handleConfigDaysChange(config.daysThreshold + 5)} 
                className="action-btn"
                style={{ background: 'rgba(51, 65, 85, 0.6)', border: 'none', color: '#38bdf8', borderRadius: '6px', width: '26px', height: '26px', cursor: 'pointer', fontWeight: '800', fontSize: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                +
              </button>
            </div>
          </div>
          <div style={{ position: 'relative' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '12px', fontWeight: '700', color: '#94a3b8', letterSpacing: '0.04em' }}>
              CZĘSTOTLIWOŚĆ WYSYŁKI
            </label>
            <div 
              onClick={() => setIsFreqOpen(!isFreqOpen)}
              className="dark-input-field action-btn"
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', userSelect: 'none', height: '42px' }}
            >
              <span>{freqLabels[config.frequency] || 'Codziennie'}</span>
              <span style={{ transition: 'transform 0.2s', transform: isFreqOpen ? 'rotate(180deg)' : 'rotate(0deg)', fontSize: '12px', color: '#38bdf8' }}>▼</span>
            </div>
            {isFreqOpen && (
              <div className="custom-dropdown-menu" style={{ position: 'absolute', top: '100%', left: 0, right: 0, marginTop: '6px', backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '10px', boxShadow: '0 10px 25px rgba(0,0,0,0.5)', zIndex: 100, overflow: 'hidden' }}>
                <div 
                  onClick={() => { setConfig({ ...config, frequency: 'daily' }); setIsFreqOpen(false); }}
                  style={{ padding: '10px 14px', cursor: 'pointer', fontSize: '14px', color: config.frequency === 'daily' ? '#38bdf8' : '#f8fafc', backgroundColor: config.frequency === 'daily' ? 'rgba(56, 189, 248, 0.1)' : 'transparent', transition: 'background 0.2s' }}
                  onMouseEnter={(e) => e.target.style.backgroundColor = 'rgba(56, 189, 248, 0.15)'}
                  onMouseLeave={(e) => e.target.style.backgroundColor = config.frequency === 'daily' ? 'rgba(56, 189, 248, 0.1)' : 'transparent'}
                >
                  Codziennie
                </div>
                <div 
                  onClick={() => { setConfig({ ...config, frequency: 'weekly' }); setIsFreqOpen(false); }}
                  style={{ padding: '10px 14px', cursor: 'pointer', fontSize: '14px', color: config.frequency === 'weekly' ? '#38bdf8' : '#f8fafc', backgroundColor: config.frequency === 'weekly' ? 'rgba(56, 189, 248, 0.1)' : 'transparent', transition: 'background 0.2s' }}
                  onMouseEnter={(e) => e.target.style.backgroundColor = 'rgba(56, 189, 248, 0.15)'}
                  onMouseLeave={(e) => e.target.style.backgroundColor = config.frequency === 'weekly' ? 'rgba(56, 189, 248, 0.1)' : 'transparent'}
                >
                  Co tydzień
                </div>
              </div>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', height: '42px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontSize: '14px', color: '#f8fafc', fontWeight: '600', userSelect: 'none' }}>
              <input 
                type="checkbox" 
                checked={config.isActive} 
                onChange={(e) => setConfig({ ...config, isActive: e.target.checked })} 
                style={{ width: '18px', height: '18px', accentColor: '#38bdf8', cursor: 'pointer' }}
              />
              Wysyłka aktywna
            </label>
          </div>
          <div>
            <button 
              type="submit" 
              className="action-btn"
              style={{ width: '100%', padding: '11px', background: 'linear-gradient(135deg, #38bdf8 0%, #0284c7 100%)', color: '#ffffff', border: 'none', borderRadius: '10px', fontWeight: '700', cursor: 'pointer', fontSize: '14px', boxShadow: '0 4px 12px rgba(2, 132, 199, 0.3)', height: '42px' }}
            >
              Zapisz ustawienia
            </button>
          </div>
        </form>
        {config.lastStatus && (
          <div style={{ marginTop: '16px', paddingTop: '14px', borderTop: '1px solid #334155', fontSize: '12px', color: '#94a3b8' }}>
            Ostatni status: <strong style={{ color: config.lastStatus.startsWith('SUCCESS') ? '#34d399' : '#f87171' }}>{config.lastStatus}</strong> {config.lastSentAt && `(${config.lastSentAt})`}
          </div>
        )}
      </div>
      <div style={{ backgroundColor: '#1e293b', padding: '25px', borderRadius: '16px', border: '1px solid #334155', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.3)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '15px' }}>
          <div>
            <h3 style={{ margin: 0, color: '#f8fafc', fontSize: '18px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>𝌆</span> Licencje uwzględniane w raporcie
            </h3>
            <p style={{ margin: '4px 0 0 0', color: '#94a3b8', fontSize: '13px' }}>
              Dane wygenerowane przez ten sam serwis logiczny co e-mail
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#0f172a', padding: '4px 8px', borderRadius: '10px', border: '1px solid #334155' }}>
              <span style={{ fontSize: '12px', color: '#94a3b8', paddingLeft: '4px', fontWeight: '600' }}>Wygasające w:</span>
              
              <button 
                type="button"
                onClick={() => handleDaysChange(days - 5)} 
                className="action-btn"
                style={{ background: 'rgba(51, 65, 85, 0.6)', border: 'none', color: '#38bdf8', borderRadius: '6px', width: '26px', height: '26px', cursor: 'pointer', fontWeight: '800', fontSize: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                -
              </button>
              <div style={{ minWidth: '36px', textAlign: 'center', fontWeight: '800', color: '#38bdf8', fontSize: '15px', fontFamily: 'monospace' }}>
                {days}
              </div>
              <button 
                type="button"
                onClick={() => handleDaysChange(days + 5)} 
                className="action-btn"
                style={{ background: 'rgba(51, 65, 85, 0.6)', border: 'none', color: '#38bdf8', borderRadius: '6px', width: '26px', height: '26px', cursor: 'pointer', fontWeight: '800', fontSize: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                +
              </button>
              <span style={{ fontSize: '12px', color: '#94a3b8', paddingRight: '4px', fontWeight: '600' }}>dni</span>
            </div>
            <button 
              onClick={handleDownloadCsv} 
              className="action-btn"
              style={{ padding: '10px 18px', background: 'linear-gradient(135deg, #38bdf8 0%, #0284c7 100%)', color: '#ffffff', border: 'none', borderRadius: '10px', fontWeight: '700', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', boxShadow: '0 4px 12px rgba(2, 132, 199, 0.3)' }}
            >
              𝌆 Pobierz CSV
            </button>
          </div>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #334155', color: '#64748b', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                <th style={{ padding: '12px' }}>Nazwa Licencji</th>
                <th style={{ padding: '12px' }}>Klucz / Numer</th>
                <th style={{ padding: '12px' }}>Przypisana do</th>
                <th style={{ padding: '12px' }}>Data wygaśnięcia</th>
                <th style={{ padding: '12px', textAlign: 'right' }}>Dni do wygaśnięcia</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" style={{ padding: '24px', textAlign: 'center', color: '#94a3b8' }}>Ładowanie danych...</td>
                </tr>
              ) : licenses.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ padding: '24px', textAlign: 'center', color: '#94a3b8' }}>Brak licencji wygasających w ciągu {days} dni.</td>
                </tr>
              ) : (
                licenses.map((lic) => (
                  <tr key={lic.id} style={{ borderBottom: '1px solid rgba(51, 65, 85, 0.4)', transition: 'background 0.2s' }}>
                    <td style={{ padding: '12px 14px', fontWeight: '600', color: '#f8fafc' }}>{lic.softwareName}</td>
                    <td style={{ padding: '12px 14px', fontFamily: 'monospace', color: '#94a3b8', fontSize: '13px' }}>{lic.licenseKey}</td>
                    <td style={{ padding: '12px 14px', color: '#38bdf8', fontWeight: '500' }}>{lic.assignedTo}</td>
                    <td style={{ padding: '12px 14px', color: '#cbd5e1' }}>{lic.expiryDate}</td>
                    <td style={{ padding: '12px 14px', textAlign: 'right' }}>
                      <span style={{ 
                        padding: '4px 10px', 
                        borderRadius: '20px', 
                        fontSize: '12px', 
                        fontWeight: '700',
                        backgroundColor: lic.daysRemaining <= 7 ? 'rgba(239, 68, 68, 0.2)' : 'rgba(245, 158, 11, 0.2)',
                        color: lic.daysRemaining <= 7 ? '#f87171' : '#f59e0b',
                        border: lic.daysRemaining <= 7 ? '1px solid rgba(239, 68, 68, 0.3)' : '1px solid rgba(245, 158, 11, 0.3)'
                      }}>
                        {lic.daysRemaining <= 0 ? 'Wygasła!' : `${lic.daysRemaining} dni`}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}