import React, { useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';

export default function AssetDashboard({
  allAssets = [],
  showAssetForm,
  setShowAssetForm,
  isEditingAsset,
  newAssetName,
  setNewAssetName,
  newAssetType,
  setNewAssetType,
  newAssetStatus,
  setNewAssetStatus,
  isAssetTypeOpen,
  setIsAssetTypeOpen,
  isAssetStatusOpen,
  setIsAssetStatusOpen,
  handleAssetSubmit,
  handleAssetEditClick,
  triggerDeleteConfirm,
  resetAllForms
}) {
  const safeAssets = allAssets || [];
  const [selectedAssetForQr, setSelectedAssetForQr] = useState(null);
  const printQrCode = () => {
    const canvas = document.getElementById('qr-code-canvas');
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    const printWindow = window.open('', '', 'width=600,height=600');
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Drukuj Kod QR - ${selectedAssetForQr.name}</title>
          <style>
            @page { margin: 0; size: auto; }
            body { 
              margin: 0; 
              padding: 40px; 
              display: flex; 
              flex-direction: column; 
              align-items: center; 
              font-family: sans-serif; 
              background: #fff; 
              color: #000; 
            }
            .qr-container {
              border: 1px solid #cbd5e1;
              padding: 15px;
              border-radius: 12px;
              display: flex;
              justify-content: center;
              align-items: center;
              margin-top: 10px;
            }
          </style>
        </head>
        <body>
          <h2 style="margin-bottom:5px; font-size: 24px;">${selectedAssetForQr.name}</h2>
          <p style="margin-top:0; color:#64748b; font-size: 14px;">Typ: ${selectedAssetForQr.type} | ID: #${selectedAssetForQr.id}</p>
          <div class="qr-container">
            <img src="${dataUrl}" style="width:250px; height:250px;" />
          </div>
          <script>window.onload = function() { window.print(); window.close(); }</script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };
  const downloadQrCode = () => {
    const canvas = document.getElementById('qr-code-canvas');
    if (!canvas) return;
    const image = canvas.toDataURL('image/png');
    const anchor = document.createElement('a');
    anchor.href = image;
    anchor.download = `QR_${selectedAssetForQr.name.replace(/\s+/g, '_')}_ID${selectedAssetForQr.id}.png`;
    anchor.click();
  };

  return (
    <>
      {!showAssetForm && (
        <div style={{ marginBottom: '20px', textAlign: 'left' }}>
          <button 
            onClick={() => setShowAssetForm(true)} 
            className="action-btn btn-primary responsive-add-btn" 
            style={{ backgroundColor: 'rgba(56, 189, 248, 0.1)', color: '#38bdf8', border: '1px solid rgba(56, 189, 248, 0.4)', padding: '10px 24px', borderRadius: '8px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}
          >
            ⚿ Dodaj nowy sprzęt
          </button>
        </div>
      )}

      {showAssetForm && (
        <div className="animated-form">
          <h3 style={{ color: '#f8fafc', marginTop: 0, marginBottom: '18px', fontSize: '16px' }}>
            {isEditingAsset ? '⚿ Edytuj urządzenie' : '⚿ Nowe urządzenie'}
          </h3>
          
          <form onSubmit={handleAssetSubmit} className="responsive-grid">
            <div className="full-width-col">
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '6px', color: '#94a3b8', fontSize: '12px' }}>Nazwa urządzenia (np. MacBook Pro):</label>
              <input type="text" required value={newAssetName} onChange={(e) => setNewAssetName(e.target.value)} className="dark-input-field search-input" />
            </div>
            
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '6px', color: '#94a3b8', fontSize: '12px' }}>Typ zasobu:</label>
              <div style={{ position: 'relative' }}>
                <div 
                  onClick={() => setIsAssetTypeOpen(!isAssetTypeOpen)} 
                  className="dark-input-field action-btn filter-select" 
                  style={{ cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#0f172a' }}
                >
                  <span style={{ textTransform: 'capitalize' }}>{newAssetType}</span>
                  <span style={{ fontSize: '10px', color: '#64748b', transform: isAssetTypeOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>▼</span>
                </div>
                {isAssetTypeOpen && (
                  <div className="custom-dropdown-menu" style={{ position: 'absolute', top: '100%', left: 0, width: '100%', marginTop: '4px', backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', boxShadow: '0 10px 25px rgba(0,0,0,0.5)', zIndex: 100, overflow: 'hidden', padding: '4px 0' }}>
                    {['komputer', 'telefon', 'monitor', 'inne'].map(type => (
                      <div 
                        key={type} 
                        onClick={() => { setNewAssetType(type); setIsAssetTypeOpen(false); }} 
                        style={{ padding: '10px 14px', color: newAssetType === type ? '#38bdf8' : '#e2e8f0', backgroundColor: newAssetType === type ? 'rgba(56,189,248,0.08)' : 'transparent', cursor: 'pointer', fontSize: '13px', textTransform: 'capitalize', transition: 'all 0.15s' }}
                      >
                        {type === 'komputer' ? 'Komputer/Laptop' : type === 'telefon' ? 'Telefon/Smartfon' : type === 'monitor' ? 'Monitor' : 'Inne akcesorium'}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '6px', color: '#94a3b8', fontSize: '12px' }}>Status początkowy:</label>
              <div style={{ position: 'relative' }}>
                <div 
                  onClick={() => setIsAssetStatusOpen(!isAssetStatusOpen)} 
                  className="dark-input-field action-btn filter-select" 
                  style={{ cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#0f172a' }}
                >
                  <span>{newAssetStatus === 'dostępny' ? 'Dostępny (W magazynie)' : 'W serwisie'}</span>
                  <span style={{ fontSize: '10px', color: '#64748b', transform: isAssetStatusOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>▼</span>
                </div>
                {isAssetStatusOpen && (
                  <div className="custom-dropdown-menu" style={{ position: 'absolute', top: '100%', left: 0, width: '100%', marginTop: '4px', backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', boxShadow: '0 10px 25px rgba(0,0,0,0.5)', zIndex: 100, overflow: 'hidden', padding: '4px 0' }}>
                    {['dostępny', 'w serwisie'].map(status => (
                      <div 
                        key={status} 
                        onClick={() => { setNewAssetStatus(status); setIsAssetStatusOpen(false); }} 
                        style={{ padding: '10px 14px', color: newAssetStatus === status ? '#38bdf8' : '#e2e8f0', backgroundColor: newAssetStatus === status ? 'rgba(56,189,248,0.08)' : 'transparent', cursor: 'pointer', fontSize: '13px', transition: 'all 0.15s' }}
                      >
                        {status === 'dostępny' ? 'Dostępny (W magazynie)' : 'W serwisie'}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="full-width-col" style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
              <button type="submit" className="action-btn btn-primary" style={{ backgroundColor: '#38bdf8', color: '#0f172a', border: 'none', padding: '11px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', flex: 1, fontSize: '13px' }}>
                {isEditingAsset ? 'Zapisz zmiany' : 'Zapisz sprzęt'}
              </button>
              <button type="button" onClick={resetAllForms} className="action-btn" style={{ backgroundColor: '#334155', color: '#94a3b8', border: 'none', padding: '11px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', flex: 1, fontSize: '13px' }}>
                Anuluj
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="table-responsive" style={{ boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.3)', borderRadius: '16px', border: '1px solid #334155' }}>
        <table className="custom-table" style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: '#1e293b', color: '#f1f5f9', textAlign: 'left' }}>
          <thead>
            <tr style={{ backgroundColor: '#0f172a', borderBottom: '2px solid #334155', color: '#94a3b8', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              <th style={{ padding: '18px 20px' }}>Nazwa sprzętu</th>
              <th style={{ padding: '18px 20px' }}>Typ</th>
              <th style={{ padding: '18px 20px' }}>Status</th>
              <th style={{ padding: '18px 20px' }}>Przypisany do</th>
              <th style={{ padding: '18px 20px', textAlign: 'center' }}>Akcje</th>
            </tr>
          </thead>
          <tbody>
            {safeAssets.length > 0 ? (
              safeAssets.map(asset => (
                <tr key={asset.id} style={{ borderBottom: '1px solid #334155' }}>
                  <td style={{ padding: '18px 20px', fontWeight: '600' }}>{asset.name}</td>
                  <td style={{ padding: '18px 20px' }}><span style={{ textTransform: 'capitalize', backgroundColor: '#334155', padding: '4px 10px', borderRadius: '6px', fontSize: '13px', color: '#94a3b8', fontWeight: '500' }}>{asset.type}</span></td>
                  <td style={{ padding: '18px 20px' }}>
                    {asset.status && asset.status.toLowerCase().includes('serwis') ? (
                      <span style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#f87171', padding: '5px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' }}>⎋ W serwisie</span>
                    ) : (
                      <span style={{ backgroundColor: 'rgba(34, 197, 94, 0.1)', color: '#4ade80', padding: '5px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' }}>✔ Dostępny</span>
                    )}
                  </td>
                  <td style={{ padding: '18px 20px' }}>
                    {asset.employee ? (
                      <span style={{ fontWeight: '500', color: '#e2e8f0' }}>⚙ {asset.employee.firstName} {asset.employee.lastName}</span>
                    ) : (
                      <span style={{ color: '#64748b', fontStyle: 'italic', fontSize: '13px' }}>W magazynie</span>
                    )}
                  </td>
                  <td style={{ padding: '18px 20px', textAlign: 'center' }}>
                    <div className="actions-cell" style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                      <button 
                        onClick={() => setSelectedAssetForQr(asset)} 
                        className="action-btn" 
                        style={{ display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8', border: '1px solid rgba(56, 189, 248, 0.4)', padding: '6px 14px', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', fontSize: '12px' }}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="3" y="3" width="7" height="7" rx="1"></rect>
                          <rect x="14" y="3" width="7" height="7" rx="1"></rect>
                          <rect x="14" y="14" width="7" height="7" rx="1"></rect>
                          <rect x="3" y="14" width="7" height="7" rx="1"></rect>
                        </svg>
                        QR
                      </button>
                      <button onClick={() => handleAssetEditClick(asset)} className="action-btn" style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)', color: '#fbbf24', border: '1px solid rgba(245, 158, 11, 0.3)', padding: '6px 14px', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', fontSize: '13px' }}>Edytuj</button>
                      <button onClick={() => triggerDeleteConfirm('asset', asset.id, asset.name)} className="action-btn" style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#f87171', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '6px 14px', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', fontSize: '13px' }}>Usuń</button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" style={{ padding: '30px', textAlign: 'center', color: '#64748b', fontStyle: 'italic' }}>
                  Brak sprzętu w magazynie.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {selectedAssetForQr && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.85)', backdropFilter: 'blur(5px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 }}>
          <div style={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '16px', padding: '30px', maxWidth: '380px', width: '100%', textAlign: 'center', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.5)' }}>
            <h3 style={{ margin: '0 0 6px 0', color: '#f8fafc', fontSize: '18px', fontWeight: '700', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
              <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 7V5a2 2 0 0 1 2-2h2"></path>
                <path d="M17 3h2a2 2 0 0 1 2 2v2"></path>
                <path d="M21 17v2a2 2 0 0 1-2 2h-2"></path>
                <path d="M7 21H5a2 2 0 0 1-2-2v-2"></path>
                <rect x="7" y="7" width="10" height="10" rx="1"></rect>
              </svg>
              Kod QR: <span style={{ color: '#38bdf8' }}>{selectedAssetForQr.name}</span>
            </h3>
            <p style={{ margin: '0 0 20px 0', color: '#94a3b8', fontSize: '12px' }}>
              Zeskanuj kod naklejony na urządzeniu, aby je zweryfikować
            </p>
            <div style={{ backgroundColor: '#ffffff', padding: '18px', borderRadius: '12px', display: 'inline-block', boxShadow: '0 4px 15px rgba(0,0,0,0.3)', marginBottom: '15px' }}>
              <QRCodeCanvas 
                id="qr-code-canvas"
                value={`ASSET_${selectedAssetForQr.id}`} 
                size={200} 
                level="H" 
              />
            </div>
            <div style={{ fontSize: '12px', color: '#38bdf8', fontFamily: 'monospace', fontWeight: '700', marginBottom: '20px', backgroundColor: '#0f172a', padding: '8px', borderRadius: '6px', border: '1px solid #334155' }}>
              ID Urządzenia: #{selectedAssetForQr.id}
            </div>
            <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
              <button 
                onClick={downloadQrCode}
                className="action-btn"
                style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '9px 14px', background: 'linear-gradient(135deg, #38bdf8 0%, #0284c7 100%)', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '700', cursor: 'pointer', fontSize: '12px' }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                  <polyline points="7 10 12 15 17 10"></polyline>
                  <line x1="12" y1="15" x2="12" y2="3"></line>
                </svg>
                Pobierz PNG
              </button>
              <button 
                onClick={printQrCode}
                className="action-btn"
                style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '9px 14px', background: '#334155', color: '#f8fafc', border: '1px solid #475569', borderRadius: '8px', fontWeight: '600', cursor: 'pointer', fontSize: '12px' }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="6 9 6 2 18 2 18 9"></polyline>
                  <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>
                  <rect x="6" y="14" width="12" height="8"></rect>
                </svg>
                Drukuj
              </button>
              <button 
                onClick={() => setSelectedAssetForQr(null)}
                className="action-btn"
                style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '9px 14px', background: 'transparent', border: '1px solid #334155', color: '#94a3b8', borderRadius: '8px', cursor: 'pointer', fontSize: '12px' }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
                Zamknij
              </button>
            </div>

          </div>
        </div>
      )}
    </>
  );
}