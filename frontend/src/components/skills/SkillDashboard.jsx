export default function SkillDashboard({
  skills = [],
  newSkillName,
  setNewSkillName,
  handleSkillSubmit,
  handleSkillEditClick,
  triggerDeleteConfirm,
  showSkillForm,
  setShowSkillForm,
  isEditingSkill,
  resetAllForms
}) {
  const safeSkills = skills || [];

  return (
    <>
      {!showSkillForm && (
        <div style={{ marginBottom: '20px', textAlign: 'left' }}>
          <button 
            onClick={() => setShowSkillForm(true)} 
            className="action-btn btn-primary responsive-add-btn" 
            style={{ backgroundColor: 'rgba(56, 189, 248, 0.1)', color: '#38bdf8', border: '1px solid rgba(56, 189, 248, 0.4)', padding: '10px 24px', borderRadius: '8px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}
          >
            ⚙ Dodaj nową kompetencję
          </button>
        </div>
      )}

      {showSkillForm && (
        <div className="animated-form">
          <h3 style={{ color: '#f8fafc', marginTop: 0, marginBottom: '18px', fontSize: '16px' }}>
            {isEditingSkill ? '⚙ Edytuj kompetencję' : '⚙ Nowa kompetencja'}
          </h3>         
          <form onSubmit={handleSkillSubmit} className="responsive-grid">
            <div className="full-width-col">
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '6px', color: '#94a3b8', fontSize: '12px' }}>Nazwa kompetencji:</label>
              <input 
                type="text" 
                required 
                placeholder="np. Docker / Kubernetes" 
                value={newSkillName} 
                onChange={(e) => setNewSkillName(e.target.value)} 
                className="dark-input-field search-input" 
              />
            </div>
            <div className="full-width-col" style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
              <button type="submit" className="action-btn btn-primary" style={{ backgroundColor: '#38bdf8', color: '#0f172a', border: 'none', padding: '11px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', flex: 1, fontSize: '13px' }}>
                {isEditingSkill ? 'Zapisz zmiany' : 'Dodaj kompetencję'}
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
              <th style={{ padding: '18px 20px' }}>Nazwa kompetencji</th>
              <th style={{ padding: '18px 20px', textAlign: 'center' }}>Akcje</th>
            </tr>
          </thead>
          <tbody>
            {safeSkills.length > 0 ? (
              safeSkills.map(skill => (
                <tr key={skill.id} style={{ borderBottom: '1px solid #334155' }}>
                  <td style={{ padding: '18px 20px', fontWeight: '600' }}>{skill.name}</td>
                  <td style={{ padding: '18px 20px', textAlign: 'center' }}>
                    <div className="actions-cell" style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                      <button 
                        onClick={() => handleSkillEditClick(skill)} 
                        className="action-btn" 
                        style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)', color: '#fbbf24', border: '1px solid rgba(245, 158, 11, 0.3)', padding: '6px 14px', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', fontSize: '13px' }}
                      >
                        Edytuj
                      </button>
                      <button 
                        onClick={() => triggerDeleteConfirm('skill', skill.id, skill.name)} 
                        className="action-btn" 
                        style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#f87171', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '6px 14px', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', fontSize: '13px' }}
                      >
                        Usuń
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="2" style={{ padding: '30px', textAlign: 'center', color: '#64748b', fontStyle: 'italic' }}>
                  Brak kompetencji w bazie.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}