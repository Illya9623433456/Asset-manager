import { useState } from 'react';

export default function EmployeeDashboard({ 
  employees, allAssets, allLicenses, filteredEmployees, availableSkills = [],
  searchTerm, setSearchTerm, statusFilter, setStatusFilter, skillFilter, setSkillFilter,
  onlyAlerts, setOnlyAlerts, showForm, setShowForm, resetAllForms, handleEditClick, triggerDeleteConfirm,
  isExpiringSoonOrExpired, statusLabels, handleEmployeeSubmit,
  formFirstName, setFormFirstName, formLastName, setFormLastName, formEmail, setFormEmail,
  formPassword, setFormPassword, formRole, setFormRole, formSkills, setFormSkills,
  formAssets, setFormAssets, formLicenses, setFormLicenses, isEditing, isFormRoleOpen, setIsFormRoleOpen
}) {
  const [isOpenStatusDropdown, setIsOpenStatusDropdown] = useState(false);
  const [isOpenSkillDropdown, setIsOpenSkillDropdown] = useState(false);
  const [skillSearch, setSkillSearch] = useState('');
  const [assetSearch, setAssetSearch] = useState('');
  const [licenseSearch, setLicenseSearch] = useState('');

  const safeAvailableSkills = availableSkills || [];

  return (
    <>
      {!showForm && (
        <div style={{ marginBottom: '20px', textAlign: 'left' }}>
          <button 
            onClick={() => setShowForm(true)} 
            className="action-btn btn-primary responsive-add-btn" 
            style={{ backgroundColor: 'rgba(56, 189, 248, 0.1)', color: '#38bdf8', border: '1px solid rgba(56, 189, 248, 0.4)', padding: '10px 24px', borderRadius: '8px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}
          >
            ⌗ Dodaj pracownika
          </button>
        </div>
      )}
      {showForm && (
        <div className="animated-form">
          <h3 style={{ color: '#f8fafc', marginTop: 0, marginBottom: '18px', fontSize: '16px' }}>
            {isEditing ? '⌗ Edytuj dane pracownika' : '⌗ Dodaj nowego pracownika'}
          </h3>
          
          <form onSubmit={handleEmployeeSubmit} className="responsive-grid">
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '6px', color: '#94a3b8', fontSize: '12px' }}>Imię:</label>
              <input type="text" required value={formFirstName} onChange={(e) => setFormFirstName(e.target.value)} className="dark-input-field" />
            </div>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '6px', color: '#94a3b8', fontSize: '12px' }}>Nazwisko:</label>
              <input type="text" required value={formLastName} onChange={(e) => setFormLastName(e.target.value)} className="dark-input-field" />
            </div>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '6px', color: '#94a3b8', fontSize: '12px' }}>E-mail:</label>
              <input type="email" required value={formEmail} onChange={(e) => setFormEmail(e.target.value)} className="dark-input-field" />
            </div>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '6px', color: '#94a3b8', fontSize: '12px' }}>Hasło {isEditing && '(opcjonalnie)'}:</label>
              <input type="password" required={!isEditing} value={formPassword} onChange={(e) => setFormPassword(e.target.value)} className="dark-input-field" />
            </div>
            <div className="full-width-col">
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '6px', color: '#94a3b8', fontSize: '12px' }}>Rola konta:</label>
              <div style={{ position: 'relative' }}>
                <div onClick={() => setIsFormRoleOpen(!isFormRoleOpen)} className="dark-input-field action-btn" style={{ cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#0f172a' }}>
                  <span>{formRole === 'ROLE_ADMIN' ? 'Administrator (Admin)' : 'Pracownik (User)'}</span>
                  <span style={{ fontSize: '10px', color: '#64748b', transform: isFormRoleOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>▼</span>
                </div>
                {isFormRoleOpen && (
                  <div className="custom-dropdown-menu" style={{ position: 'absolute', top: '100%', left: 0, width: '100%', marginTop: '4px', backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', zIndex: 100, overflow: 'hidden', padding: '4px 0' }}>
                    <div onClick={() => { setFormRole('ROLE_USER'); setIsFormRoleOpen(false); }} style={{ padding: '8px 12px', color: formRole === 'ROLE_USER' ? '#38bdf8' : '#e2e8f0', cursor: 'pointer', fontSize: '12px' }}>Pracownik (User)</div>
                    <div onClick={() => { setFormRole('ROLE_ADMIN'); setIsFormRoleOpen(false); }} style={{ padding: '8px 12px', color: formRole === 'ROLE_ADMIN' ? '#38bdf8' : '#e2e8f0', cursor: 'pointer', fontSize: '12px' }}>Administrator (Admin)</div>
                  </div>
                )}
              </div>
            </div>
            
            <div className="assign-box full-width-col" style={{ backgroundColor: '#0f172a', padding: '14px', borderRadius: '10px', border: '1px solid #334155' }}>
              <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '10px', color: '#34d399', fontSize: '12px' }}>⌬ Przypisz kompetencje:</label>
              <input 
                type="text" 
                placeholder="Szukaj kompetencji..." 
                value={skillSearch} 
                onChange={(e) => setSkillSearch(e.target.value)} 
                className="dark-input-field" 
                style={{ marginBottom: '12px', padding: '8px 12px' }} 
              />
              <div className="skills-grid">
                {safeAvailableSkills
                  .filter(skill => skill.name.toLowerCase().includes(skillSearch.toLowerCase()))
                  .map(skill => {
                    const isChecked = formSkills.includes(skill.id)
                    return (
                      <label key={skill.id} className="action-btn" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 10px', borderRadius: '6px', border: '1px solid', borderColor: isChecked ? '#047857' : '#334155', backgroundColor: isChecked ? 'rgba(16, 185, 129, 0.05)' : '#1e293b', color: isChecked ? '#34d399' : '#94a3b8', cursor: 'pointer', fontSize: '12px' }}>
                        <input type="checkbox" checked={isChecked} onChange={() => formSkills.includes(skill.id) ? setFormSkills(formSkills.filter(id => id !== skill.id)) : setFormSkills([...formSkills, skill.id])} style={{ accentColor: '#10b981' }} />
                        <span>{skill.name}</span>
                      </label>
                    )
                })}
              </div>
            </div>
            <div className="assign-box full-width-col" style={{ backgroundColor: '#0f172a', padding: '14px', borderRadius: '10px', border: '1px solid #334155' }}>
              <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '8px', color: '#38bdf8', fontSize: '12px' }}>⚿ Przypisz sprzęt:</label>
              <input 
                type="text" 
                placeholder="Szukaj sprzętu..." 
                value={assetSearch} 
                onChange={(e) => setAssetSearch(e.target.value)} 
                className="dark-input-field" 
                style={{ marginBottom: '12px', padding: '8px 12px' }} 
              />
              <div className="assign-box-list" style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '140px', overflowY: 'auto' }}>
                {(allAssets || [])
                  .filter(a => !a.employee || (isEditing && formAssets.includes(a.id)))
                  .filter(a => a.name.toLowerCase().includes(assetSearch.toLowerCase()))
                  .map(asset => {
                    const isChecked = formAssets.includes(asset.id)
                    return (
                      <label key={asset.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#e2e8f0', cursor: 'pointer' }}>
                        <input type="checkbox" checked={isChecked} onChange={() => formAssets.includes(asset.id) ? setFormAssets(formAssets.filter(id => id !== asset.id)) : setFormAssets([...formAssets, asset.id])} style={{ accentColor: '#38bdf8' }} />
                        <span><strong>{asset.name}</strong> <span style={{ fontSize: '10px', color: '#64748b' }}>({asset.status})</span></span>
                      </label>
                    )
                })}
              </div>
            </div>
            <div className="assign-box full-width-col" style={{ backgroundColor: '#0f172a', padding: '14px', borderRadius: '10px', border: '1px solid #334155' }}>
              <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '8px', color: '#fbbf24', fontSize: '12px' }}>⌘ Przypisz licencje:</label>
              <input 
                type="text" 
                placeholder="Szukaj licencji..." 
                value={licenseSearch} 
                onChange={(e) => setLicenseSearch(e.target.value)} 
                className="dark-input-field" 
                style={{ marginBottom: '12px', padding: '8px 12px' }} 
              />
              <div className="assign-box-list" style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '140px', overflowY: 'auto' }}>
                {(allLicenses || [])
                  .filter(l => !l.employee || (isEditing && formLicenses.includes(l.id)))
                  .filter(l => l.softwareName.toLowerCase().includes(licenseSearch.toLowerCase()))
                  .map(license => {
                    const isChecked = formLicenses.includes(license.id)
                    return (
                      <label key={license.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#e2e8f0', cursor: 'pointer' }}>
                        <input type="checkbox" checked={isChecked} onChange={() => formLicenses.includes(license.id) ? setFormLicenses(formLicenses.filter(id => id !== license.id)) : setFormLicenses([...formLicenses, license.id])} style={{ accentColor: '#fbbf24' }} />
                        <span><strong>{license.softwareName}</strong> <span style={{ fontSize: '10px', color: '#64748b' }}>(Wygasa: {license.expiryDate})</span></span>
                      </label>
                    )
                })}
              </div>
            </div>
            <div className="full-width-col" style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
              <button type="submit" className="action-btn btn-primary" style={{ backgroundColor: '#38bdf8', color: '#0f172a', border: 'none', padding: '11px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', flex: 1, fontSize: '13px' }}>Zapisz dane</button>
              <button type="button" onClick={resetAllForms} className="action-btn" style={{ backgroundColor: '#334155', color: '#94a3b8', border: 'none', padding: '11px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', flex: 1, fontSize: '13px' }}>Anuluj</button>
            </div>
          </form>
        </div>
      )}
      <div className="filters-container">
        <div>
          <label style={{ fontWeight: '600', display: 'block', marginBottom: '6px', color: '#94a3b8', fontSize: '12px' }}>Wyszukiwanie:</label>
          <input type="text" placeholder="Szukaj pracownika..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="dark-input-field" />
        </div>
        <div style={{ position: 'relative' }}>
          <label style={{ fontWeight: '600', display: 'block', marginBottom: '6px', color: '#94a3b8', fontSize: '12px' }}>Status sprzętu:</label>
          <div onClick={() => { setIsOpenStatusDropdown(!isOpenStatusDropdown); setIsOpenSkillDropdown(false); }} className="action-btn dark-input-field" style={{ cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>{statusLabels[statusFilter]}</span>
            <span style={{ fontSize: '9px', color: '#64748b', transform: isOpenStatusDropdown ? 'rotate(180deg)' : 'none' }}>▼</span>
          </div>
          {isOpenStatusDropdown && (
            <div className="custom-dropdown-menu" style={{ position: 'absolute', top: '100%', left: 0, width: '100%', backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', zIndex: 100, overflow: 'hidden', padding: '4px 0', marginTop: '2px' }}>
              {Object.keys(statusLabels).map((key) => (
                <div key={key} onClick={() => { setStatusFilter(key); setIsOpenStatusDropdown(false); }} style={{ padding: '8px 12px', color: statusFilter === key ? '#38bdf8' : '#e2e8f0', cursor: 'pointer', fontSize: '12px' }}>
                  {statusLabels[key]}
                </div>
              ))}
            </div>
          )}
        </div>
        <div style={{ position: 'relative' }}>
          <label style={{ fontWeight: '600', display: 'block', marginBottom: '6px', color: '#94a3b8', fontSize: '12px' }}>Kompetencje:</label>
          <div onClick={() => { setIsOpenSkillDropdown(!isOpenSkillDropdown); setIsOpenStatusDropdown(false); }} className="action-btn dark-input-field" style={{ cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>{skillFilter === 'all' ? 'Wszystkie kompetencje' : skillFilter}</span>
            <span style={{ fontSize: '9px', color: '#64748b', transform: isOpenSkillDropdown ? 'rotate(180deg)' : 'none' }}>▼</span>
          </div>
          {isOpenSkillDropdown && (
            <div className="custom-dropdown-menu" style={{ position: 'absolute', top: '100%', left: 0, width: '100%', backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', zIndex: 100, overflow: 'hidden', padding: '4px 0', maxHeight: '180px', overflowY: 'auto', marginTop: '2px' }}>
              <div onClick={() => { setSkillFilter('all'); setIsOpenSkillDropdown(false); }} style={{ padding: '8px 12px', color: skillFilter === 'all' ? '#38bdf8' : '#e2e8f0', cursor: 'pointer', fontSize: '12px' }}>Wszystkie kompetencje</div>
              {safeAvailableSkills.map((s) => (
                <div key={s.id} onClick={() => { setSkillFilter(s.name); setIsOpenSkillDropdown(false); }} style={{ padding: '8px 12px', color: skillFilter === s.name ? '#38bdf8' : '#e2e8f0', cursor: 'pointer', fontSize: '12px' }}>{s.name}</div>
              ))}
            </div>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', paddingBottom: '4px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', color: '#f59e0b', fontWeight: '600', fontSize: '12px' }}>
            <input type="checkbox" checked={onlyAlerts} onChange={(e) => setOnlyAlerts(e.target.checked)} style={{ width: '14px', height: '14px', accentColor: '#f59e0b' }} />
            ⎋ Tylko wygasające licencje
          </label>
        </div>
      </div>
      <div className="table-responsive" style={{ boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.3)', borderRadius: '14px', border: '1px solid #334155' }}>
        <table className="custom-table" style={{ backgroundColor: '#1e293b', color: '#f1f5f9', textAlign: 'left' }}>
          <thead>
            <tr style={{ backgroundColor: '#0f172a', borderBottom: '2px solid #334155', color: '#94a3b8', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              <th style={{ padding: '12px 14px' }}>Imię i Nazwisko</th>
              <th style={{ padding: '12px 14px' }}>Email</th>
              <th style={{ padding: '12px 14px' }}>Sprzęt</th>
              <th style={{ padding: '12px 14px' }}>Licencje</th>
              <th style={{ padding: '12px 14px' }}>Kompetencje</th>
              <th style={{ padding: '12px 14px', textAlign: 'center' }}>Opcje</th>
            </tr>
          </thead>
          <tbody>
            {(filteredEmployees || []).map(emp => (
              <tr key={emp.id} style={{ borderBottom: '1px solid #334155' }}>
                <td style={{ padding: '12px 14px', fontWeight: '600' }}>{emp.firstName} {emp.lastName}</td>
                <td style={{ padding: '12px 14px', color: '#94a3b8' }}>{emp.email}</td>
                <td style={{ padding: '12px 14px' }}>
                  {emp.assets && emp.assets.length > 0 ? emp.assets.map(a => (
                    <div key={a.id} style={{ display: 'flex', alignItems: 'center', gap: '6px', margin: '2px 0', fontSize: '12px', color: '#e2e8f0' }}>
                      <span style={{ color: '#38bdf8' }}>⚿</span> {a.name}
                    </div>
                  )) : <span style={{ color: '#64748b', fontStyle: 'italic', fontSize: '11px' }}>Brak</span>}
                </td>
                <td style={{ padding: '12px 14px' }}>
                  {emp.licenses && emp.licenses.length > 0 ? emp.licenses.map(l => {
                    const alert = isExpiringSoonOrExpired(l.expiryDate);
                    return (
                      <div key={l.id} style={{ color: alert ? '#f59e0b' : '#fbbf24', fontWeight: alert ? 'bold' : '500', fontSize: '12px', margin: '2px 0' }}>
                        ⌬ {l.softwareName} {alert && '⎋'}
                      </div>
                    )
                  }) : <span style={{ color: '#64748b', fontStyle: 'italic', fontSize: '11px' }}>Brak</span>}
                </td>
                <td style={{ padding: '12px 14px' }}>
                  <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                    {emp.skills && emp.skills.map(s => (
                      <span key={s.id} style={{ backgroundColor: 'rgba(56, 189, 248, 0.05)', color: '#38bdf8', padding: '3px 7px', borderRadius: '5px', fontSize: '11px', fontWeight: '600', border: '1px solid rgba(56, 189, 248, 0.15)' }}>
                        {s.name}
                      </span>
                    ))}
                  </div>
                </td>
                <td style={{ padding: '12px 14px', textAlign: 'center' }}>
                  <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                    <button onClick={() => handleEditClick(emp)} className="action-btn" style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)', color: '#fbbf24', border: '1px solid rgba(245, 158, 11, 0.3)', padding: '5px 10px', borderRadius: '5px', fontWeight: '600', cursor: 'pointer', fontSize: '11px' }}>Edytuj</button>
                    <button onClick={() => triggerDeleteConfirm('employee', emp.id, `${emp.firstName} ${emp.lastName}`)} className="action-btn" style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#f87171', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '5px 10px', borderRadius: '5px', fontWeight: '600', cursor: 'pointer', fontSize: '11px' }}>Usuń</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}