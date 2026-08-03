import React, { useMemo, useState, useEffect, useRef } from 'react';
import TicketChat from './chat/TicketChat';

const CustomSelect = ({ value, options, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  const selectedOption = options.find(opt => opt.value === value) || options[0];
  return (
    <div ref={dropdownRef} style={{ position: 'relative', width: '100%' }}>
      <div 
        onClick={() => setIsOpen(!isOpen)}
        style={{
          padding: '12px 16px',
          borderRadius: '8px',
          backgroundColor: '#0f172a',
          color: '#f8fafc',
          border: isOpen ? '1px solid #38bdf8' : '1px solid #334155',
          cursor: 'pointer',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          transition: 'all 0.2s',
          fontSize: '14px',
          userSelect: 'none',
          boxShadow: isOpen ? '0 0 0 3px rgba(56, 189, 248, 0.2)' : 'none'
        }}
      >
        <span>{selectedOption.label}</span>
        <span style={{ fontSize: '10px', transition: 'transform 0.3s ease', transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}>▼</span>
      </div>
      {isOpen && (
        <div style={{
          position: 'absolute',
          top: 'calc(100% + 8px)',
          left: 0,
          right: 0,
          backgroundColor: '#1e293b',
          border: '1px solid #334155',
          borderRadius: '8px',
          zIndex: 50,
          overflow: 'hidden',
          boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)',
          animation: 'slideDownFade 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards',
          transformOrigin: 'top'
        }}>
          {options.map((opt, index) => (
            <div 
              key={index}
              onClick={(e) => { 
                e.stopPropagation();
                onChange(opt.value); 
                setIsOpen(false); 
              }}
              onMouseEnter={(e) => { e.target.style.backgroundColor = '#0f172a'; e.target.style.color = '#38bdf8'; }}
              onMouseLeave={(e) => { 
                e.target.style.backgroundColor = 'transparent'; 
                e.target.style.color = value === opt.value ? '#fff' : '#cbd5e1'; 
              }}
              style={{
                padding: '12px 16px',
                color: value === opt.value ? '#fff' : '#cbd5e1',
                cursor: 'pointer',
                transition: 'background-color 0.15s, color 0.15s',
                fontSize: '14px',
                fontWeight: value === opt.value ? '600' : '400',
                backgroundColor: value === opt.value ? '#0f172a' : 'transparent',
                borderBottom: index !== options.length - 1 ? '1px solid #334155' : 'none'
              }}
            >
              {opt.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default function UserProfile({ user, isExpiringSoonOrExpired, assetHistory = [] }) {
  const [activeTab, setActiveTab] = useState('profile');
  const [tickets, setTickets] = useState([]);
  const [loadingTickets, setLoadingTickets] = useState(false);
  const [hasFetchedTickets, setHasFetchedTickets] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({ subject: '', asset_id: '', description: '' });
  const [activeChatTicketId, setActiveChatTicketId] = useState(null);
  const [toast, setToast] = useState(null);
  
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };
  
  const userAssetHistory = useMemo(() => {
    if (!user?.id || !assetHistory) return [];
    const userName = `${user.firstName} ${user.lastName}`;
    const myHistory = assetHistory.filter(entry => entry.employeeName === userName);
    const uniqueAssets = {};
    myHistory.forEach(entry => {
      if (!uniqueAssets[entry.assetName] || entry.id > uniqueAssets[entry.assetName].id) {
        uniqueAssets[entry.assetName] = entry;
      }
    });
    return Object.values(uniqueAssets).map(entry => {
      const isCurrentlyMine = user.assets && user.assets.some(a => a.name === entry.assetName);
      return {
        id: entry.id,
        name: entry.assetName,
        status: entry.isDeleted ? 'Usunięto z systemu' : entry.status,
        isCurrentlyAssigned: isCurrentlyMine && !entry.isDeleted
      };
    });
  }, [user, assetHistory]);

  useEffect(() => {
    if (activeTab === 'tickets' && !hasFetchedTickets) {
      setLoadingTickets(true);
      fetch('/api/tickets')
        .then(res => res.json())
        .then(data => {
          const myTickets = data.filter(t => t.employee_id === user.id);
          setTickets(myTickets);
          setHasFetchedTickets(true);
        })
        .catch(err => console.error('Błąd pobierania zgłoszeń:', err))
        .finally(() => setLoadingTickets(false));
    }
  }, [activeTab, hasFetchedTickets, user.id]);

  const handleSubmitTicket = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const payload = {
        subject: formData.subject,
        content: formData.description,
        assetId: formData.asset_id === '' ? null : Number(formData.asset_id)
      };
      const response = await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (response.ok) {
        const data = await response.json(); 
        const newLocalTicket = {
          id: data.ticket_id,
          subject: formData.subject,
          asset_id: formData.asset_id === '' ? null : Number(formData.asset_id),
          status: 'Nowy',
          createdAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
          employee_id: user.id
        };
        setTickets([newLocalTicket, ...tickets]);
        setFormData({ subject: '', asset_id: '', description: '' });
        setIsModalOpen(false);
        showToast('Zgłoszenie zostało pomyślnie wysłane!');
      } else {
        const errorData = await response.json();
        showToast(errorData.error || 'Wystąpił błąd serwera podczas wysyłania zgłoszenia.', 'error');
      }
    } catch (error) {
      console.error('Błąd wysyłania:', error);
      showToast('Wystąpił błąd komunikacji. Sprawdź połączenie.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Nowy': return { bg: '#fee2e2', text: '#ef4444' };
      case 'W procesie': return { bg: '#e0f2fe', text: '#0ea5e9' };
      case 'Rozwiązany': return { bg: '#dcfce3', text: '#22c55e' };
      case 'Zamknięty': return { bg: '#f1f5f9', text: '#64748b' };
      default: return { bg: '#334155', text: '#cbd5e1' };
    }
  };

  const assetOptions = [
    { value: '', label: '-- Dotyczy ogólnego problemu / Inne --' },
    ...(user.assets || []).map(asset => ({ value: asset.id, label: asset.name }))
  ];

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '10px 20px 30px 20px', fontFamily: 'Segoe UI, Roboto, sans-serif', color: '#f3f4f6', position: 'relative' }}> 
      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes slideInRight { from { opacity: 0; transform: translateX(50px); } to { opacity: 1; transform: translateX(0); } }
        @keyframes slideDownFade { from { opacity: 0; transform: translateY(-8px) scale(0.98); } to { opacity: 1; transform: translateY(0) scale(1); } }
        .tab-btn { padding: 10px 20px; border-radius: 8px; border: none; cursor: pointer; font-weight: 600; font-size: 14px; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
        .tab-btn:hover:not(.active) { background: rgba(56, 189, 248, 0.1) !important; color: #38bdf8 !important; }
        .tab-btn.active { background: #38bdf8 !important; color: #0f172a !important; box-shadow: 0 4px 12px rgba(56, 189, 248, 0.3); transform: translateY(-1px); }
        .btn-animated { transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1); }
        .btn-animated:hover { transform: translateY(-2px); box-shadow: 0 6px 15px rgba(56, 189, 248, 0.3); filter: brightness(1.1); }
        .btn-animated:active { transform: translateY(1px) scale(0.96); box-shadow: none; }
        .btn-cancel { transition: all 0.2s ease; }
        .btn-cancel:hover { background: rgba(239, 68, 68, 0.1) !important; border-color: #ef4444 !important; color: #ef4444 !important; }
      `}</style>
      {toast && (
        <div style={{ position: 'fixed', top: '30px', right: '30px', zIndex: 9999, background: toast.type === 'error' ? '#ef4444' : '#10b981', color: '#fff', padding: '16px 24px', borderRadius: '12px', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.4)', display: 'flex', alignItems: 'center', gap: '10px', fontWeight: '600', fontSize: '14px', animation: 'slideInRight 0.3s cubic-bezier(0.16, 1, 0.3, 1)' }}>
          <span>{toast.type === 'error' ? '❌' : '✅'}</span>
          {toast.message}
        </div>
      )}
      <div className="profile-card" style={{ background: 'linear-gradient(135deg, #1e293b, #0f172a)', borderRadius: '16px', padding: '30px', marginBottom: '20px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.3)', border: '1px solid #334155', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '20px' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '28px', fontWeight: '700', color: '#f8fafc' }}>Witaj, {user.firstName}!</h2>
          <p style={{ margin: '8px 0 0 0', color: '#94a3b8', fontSize: '14px' }}>Zarządzaj swoim profilem i zgłoszeniami technicznymi.</p>
        </div>
        <div style={{ display: 'flex', gap: '10px', background: '#0f172a', padding: '6px', borderRadius: '12px', border: '1px solid #334155' }}>
          <button onClick={() => setActiveTab('profile')} className={`tab-btn ${activeTab === 'profile' ? 'active' : ''}`} style={{ background: 'transparent', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
            Mój Profil
          </button>
          <button onClick={() => setActiveTab('tickets')} className={`tab-btn ${activeTab === 'tickets' ? 'active' : ''}`} style={{ background: 'transparent', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"></rect><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path></svg>
            Moje Zgłoszenia
          </button>
        </div>
      </div>
      {activeTab === 'profile' && (
        <div style={{ animation: 'fadeIn 0.3s' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '25px', alignItems: 'start', marginBottom: '30px' }}>
            <div className="profile-card profile-card-1" style={{ background: '#1e293b', borderRadius: '16px', padding: '24px', border: '1px solid #334155', minHeight: '300px' }}>
              <h3 style={{ margin: '0 0 20px 0', fontSize: '16px', fontWeight: '600', color: '#38bdf8', borderBottom: '2px solid #334155', paddingBottom: '10px' }}>⚿ Przypisany Sprzęt</h3>
              {user.assets && user.assets.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  {user.assets.map(asset => (
                    <div key={asset.id} style={{ background: '#0f172a', padding: '16px', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div><div style={{ fontWeight: '600', fontSize: '15px' }}>{asset.name}</div></div>
                      <span style={{ background: asset.status?.includes('serwis') ? 'rgba(239, 68, 68, 0.1)' : 'rgba(34, 197, 94, 0.1)', color: asset.status?.includes('serwis') ? '#f87171' : '#4ade80', padding: '6px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' }}>{asset.status}</span>
                    </div>
                  ))}
                </div>
              ) : <div style={{ textAlign: 'center', padding: '40px 0', color: '#64748b' }}>Brak przypisanego sprzętu.</div>}
            </div>
            <div className="profile-card profile-card-2" style={{ background: '#1e293b', borderRadius: '16px', padding: '24px', border: '1px solid #334155', minHeight: '300px' }}>
              <h3 style={{ margin: '0 0 20px 0', fontSize: '16px', fontWeight: '600', color: '#fbbf24', borderBottom: '2px solid #334155', paddingBottom: '10px' }}>⌬ Aktywne Licencje</h3>
              {user.licenses && user.licenses.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  {user.licenses.map(lic => (
                    <div key={lic.id} style={{ background: '#0f172a', padding: '16px', borderRadius: '12px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <div style={{ fontWeight: '600' }}>{lic.softwareName}</div>
                        <span style={{ background: (lic.expiryDate === 'bezterminowa' || lic.expiryDate === '2099-12-31') ? 'rgba(16, 185, 129, 0.1)' : (isExpiringSoonOrExpired(lic.expiryDate) ? 'rgba(245, 158, 11, 0.1)' : 'rgba(168, 85, 247, 0.1)'), color: (lic.expiryDate === 'bezterminowa' || lic.expiryDate === '2099-12-31') ? '#10b981' : (isExpiringSoonOrExpired(lic.expiryDate) ? '#f59e0b' : '#c084fc'), padding: '4px 10px', borderRadius: '20px', fontSize: '11px' }}>{(lic.expiryDate === 'bezterminowa' || lic.expiryDate === '2099-12-31') ? 'Bezterminowa' : (isExpiringSoonOrExpired(lic.expiryDate) ? 'Wygasa wkrótce' : 'Aktywna')}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#64748b' }}>
                        <span>Wygasa: <strong>{(lic.expiryDate === 'bezterminowa' || lic.expiryDate === '2099-12-31') ? '∞ Bezterminowa' : lic.expiryDate}</strong></span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : <div style={{ textAlign: 'center', padding: '40px 0', color: '#64748b' }}>Brak przypisanych licencji.</div>}
            </div>
            <div className="profile-card profile-card-3" style={{ background: '#1e293b', borderRadius: '16px', padding: '24px', border: '1px solid #334155', minHeight: '300px' }}>
              <h3 style={{ margin: '0 0 20px 0', fontSize: '16px', fontWeight: '600', color: '#10b981', borderBottom: '2px solid #334155', paddingBottom: '10px' }}>⌗ Twoje Kompetencje</h3>
              {user.skills && user.skills.length > 0 ? (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                  {user.skills.map(skill => (
                    <span key={skill.id} style={{ background: 'rgba(16, 185, 129, 0.05)', color: '#34d399', border: '1px solid rgba(16, 185, 129, 0.2)', padding: '8px 16px', borderRadius: '12px', fontSize: '13px', fontWeight: '600' }}>⚙ {skill.name}</span>
                  ))}
                </div>
              ) : <div style={{ textAlign: 'center', padding: '40px 0', color: '#64748b' }}>Nie przypisano jeszcze kompetencji.</div>}
            </div>
          </div>
          <div className="profile-card" style={{ background: '#1e293b', borderRadius: '16px', padding: '24px', border: '1px solid #334155' }}>
            <h3 style={{ margin: '0 0 20px 0', fontSize: '16px', fontWeight: '600', color: '#38bdf8', borderBottom: '2px solid #334155', paddingBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ color: '#38bdf8' }}>⏱</span> Historia Twojego Sprzętu
            </h3>
            {userAssetHistory.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '20px 0', color: '#64748b', fontSize: '13px', fontStyle: 'italic' }}>Brak zapisanej historii urządzeń.</div>
            ) : (
              <div className="table-responsive" style={{ borderRadius: '12px', overflow: 'hidden', border: '1px solid #334155' }}>
                <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse', fontSize: '13px', backgroundColor: '#0f172a' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#0f172a', borderBottom: '2px solid #334155', color: '#94a3b8', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      <th style={{ padding: '12px 16px' }}>Nazwa sprzętu</th>
                      <th style={{ padding: '12px 16px' }}>Status urządzenia</th>
                      <th style={{ padding: '12px 16px' }}>Stan przypisania</th>
                    </tr>
                  </thead>
                  <tbody>
                    {userAssetHistory.map((item, idx) => (
                      <tr key={item.id || idx} style={{ borderBottom: '1px solid #334155' }}>
                        <td style={{ padding: '12px 16px', fontWeight: '600', color: '#f8fafc', textDecoration: item.status === 'Usunięto z systemu' ? 'line-through' : 'none' }}>
                          <span style={{ color: '#38bdf8', marginRight: '6px' }}>⚿</span>{item.name}
                        </td>
                        <td style={{ padding: '12px 16px', color: '#94a3b8' }}>{item.status}</td>
                        <td style={{ padding: '12px 16px' }}>
                          {item.isCurrentlyAssigned ? (
                            <span style={{ backgroundColor: 'rgba(34, 197, 94, 0.1)', color: '#4ade80', border: '1px solid rgba(34, 197, 94, 0.3)', padding: '4px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '600' }}>● Aktualnie używany</span>
                          ) : (
                            <span style={{ backgroundColor: 'rgba(100, 116, 139, 0.15)', color: '#94a3b8', border: '1px solid rgba(100, 116, 139, 0.3)', padding: '4px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '600' }}>⎋ Wycofany / Zwrócony</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
      {activeTab === 'tickets' && (
        <div style={{ animation: 'fadeIn 0.3s' }}>
          <div className="profile-card" style={{ background: '#1e293b', borderRadius: '16px', padding: '24px', border: '1px solid #334155' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #334155', paddingBottom: '15px', marginBottom: '20px' }}>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '600', color: '#f8fafc' }}>Lista Twoich zgłoszeń</h3>
              <button onClick={() => setIsModalOpen(true)} className="btn-animated" style={{ padding: '10px 20px', borderRadius: '8px', backgroundColor: '#38bdf8', color: '#0f172a', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                + Nowe Zgłoszenie
              </button>
            </div>
            {loadingTickets ? (
              <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>Ładowanie zgłoszeń...</div>
            ) : (
              <div className="table-responsive" style={{ borderRadius: '12px', overflowX: 'auto', border: '1px solid #334155', WebkitOverflowScrolling: 'touch' }}>
                <table style={{ width: '100%', minWidth: '700px', textAlign: 'left', borderCollapse: 'collapse', fontSize: '14px', backgroundColor: '#0f172a' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#0f172a', borderBottom: '2px solid #334155', color: '#94a3b8', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      <th style={{ padding: '16px 20px', fontWeight: '600' }}>Temat</th>
                      <th style={{ padding: '16px 20px', fontWeight: '600' }}>Dotyczy sprzętu</th>
                      <th style={{ padding: '16px 20px', fontWeight: '600' }}>Status</th>
                      <th style={{ padding: '16px 20px', fontWeight: '600' }}>Data zgłoszenia</th>
                      <th style={{ padding: '16px 20px', fontWeight: '600', textAlign: 'right' }}>Akcja</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tickets.length > 0 ? tickets.map(ticket => {
                      const statusStyle = getStatusColor(ticket.status);
                      const assignedAsset = user.assets?.find(a => a.id === ticket.asset_id || a.id === Number(ticket.asset_id));
                      const assetDisplay = assignedAsset ? assignedAsset.name : (ticket.asset_id ? `Sprzęt #${ticket.asset_id}` : 'Inne');    
                      return (
                        <tr key={ticket.id} style={{ borderBottom: '1px solid #334155', transition: 'background-color 0.2s' }}>
                          <td style={{ padding: '16px 20px', fontWeight: '500', color: '#fff' }}>{ticket.subject}</td>
                          <td style={{ padding: '16px 20px', color: '#cbd5e1' }}>{assetDisplay}</td>
                          <td style={{ padding: '16px 20px' }}>
                            <span style={{ backgroundColor: statusStyle.bg, color: statusStyle.text, padding: '6px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '700', display: 'inline-block' }}>{ticket.status}</span>
                          </td>
                          <td style={{ padding: '16px 20px', color: '#94a3b8' }}>{ticket.createdAt}</td>
                          <td style={{ padding: '16px 20px', textAlign: 'right' }}>
                            <button 
                              className="btn-animated" 
                              onClick={() => setActiveChatTicketId(ticket.id)} 
                              style={{ 
                                padding: '8px 16px', 
                                borderRadius: '6px', 
                                backgroundColor: '#38bdf8',
                                color: '#0f172a',          
                                border: 'none', 
                                cursor: 'pointer', 
                                fontWeight: '700', 
                                fontSize: '12px' 
                              }}
                            >
                              Przejdź do czatu
                            </button>
                          </td>
                        </tr>
                      );
                    }) : (
                      <tr><td colSpan="5" style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>Nie zgłaszałeś jeszcze żadnych problemów.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
      {isModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.75)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(5px)', padding: '20px' }}>
          <div style={{ background: '#1e293b', width: '100%', maxWidth: '500px', borderRadius: '16px', border: '1px solid #334155', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)', overflow: 'hidden', animation: 'fadeIn 0.2s' }}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid #334155', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, color: '#f8fafc', fontSize: '18px' }}>Utwórz nowe zgłoszenie</h3>
              <button onClick={() => setIsModalOpen(false)} style={{ background: 'transparent', border: 'none', color: '#94a3b8', fontSize: '24px', cursor: 'pointer', padding: 0, lineHeight: 1 }}>&times;</button>
            </div>
            <form onSubmit={handleSubmitTicket} style={{ padding: '24px' }}>
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', color: '#94a3b8', fontWeight: '600' }}>Temat zgłoszenia <span style={{color: '#ef4444'}}>*</span></label>
                <input type="text" required placeholder="Krótki opis problemu (np. Niedziałająca myszka)" value={formData.subject} onChange={(e) => setFormData({...formData, subject: e.target.value})} style={{ width: '100%', boxSizing: 'border-box', padding: '12px 16px', borderRadius: '8px', background: '#0f172a', border: '1px solid #334155', color: '#f8fafc', fontSize: '14px', outline: 'none', transition: 'border-color 0.2s' }} onFocus={(e) => e.target.style.borderColor = '#38bdf8'} onBlur={(e) => e.target.style.borderColor = '#334155'} />
              </div>
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', color: '#94a3b8', fontWeight: '600' }}>Wybierz urządzenie</label>
                <CustomSelect value={formData.asset_id} options={assetOptions} onChange={(newVal) => setFormData({...formData, asset_id: newVal})} />
              </div>
              <div style={{ marginBottom: '28px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', color: '#94a3b8', fontWeight: '600' }}>Opis problemu <span style={{color: '#ef4444'}}>*</span></label>
                <textarea required placeholder="Opisz dokładnie swój problem..." rows={4} value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} style={{ width: '100%', boxSizing: 'border-box', padding: '12px 16px', borderRadius: '8px', background: '#0f172a', border: '1px solid #334155', color: '#f8fafc', fontSize: '14px', outline: 'none', resize: 'vertical', transition: 'border-color 0.2s' }} onFocus={(e) => e.target.style.borderColor = '#38bdf8'} onBlur={(e) => e.target.style.borderColor = '#334155'} />
              </div>
              <div style={{ display: 'flex', gap: '15px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn-cancel" style={{ padding: '10px 20px', borderRadius: '8px', background: 'transparent', border: '1px solid #334155', color: '#cbd5e1', cursor: 'pointer', fontWeight: '600', fontSize: '14px' }}>Anuluj</button>
                <button type="submit" disabled={isSubmitting} className="btn-animated" style={{ padding: '10px 20px', borderRadius: '8px', background: '#38bdf8', color: '#0f172a', border: 'none', cursor: isSubmitting ? 'not-allowed' : 'pointer', fontWeight: '600', fontSize: '14px', opacity: isSubmitting ? 0.7 : 1 }}>{isSubmitting ? 'Wysyłanie...' : 'Wyślij zgłoszenie'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
      {activeChatTicketId && (
        <TicketChat 
          ticketId={activeChatTicketId} 
          currentUserId={user.id} 
          onClose={() => setActiveChatTicketId(null)} 
        />
      )}
    </div>
  );
}