import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom'; 
import TicketChat from '../chat/TicketChat';
let globalTickets = null;
let fetchPromise = null;

const CustomSelect = ({ value, options, onChange, prefix = "", isStatusChange = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState({});
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && dropdownRef.current.contains(event.target)) return;
      if (event.target.closest('.helpdesk-dropdown-menu')) return;
      setIsOpen(false);
    };

    const handleScroll = (event) => {
      if (event.target.closest && event.target.closest('.helpdesk-dropdown-menu')) return;
      setIsOpen(false);
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      window.addEventListener('scroll', handleScroll, true);
      window.addEventListener('resize', () => setIsOpen(false));
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('resize', () => setIsOpen(false));
    };
  }, [isOpen]);

  const handleToggle = () => {
    if (!isOpen && dropdownRef.current) {
      const rect = dropdownRef.current.getBoundingClientRect();
      setMenuStyle({
        position: 'fixed',
        top: rect.bottom + 4, 
        left: rect.left,
        width: rect.width,
        zIndex: 999999 
      });
      setIsOpen(true);
    } else {
      setIsOpen(false);
    }
  };
  const selectedOption = options.find(opt => opt.value === value) || options[0];
  return (
    <div ref={dropdownRef} style={{ width: '100%', minWidth: isStatusChange ? '140px' : '100%' }}>
      <div 
        onClick={handleToggle}
        className="helpdesk-select-trigger"
        style={{
          padding: '10px 15px',
          borderRadius: '8px',
          backgroundColor: '#1e293b',
          color: '#f8fafc',
          border: isOpen ? '1px solid #38bdf8' : '1px solid #334155',
          cursor: 'pointer',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          transition: 'all 0.2s',
          fontSize: '13px',
          userSelect: 'none',
          boxShadow: isOpen ? '0 0 0 3px rgba(56, 189, 248, 0.2)' : 'none'
        }}
      >
        <span>{prefix}{selectedOption.label}</span>
        <span style={{ fontSize: '10px', transition: 'transform 0.3s ease', transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}>▼</span>
      </div>
      {isOpen && createPortal(
        <div 
          className="helpdesk-dropdown-menu"
          style={{
            ...menuStyle,
            backgroundColor: '#0f172a',
            border: '1px solid #334155',
            borderRadius: '8px',
            overflow: 'hidden',
            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.8)',
            animation: 'slideDownFade 0.15s ease-out forwards',
            transformOrigin: 'top'
          }}
        >
          {options.map(opt => (
            <div 
              key={opt.value}
              onClick={(e) => { 
                e.stopPropagation();
                onChange(opt.value); 
                setIsOpen(false); 
              }}
              onMouseEnter={(e) => { e.target.style.backgroundColor = '#1e293b'; e.target.style.color = '#38bdf8'; }}
              onMouseLeave={(e) => { 
                e.target.style.backgroundColor = 'transparent'; 
                e.target.style.color = value === opt.value ? '#fff' : '#cbd5e1'; 
              }}
              style={{
                padding: '10px 15px',
                color: value === opt.value ? '#fff' : '#cbd5e1',
                cursor: 'pointer',
                transition: 'background-color 0.1s, color 0.1s',
                fontSize: '13px',
                fontWeight: value === opt.value ? '600' : '400',
                backgroundColor: value === opt.value ? '#1e293b' : 'transparent'
              }}
            >
              {opt.label}
            </div>
          ))}
        </div>,
        document.body 
      )}
    </div>
  );
};

export default function HelpdeskDashboard({ currentUser }) {
  const [tickets, setTickets] = useState(globalTickets || []);
  const [loading, setLoading] = useState(!globalTickets);
  const [statusFilter, setStatusFilter] = useState('Wszystkie');  
  const [activeChatTicketId, setActiveChatTicketId] = useState(null);
  const updatingTicketId = useRef(null);

  useEffect(() => {
    let isMounted = true;
    if (globalTickets) {
      setTickets(globalTickets);
      setLoading(false);
      return;
    }
    if (!fetchPromise) {
      fetchPromise = fetch('/api/tickets').then(res => {
        if (!res.ok) throw new Error('Network error');
        return res.json();
      });
    }
    fetchPromise.then(data => {
      globalTickets = data;
      if (isMounted) {
        setTickets(data);
        setLoading(false);
      }
    }).catch(error => {
      console.error('Błąd przy pobieraniu zgłoszeń:', error);
      if (isMounted) setLoading(false);
    });
    return () => { isMounted = false; };
  }, []);

  const handleStatusChange = async (ticketId, newStatus) => {
    if (updatingTicketId.current === ticketId) return;
    const currentTicket = tickets.find(t => t.id === ticketId);
    if (currentTicket && currentTicket.status === newStatus) return;
    updatingTicketId.current = ticketId;
    const previousTickets = [...tickets];
    const updatedTickets = tickets.map(ticket => 
      ticket.id === ticketId ? { ...ticket, status: newStatus } : ticket
    );
    setTickets(updatedTickets);
    globalTickets = updatedTickets;
    try {
      const response = await fetch(`/api/tickets/${ticketId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!response.ok) {
        throw new Error('API Error');
      }
    } catch (error) {
      console.error('Błąd przy zmianie statusu:', error);
      setTickets(previousTickets);
      globalTickets = previousTickets;
    } finally {
      updatingTicketId.current = null;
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
  const filteredTickets = statusFilter === 'Wszystkie' 
    ? tickets 
    : tickets.filter(t => t.status === statusFilter);
  const filterOptions = [
    { value: 'Wszystkie', label: 'Wszystkie' },
    { value: 'Nowy', label: 'Nowy' },
    { value: 'W procesie', label: 'W procesie' },
    { value: 'Rozwiązany', label: 'Rozwiązany' },
    { value: 'Zamknięty', label: 'Zamknięty' }
  ];
  const statusOptions = [
    { value: 'Nowy', label: 'Nowy' },
    { value: 'W procesie', label: 'W procesie' },
    { value: 'Rozwiązany', label: 'Rozwiązany' },
    { value: 'Zamknięty', label: 'Zamknięty' }
  ];
  return (
    <div className="helpdesk-main-container" style={{ color: '#f8fafc', position: 'relative' }}>
      <style>
        {`
          @keyframes slideDownFade {
            from { opacity: 0; transform: translateY(-8px) scale(0.98); }
            to { opacity: 1; transform: translateY(0) scale(1); }
          }
          .helpdesk-main-container { padding: 0 30px; }
          .helpdesk-select-trigger:hover { border-color: #38bdf8 !important; background-color: #0f172a !important; }
          .helpdesk-select-trigger:active { transform: scale(0.98); }
          .helpdesk-btn { transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1); }
          .helpdesk-btn:hover { background-color: #0ea5e9 !important; transform: translateY(-2px); box-shadow: 0 4px 12px rgba(56, 189, 248, 0.3); }
          .helpdesk-btn:active { transform: translateY(1px) scale(0.95); }
          .helpdesk-table-container {
            background-color: #1e293b;
            border-radius: 12px;
            border: 1px solid #334155;
            padding-bottom: 0px !important; /* Gwarancja braku pustego miejsca na dole! */
          }
          @media (max-width: 768px) {
            .helpdesk-main-container { padding: 0 12px; }
            .helpdesk-header-container { flex-direction: column; align-items: stretch !important; gap: 15px; }
            .helpdesk-filter-container { max-width: 100% !important; justify-content: space-between; }
            
            .helpdesk-table-container {
              overflow-x: auto; 
            }
          }
        `}
      </style>
      <div className="helpdesk-header-container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ margin: 0, color: '#f8fafc', fontSize: '24px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          ✉ Zgłoszenia
        </h2>
        <div className="helpdesk-filter-container" style={{ display: 'flex', gap: '15px', alignItems: 'center', width: '100%', maxWidth: '250px' }}>
          <label style={{ fontSize: '14px', color: '#94a3b8', fontWeight: '500', whiteSpace: 'nowrap' }}>Status:</label>
          <div style={{ flex: 1 }}>
            <CustomSelect 
              value={statusFilter}
              options={filterOptions}
              onChange={(val) => setStatusFilter(val)}
            />
          </div>
        </div>
      </div>
      {loading ? (
        <div style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>Ładowanie zgłoszeń...</div>
      ) : (
        <div className="helpdesk-table-container">
          <table className="helpdesk-table" style={{ width: '100%', minWidth: '850px', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #334155', backgroundColor: '#0f172a', color: '#94a3b8', textTransform: 'uppercase', fontSize: '11px', letterSpacing: '0.05em' }}>
                <th style={{ padding: '12px 16px', fontWeight: '600', width: '15%' }}>Zgłaszający</th>
                <th style={{ padding: '12px 16px', fontWeight: '600', width: '25%' }}>Temat</th>
                <th style={{ padding: '12px 16px', fontWeight: '600', width: '15%' }}>Sprzęt</th>
                <th style={{ padding: '12px 16px', fontWeight: '600', width: '10%' }}>Status</th>
                <th style={{ padding: '12px 16px', fontWeight: '600', width: '15%' }}>Data zgłoszenia</th>
                <th style={{ padding: '12px 16px', fontWeight: '600', width: '20%', textAlign: 'right' }}>Zarządzaj</th>
              </tr>
            </thead>
            <tbody>
              {filteredTickets.map(ticket => {
                const statusStyle = getStatusColor(ticket.status);
                return (
                  <tr key={ticket.id} style={{ borderBottom: '1px solid #334155', transition: 'background-color 0.2s' }}>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ fontWeight: '600', color: '#fff' }}>
                        {ticket.employee_name || `Pracownik #${ticket.employee_id}`}
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px', fontWeight: '500', color: '#fff' }}>
                      {ticket.subject}
                    </td>
                    <td style={{ padding: '12px 16px', color: '#cbd5e1' }}>
                      {ticket.asset_name ? ticket.asset_name : (ticket.asset_id ? `Sprzęt #${ticket.asset_id}` : <span style={{ color: '#64748b' }}>Ogólne / Brak</span>)}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ backgroundColor: statusStyle.bg, color: statusStyle.text, padding: '6px 12px', borderRadius: '20px', fontSize: '11px', fontWeight: '700', display: 'inline-block', whiteSpace: 'nowrap' }}>
                        {ticket.status}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px', color: '#cbd5e1' }}>{ticket.createdAt}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <div className="helpdesk-manage-actions" style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', alignItems: 'center' }}>
                        <div style={{ width: '140px', textAlign: 'left' }}>
                          <CustomSelect 
                            value={ticket.status}
                            options={statusOptions}
                            onChange={(newVal) => handleStatusChange(ticket.id, newVal)}
                            isStatusChange={true}
                          />
                        </div>
                        <button 
                          onClick={() => setActiveChatTicketId(ticket.id)}
                          className="helpdesk-btn"
                          style={{ padding: '9px 16px', borderRadius: '8px', backgroundColor: '#38bdf8', color: '#0f172a', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px', whiteSpace: 'nowrap' }}
                        >
                          Pokaż Czat
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}      
              {filteredTickets.length === 0 && (
                <tr>
                  <td colSpan="6" style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>Brak zgłoszeń spełniających wybrane kryteria.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
      {activeChatTicketId && (
        <TicketChat 
          ticketId={activeChatTicketId} 
          currentUserId={currentUser?.id || null} 
          onClose={() => setActiveChatTicketId(null)} 
        />
      )}
    </div>
  );
}