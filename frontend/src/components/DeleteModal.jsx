import { useEffect } from 'react';

export default function DeleteModal({ show, name, onConfirm, onCancel }) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && show) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [show, onCancel]);

  if (!show) return null;

  return (
    <div 
      onClick={onCancel} 
      style={{ 
        position: 'fixed', 
        top: 0, 
        left: 0, 
        right: 0, 
        bottom: 0, 
        width: '100vw', 
        height: '100vh', 
        backgroundColor: 'rgba(15, 23, 42, 0.8)', 
        backdropFilter: 'blur(4px)', 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        zIndex: 99999, 
        padding: '15px', 
        boxSizing: 'border-box' 
      }}
    >
      <div 
        onClick={(e) => e.stopPropagation()}
        style={{ 
          backgroundColor: '#1e293b', 
          padding: '20px 18px', 
          borderRadius: '14px', 
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7)', 
          border: '1px solid #334155', 
          textAlign: 'center', 
          width: '100%', 
          maxWidth: '300px', 
          boxSizing: 'border-box',
          margin: 'auto'
        }}
      >
        <h3 style={{ marginTop: 0, color: '#f87171', fontSize: '15px', marginBottom: '8px' }}>
          ⌬ Potwierdź usunięcie
        </h3>
        
        <p style={{ fontSize: '12px', color: '#94a3b8', margin: '8px 0 18px 0', lineHeight: '1.4' }}>
          Czy na pewno chcesz usunąć <strong style={{ color: '#f8fafc' }}>{name}</strong>?
        </p>
        
        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
          <button 
            onClick={onConfirm} 
            className="action-btn" 
            style={{ backgroundColor: '#ef4444', color: '#ffffff', border: 'none', padding: '9px 12px', borderRadius: '7px', fontWeight: 'bold', cursor: 'pointer', fontSize: '12px', flex: 1 }}
          >
            Tak, usuń
          </button>
          <button 
            onClick={onCancel} 
            className="action-btn" 
            style={{ backgroundColor: '#334155', color: '#94a3b8', border: 'none', padding: '9px 12px', borderRadius: '7px', fontWeight: 'bold', cursor: 'pointer', fontSize: '12px', flex: 1 }}
          >
            Anuluj
          </button>
        </div>
      </div>
    </div>
  );
}