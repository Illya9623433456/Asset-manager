import { useState, useEffect } from 'react';
import DatePicker from "react-datepicker";

export default function LicenseDashboard({
  allLicenses = [],
  showLicenseForm,
  setShowLicenseForm,
  isEditingLicense,
  newLicSoftwareName,
  setNewLicSoftwareName,
  newLicKey,
  setNewLicKey,
  newLicExpiryDate,
  setNewLicExpiryDate,
  handleLicenseSubmit,
  handleLicenseEditClick,
  triggerDeleteConfirm,
  isExpiringSoonOrExpired,
  resetAllForms
}) {
  const [isForever, setIsForever] = useState(false);
  const safeLicenses = allLicenses || [];

  useEffect(() => {
    if (newLicExpiryDate === '2099-12-31' || newLicExpiryDate === 'bezterminowa') {
      setIsForever(true);
    } else {
      setIsForever(false);
    }
  }, [newLicExpiryDate]);

  const onFormSubmit = (e) => {
    e.preventDefault();
    if (isForever) {
      setNewLicExpiryDate('2099-12-31');
    }
    handleLicenseSubmit(e);
  };

  return (
    <>
      {!showLicenseForm && (
        <div style={{ marginBottom: '20px', textAlign: 'left' }}>
          <button 
            onClick={() => setShowLicenseForm(true)} 
            className="action-btn btn-primary responsive-add-btn" 
            style={{ backgroundColor: 'rgba(56, 189, 248, 0.1)', color: '#38bdf8', border: '1px solid rgba(56, 189, 248, 0.4)', padding: '10px 24px', borderRadius: '8px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}
          >
            ⌬ Dodaj nową licencję
          </button>
        </div>
      )}

      {showLicenseForm && (
        <div className="animated-form">
          <h3 style={{ color: '#f8fafc', marginTop: 0, marginBottom: '18px', fontSize: '16px' }}>
            {isEditingLicense ? '⌬ Edytuj licencję' : '⌬ Zarejestruj oprogramowanie'}
          </h3>
          
          <form onSubmit={onFormSubmit} className="responsive-grid">
            <div className="full-width-col">
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px', color: '#94a3b8', fontSize: '12px' }}>Nazwa oprogramowania:</label>
              <input type="text" required value={newLicSoftwareName} onChange={(e) => setNewLicSoftwareName(e.target.value)} className="dark-input-field search-input" />
            </div>
            
            <div className="full-width-col">
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px', color: '#94a3b8', fontSize: '12px' }}>Klucz licencyjny (License Key):</label>
              <input type="text" required value={newLicKey} onChange={(e) => setNewLicKey(e.target.value)} className="dark-input-field search-input" />
            </div>
            
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px', color: '#94a3b8', fontSize: '12px' }}>Data wygaśnięcia:</label>
              <div style={{ position: 'relative', width: '100%' }}>
                <DatePicker
                  selected={(!isForever && newLicExpiryDate && newLicExpiryDate !== '2099-12-31') ? new Date(newLicExpiryDate) : null}
                  onChange={(date) => {
                    if (date) {
                      const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
                      setNewLicExpiryDate(localDate.toISOString().split('T')[0]);
                    } else {
                      setNewLicExpiryDate('');
                    }
                  }}
                  disabled={isForever}
                  className="dark-input-field search-input"
                  dateFormat="yyyy-MM-dd"
                  placeholderText={isForever ? "Bezterminowa (2099)" : "dd.mm.rrrr"}
                  popperPlacement="top-start"
                />  
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', paddingTop: '22px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#10b981', fontWeight: '600', fontSize: '13px', cursor: 'pointer' }}>
                <input 
                  type="checkbox" 
                  checked={isForever} 
                  onChange={(e) => {
                    setIsForever(e.target.checked);
                    if (e.target.checked) setNewLicExpiryDate('2099-12-31');
                    else setNewLicExpiryDate('');
                  }} 
                  style={{ width: '16px', height: '16px', accentColor: '#10b981' }}
                />
                Licencja bezterminowa
              </label>
            </div>

            <div className="full-width-col" style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
              <button type="submit" className="action-btn btn-primary" style={{ backgroundColor: '#38bdf8', color: '#0f172a', border: 'none', padding: '11px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', flex: 1, fontSize: '13px' }}>
                {isEditingLicense ? 'Zapisz zmiany' : 'Zapisz licencję'}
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
              <th style={{ padding: '18px 20px' }}>Nazwa oprogramowania</th>
              <th style={{ padding: '18px 20px' }}>Klucz licencyjny</th>
              <th style={{ padding: '18px 20px' }}>Wygasa w dniu</th>
              <th style={{ padding: '18px 20px' }}>Użytkownik</th>
              <th style={{ padding: '18px 20px', textAlign: 'center' }}>Akcje</th>
            </tr>
          </thead>
          <tbody>
            {safeLicenses.length > 0 ? (
              safeLicenses.map(license => {
                const isForeverLic = license.expiryDate === '2099-12-31' || license.expiryDate === 'bezterminowa';
                const warning = !isForeverLic && isExpiringSoonOrExpired(license.expiryDate);
                return (
                  <tr key={license.id} style={{ borderBottom: '1px solid #334155', backgroundColor: warning ? 'rgba(245, 158, 11, 0.05)' : 'transparent' }}>
                    <td style={{ padding: '18px 20px', fontWeight: '600' }}>{license.softwareName}</td>
                    <td style={{ padding: '18px 20px' }}><code style={{ backgroundColor: '#0f172a', padding: '5px 10px', borderRadius: '6px', border: '1px solid #334155', color: '#38bdf8', fontSize: '13px' }}>{license.licenseKey}</code></td>
                    <td style={{ padding: '18px 20px', color: isForeverLic ? '#10b981' : (warning ? '#f59e0b' : '#f1f5f9'), fontWeight: (warning || isForeverLic) ? 'bold' : 'normal', fontSize: '13px' }}>
                      {isForeverLic ? '∞ Bezterminowa' : license.expiryDate} {warning && ' ⎋'}
                    </td>
                    <td style={{ padding: '18px 20px' }}>
                      {license.employee ? (
                        <span style={{ fontWeight: '500' }}>⚙ {license.employee.firstName} {license.employee.lastName}</span>
                      ) : (
                        <span style={{ color: '#64748b', fontStyle: 'italic', fontSize: '13px' }}>Nieprzypisana</span>
                      )}
                    </td>
                    <td style={{ padding: '18px 20px', textAlign: 'center' }}>
                      <div className="actions-cell" style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                        <button onClick={() => handleLicenseEditClick(license)} className="action-btn" style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)', color: '#fbbf24', border: '1px solid rgba(245, 158, 11, 0.3)', padding: '6px 14px', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', fontSize: '13px' }}>Edytuj</button>
                        <button onClick={() => triggerDeleteConfirm('license', license.id, license.softwareName)} className="action-btn" style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#f87171', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '6px 14px', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', fontSize: '13px' }}>Usuń</button>
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="5" style={{ padding: '30px', textAlign: 'center', color: '#64748b', fontStyle: 'italic' }}>
                  Brak zarejestrowanych licencji w bazie.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}