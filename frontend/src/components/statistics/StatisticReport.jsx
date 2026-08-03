import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const STATUS_COLORS = {
  'Nowy': '#3b82f6',
  'W procesie': '#eab308',
  'Rozwiązany': '#22c55e',
  'Zamknięty': '#475569',
};

export default function StatisticReport({ ticketStats }) {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  if (!Array.isArray(ticketStats)) {
    return (
      <div style={{ color: '#f87171', textAlign: 'center', padding: '60px', backgroundColor: '#1e293b', borderRadius: '16px', border: '1px solid #334155' }}>
        Oczekiwano tablicy z danymi, a otrzymano inny format.
      </div>
    );
  }
  if (ticketStats.length === 0) {
    return (
      <div style={{ color: '#94a3b8', textAlign: 'center', padding: '60px', backgroundColor: '#1e293b', borderRadius: '16px', border: '1px solid #334155' }}>
        <svg className="spinner-animation" xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: '15px' }}>
          <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"></path>
          <path d="M21 3v5h-5"></path>
        </svg>
        <div style={{ color: '#cbd5e1', fontSize: '15px', fontWeight: '600' }}>
          Ładowanie statystyk lub brak zgłoszeń w bazie...
        </div>
      </div>
    );
  }
  const totalTickets = ticketStats.reduce((sum, item) => sum + (Number(item.value) || 0), 0);
  if (totalTickets === 0) {
    return (
      <div style={{ color: '#94a3b8', textAlign: 'center', padding: '60px', backgroundColor: '#1e293b', borderRadius: '16px', border: '1px solid #334155' }}>
        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: '15px' }}>
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="8" y1="12" x2="16" y2="12"></line>
        </svg>
        <div style={{ color: '#cbd5e1', fontSize: '15px', fontWeight: '600' }}>
          Brak zgłoszeń do wyświetlenia na wykresie (wszystkie wartości wynoszą 0).
        </div>
      </div>
    );
  }
  return (
    <div style={{ backgroundColor: '#1e293b', padding: isMobile ? '15px' : '30px', borderRadius: '16px', border: '1px solid #334155', color: '#f8fafc', boxShadow: '0 10px 25px rgba(0,0,0,0.3)' }}>
      <h2 style={{ borderBottom: '1px solid #334155', paddingBottom: '15px', marginBottom: '30px', color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21.21 15.89A10 10 0 1 1 8 2.83"></path>
          <path d="M22 12A10 10 0 0 0 12 2v10z"></path>
        </svg>
        Statystyki Zgłoszeń
      </h2>
      <div style={{ backgroundColor: '#0f172a', padding: isMobile ? '15px' : '30px', borderRadius: '12px', border: '1px solid #334155', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <h3 style={{ margin: '0 0 20px 0', color: '#cbd5e1', fontSize: '16px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Statystyka Zgłoszeń
        </h3>
        <div style={{ width: '100%', height: isMobile ? '260px' : '500px', maxWidth: '800px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={ticketStats}
                cx="50%"
                cy="50%"
                innerRadius={isMobile ? 75 : 130}
                outerRadius={isMobile ? 105 : 190}
                paddingAngle={5}
                dataKey="value"
                nameKey="name"
                stroke="none"
              >
                {ticketStats.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={STATUS_COLORS[entry.name] || '#38bdf8'} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#f8fafc', fontWeight: 'bold' }}
                itemStyle={{ color: '#f8fafc' }}
                formatter={(value) => [`${value} zgłoszeń`, 'Ilość']}
              />
              <Legend 
                verticalAlign="bottom" 
                height={40} 
                iconType="circle" 
                wrapperStyle={{ color: '#cbd5e1', fontSize: '13px', paddingTop: '20px' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', 
          gap: '20px',
          width: '100%',
          maxWidth: '800px',
          marginTop: isMobile ? '10px' : '20px'
        }}>
          {ticketStats.map((stat, index) => (
            <div key={index} style={{
              backgroundColor: '#1e293b',
              border: '1px solid #334155',
              borderRadius: '12px',
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              borderTop: `4px solid ${STATUS_COLORS[stat.name] || '#38bdf8'}`,
              boxShadow: '0 4px 6px -1px rgba(0,0,0,0.2)'
            }}>
              <span style={{ color: '#94a3b8', fontSize: '12px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px', textAlign: 'center' }}>
                {stat.name}
              </span>
              <span style={{ color: '#f8fafc', fontSize: '28px', fontWeight: 'bold' }}>
                {stat.value}
              </span>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}