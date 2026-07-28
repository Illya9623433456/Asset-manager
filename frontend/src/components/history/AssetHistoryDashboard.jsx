import React, { useState, useEffect } from 'react';
import { apiFetch } from '../../api/apiClient';

export default function AssetHistoryDashboard({ assetHistory }) {
  const [localHistory, setLocalHistory] = useState([]);
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
  const [restoreModal, setRestoreModal] = useState({ show: false, entry: null });

  useEffect(() => {
    setLocalHistory(assetHistory || []);
  }, [assetHistory]);

  const showNotification = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 5000);
  };

  const handleRestoreClick = (historyEntry) => {
    setRestoreModal({ show: true, entry: historyEntry });
  };

  const confirmRestore = async () => {
    const entry = restoreModal.entry;
    if (!entry) return;

    try {
      const targetId = entry.assetId || entry.id;
      await apiFetch(`/assets/${targetId}/restore`, { 
        method: 'POST'
      });
      
      setRestoreModal({ show: false, entry: null });
      showNotification(`Urządzenie ${entry.assetName} powróciło do magazynu!`, 'success');
      setLocalHistory(prevHistory => prevHistory.map(item => 
        (item.id === entry.id)
          ? { ...item, isDeleted: false, status: 'Zwrócony do magazynu', employeeName: 'Nieprzypisany' }
          : item
      ));

    } catch (err) {
      setRestoreModal({ show: false, entry: null });
      showNotification(`Błąd podczas przywracania: ${err.message}`, 'error');
    }
  };

  return (
    <div style={{ position: 'relative' }}>
      <style>{`
        @keyframes dropdownFadeIn { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }
      
        .restore-modal-box {
          background-color: #1e293b;
          border: 1px solid #334155;
          border-radius: 16px;
          padding: 30px;
          max-width: 400px;
          width: calc(100% - 40px); 
          box-sizing: border-box; 
          text-align: center;
          box-shadow: 0 25px 50px -12px rgba(0,0,0,0.5);
        }
        
        .restore-modal-actions {
          display: flex;
          gap: 12px;
          margin-top: 10px;
        }

        @media (max-width: 480px) {
          .restore-modal-box {
            padding: 25px 20px; 
          }
          .restore-modal-actions {
            flex-direction: column;
            gap: 12px;
          }
          .restore-modal-actions button {
            width: 100% !important;
            padding: 14px !important; 
            font-size: 15px !important;
          }
        }
      `}</style>
      {toast.show && (
        <div style={{
          position: 'fixed', top: '20px', right: '20px', padding: '16px 24px',
          borderRadius: '12px', boxShadow: '0 10px 25px rgba(0,0,0,0.4)',
          backdropFilter: 'blur(8px)', zIndex: 9999, fontWeight: '600', color: 'white',
          backgroundColor: toast.type === 'success' ? 'rgba(16, 185, 129, 0.95)' : 'rgba(239, 68, 68, 0.95)',
          border: `1px solid ${toast.type === 'success' ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}`,
          display: 'flex', alignItems: 'center', gap: '10px',
          animation: 'dropdownFadeIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards'
        }}>
          <span>{toast.type === 'success' ? '✔' : '⚠️'}</span> {toast.message}
        </div>
      )}
      {restoreModal.show && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.85)', backdropFilter: 'blur(5px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10000 }}>
          <div className="restore-modal-box">
            <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '48px', height: '48px', borderRadius: '50%', backgroundColor: 'rgba(56, 189, 248, 0.1)', color: '#38bdf8', marginBottom: '15px' }}>
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 14 4 9 9 4"></polyline>
                <path d="M20 20v-7a4 4 0 0 0-4-4H4"></path>
              </svg>
            </div>
            <h3 style={{ color: '#f8fafc', marginTop: 0, marginBottom: '10px', fontSize: '18px' }}>Potwierdź przywrócenie</h3>
            <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '25px', lineHeight: '1.5' }}>
              Czy na pewno chcesz przywrócić sprzęt <strong style={{ color: '#38bdf8' }}>{restoreModal.entry?.assetName}</strong> do magazynu? Urządzenie będzie ponownie dostępne do przypisania.
            </p>
            <div className="restore-modal-actions">
              <button 
                onClick={confirmRestore} 
                className="action-btn" 
                style={{ flex: 1, padding: '12px', background: 'linear-gradient(135deg, #38bdf8 0%, #0284c7 100%)', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', fontSize: '14px', boxShadow: '0 4px 12px rgba(2, 132, 199, 0.3)' }}
              >
                Tak, przywróć
              </button>
              <button 
                onClick={() => setRestoreModal({ show: false, entry: null })} 
                className="action-btn" 
                style={{ flex: 1, padding: '12px', backgroundColor: '#334155', color: '#e2e8f0', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', fontSize: '14px' }}
              >
                Anuluj
              </button>
            </div>
          </div>
        </div>
      )}
      <div style={{ marginBottom: '20px' }}>
        <h3 style={{ color: '#f8fafc', marginBottom: '10px', fontSize: '16px' }}>⏱ Historia przypisań sprzętu</h3>
      </div>
      <div className="table-responsive" style={{ boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.3)', borderRadius: '16px', border: '1px solid #334155', marginTop: '20px' }}>
        <table className="custom-table" style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: '#1e293b', color: '#f1f5f9', textAlign: 'left' }}>
          <thead>
            <tr style={{ backgroundColor: '#0f172a', borderBottom: '2px solid #334155', color: '#94a3b8', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              <th style={{ padding: '18px 20px' }}>Urządzenie</th>
              <th style={{ padding: '18px 20px' }}>Pracownik</th>
              <th style={{ padding: '18px 20px' }}>Status w historii</th>
              <th style={{ padding: '18px 20px', textAlign: 'center' }}>Akcje</th>
            </tr>
          </thead>
          <tbody>
            {localHistory && localHistory.length > 0 ? (
              localHistory.map((entry, index) => {
                const isAssigned = Boolean(entry.employeeName && entry.employeeName !== 'Nieprzypisany');
                const isDeleted = entry.isDeleted || entry.status === 'Usunięty / Zutylizowany' || entry.status === 'Usunięto z systemu';

                let badgeStyle = { backgroundColor: 'rgba(56, 189, 248, 0.1)', color: '#38bdf8' };
                if (isDeleted) {
                  badgeStyle = { backgroundColor: 'rgba(239, 68, 68, 0.15)', color: '#f87171', border: '1px solid rgba(239, 68, 68, 0.3)' };
                } else if (!isAssigned || entry.status === 'Zwrócony do magazynu') {
                  badgeStyle = { backgroundColor: 'rgba(100, 116, 139, 0.1)', color: '#94a3b8' };
                }
                return (
                  <tr key={entry.id} style={{ borderBottom: '1px solid #334155', opacity: isDeleted ? 0.7 : 1 }}>
                    <td style={{ padding: '18px 20px', fontWeight: '600', textDecoration: isDeleted ? 'line-through' : 'none' }}>
                      {entry.assetName}
                    </td>
                    <td style={{ padding: '18px 20px' }}>
                      {isAssigned ? (
                        <span>⚙ {entry.employeeName}</span>
                      ) : (
                        <span style={{ color: '#64748b', fontStyle: 'italic', fontSize: '13px' }}>Nieprzypisany</span>
                      )}
                    </td>
                    <td style={{ padding: '18px 20px' }}>
                      <span style={{ 
                        ...badgeStyle,
                        padding: '5px 12px', 
                        borderRadius: '20px', 
                        fontSize: '12px', 
                        fontWeight: '600' 
                      }}>
                        {entry.status}
                      </span>
                    </td>   
                    <td style={{ padding: '18px 20px', textAlign: 'center' }}>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                        {isDeleted && (
                          <button 
                            onClick={() => handleRestoreClick(entry)} 
                            className="action-btn" 
                            style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', color: '#10b981', border: '1px solid rgba(16, 185, 129, 0.3)', padding: '6px 14px', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', fontSize: '12px' }}
                          >
                            Przywróć
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="4" style={{ padding: '30px', textAlign: 'center', color: '#64748b', fontStyle: 'italic' }}>
                  Brak rejestru w bazie.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}