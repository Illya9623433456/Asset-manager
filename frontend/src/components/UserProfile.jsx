import { useMemo } from 'react';

export default function UserProfile({ user, isExpiringSoonOrExpired, assetHistory = [] }) {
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

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '10px 20px 30px 20px', fontFamily: 'Segoe UI, Roboto, sans-serif', color: '#f3f4f6' }}>
      <div className="profile-card" style={{ background: 'linear-gradient(135deg, #1e293b, #0f172a)', borderRadius: '16px', padding: '30px', marginBottom: '30px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.3)', border: '1px solid #334155', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '28px', fontWeight: '700', color: '#f8fafc' }}>Witaj, {user.firstName}!</h2>
          <p style={{ margin: '8px 0 0 0', color: '#94a3b8', fontSize: '14px' }}>Oto podsumowanie Twojego profilu, przypisanego sprzętu oraz aktywnych licencji.</p>
        </div>
        <div style={{ background: '#334155', padding: '8px 16px', borderRadius: '20px', fontSize: '13px', fontWeight: '600', color: '#38bdf8' }}>● Aktywny Pracownik</div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '25px', alignItems: 'start', marginBottom: '30px' }}>
        <div className="profile-card profile-card-1" style={{ background: '#1e293b', borderRadius: '16px', padding: '24px', border: '1px solid #334155', minHeight: '300px' }}>
          <h3 style={{ margin: '0 0 20px 0', fontSize: '16px', fontWeight: '600', color: '#38bdf8', borderBottom: '2px solid #334155', paddingBottom: '10px' }}>⚿ Przypisany Sprzęt</h3>
          {user.assets && user.assets.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              {user.assets.map(asset => (
                <div key={asset.id} style={{ background: '#0f172a', padding: '16px', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: '600', fontSize: '15px' }}>{asset.name}</div>
                  </div>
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
          <div style={{ textAlign: 'center', padding: '20px 0', color: '#64748b', fontSize: '13px', fontStyle: 'italic' }}>
            Brak zapisanej historii urządzeń.
          </div>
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
                      <span style={{ color: '#38bdf8', marginRight: '6px' }}>⚿</span>
                      {item.name}
                    </td>
                    <td style={{ padding: '12px 16px', color: '#94a3b8' }}>
                      {item.status}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      {item.isCurrentlyAssigned ? (
                        <span style={{ backgroundColor: 'rgba(34, 197, 94, 0.1)', color: '#4ade80', border: '1px solid rgba(34, 197, 94, 0.3)', padding: '4px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '600' }}>
                          ● Aktualnie używany
                        </span>
                      ) : (
                        <span style={{ backgroundColor: 'rgba(100, 116, 139, 0.15)', color: '#94a3b8', border: '1px solid rgba(100, 116, 139, 0.3)', padding: '4px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '600' }}>
                          ⎋ Wycofany / Zwrócony
                        </span>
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
  ); 
}