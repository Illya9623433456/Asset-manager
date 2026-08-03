import EmployeeDashboard from '../employees/EmployeeDashboard';
import AssetDashboard from '../assets/AssetDashboard';
import LicenseDashboard from '../licenses/LicenseDashboard';
import SkillDashboard from '../skills/SkillDashboard';
import AssetHistoryDashboard from '../history/AssetHistoryDashboard';
import ReportsView from './ReportsView';
import HelpdeskDashboard from '../tickets/HelpdeskDashboard';
import StatisticReport from '../statistics/StatisticReport';

export default function AdminDashboard({
  activeTab, setActiveTab,
  ticketStats,
  employees = [], allAssets = [], allLicenses = [], skills = [], assetHistory = [],
  filteredEmployees, searchTerm, setSearchTerm,
  statusFilter, setStatusFilter, skillFilter, setSkillFilter,
  onlyAlerts, setOnlyAlerts, showForm, setShowForm,
  resetAllForms, handleEditClick, triggerDeleteConfirm,
  isExpiringSoonOrExpired, statusLabels, handleEmployeeSubmit,
  formFirstName, setFormFirstName, formLastName, setFormLastName,
  formEmail, setFormEmail, formPassword, setFormPassword,
  formRole, setFormRole, formSkills, setFormSkills,
  formAssets, setFormAssets, formLicenses, setFormLicenses,
  isEditing, isFormRoleOpen, setIsFormRoleOpen,
  showAssetForm, setShowAssetForm, isEditingAsset, newAssetName, setNewAssetName,
  newAssetType, setNewAssetType, newAssetStatus, setNewAssetStatus,
  isAssetTypeOpen, setIsAssetTypeOpen, isAssetStatusOpen, setIsAssetStatusOpen,
  handleAssetSubmit, handleAssetEditClick,
  showLicenseForm, setShowLicenseForm, isEditingLicense, newLicSoftwareName, setNewLicSoftwareName,
  newLicKey, setNewLicKey, newLicExpiryDate, setNewLicExpiryDate,
  handleLicenseSubmit, handleLicenseEditClick,
  showSkillForm, setShowSkillForm, isEditingSkill, newSkillName, setNewSkillName,
  handleSkillSubmit, handleSkillEditClick
}) {
  return (
    <>
      <nav className="nav-tabs" style={{ 
        backgroundColor: '#1e293b', 
        borderBottom: '1px solid #334155', 
        display: 'flex', 
        gap: '5px', 
        padding: '0 30px', 
        overflowX: 'auto', 
        width: '100vw',
        marginLeft: 'calc(50% - 50vw)',
        marginRight: 'calc(50% - 50vw)',
        marginTop: '-30px',
        marginBottom: '30px',
        boxSizing: 'border-box'
      }}>
        <button onClick={() => setActiveTab('employees')} style={{ padding: '18px 25px', border: 'none', borderBottom: activeTab === 'employees' ? '3px solid #38bdf8' : '3px solid transparent', backgroundColor: 'transparent', cursor: 'pointer', fontSize: '14px', fontWeight: '600', color: activeTab === 'employees' ? '#38bdf8' : '#94a3b8', transition: 'all 0.2s', whiteSpace: 'nowrap' }}>⌗ Pracownicy</button>
        <button onClick={() => setActiveTab('assets')} style={{ padding: '18px 25px', border: 'none', borderBottom: activeTab === 'assets' ? '3px solid #38bdf8' : '3px solid transparent', backgroundColor: 'transparent', cursor: 'pointer', fontSize: '14px', fontWeight: '600', color: activeTab === 'assets' ? '#38bdf8' : '#94a3b8', transition: 'all 0.2s', whiteSpace: 'nowrap' }}>⚿ Magazyn Sprzętu</button>
        <button onClick={() => setActiveTab('licenses')} style={{ padding: '18px 25px', border: 'none', borderBottom: activeTab === 'licenses' ? '3px solid #38bdf8' : '3px solid transparent', backgroundColor: 'transparent', cursor: 'pointer', fontSize: '14px', fontWeight: '600', color: activeTab === 'licenses' ? '#38bdf8' : '#94a3b8', transition: 'all 0.2s', whiteSpace: 'nowrap' }}>⌬ Baza Licencji</button>
        <button onClick={() => setActiveTab('skills')} style={{ padding: '18px 25px', border: 'none', borderBottom: activeTab === 'skills' ? '3px solid #38bdf8' : '3px solid transparent', backgroundColor: 'transparent', cursor: 'pointer', fontSize: '14px', fontWeight: '600', color: activeTab === 'skills' ? '#38bdf8' : '#94a3b8', transition: 'all 0.2s', whiteSpace: 'nowrap' }}>⚙ Kompetencje</button>
        <button onClick={() => setActiveTab('history')} style={{ padding: '18px 25px', border: 'none', borderBottom: activeTab === 'history' ? '3px solid #38bdf8' : '3px solid transparent', backgroundColor: 'transparent', cursor: 'pointer', fontSize: '14px', fontWeight: '600', color: activeTab === 'history' ? '#38bdf8' : '#94a3b8', transition: 'all 0.2s', whiteSpace: 'nowrap' }}>⏱ Historia Sprzętu</button>
        <button onClick={() => setActiveTab('statistics')} style={{ padding: '18px 25px', border: 'none', borderBottom: activeTab === 'statistics' ? '3px solid #38bdf8' : '3px solid transparent', backgroundColor: 'transparent', cursor: 'pointer', fontSize: '14px', fontWeight: '600', color: activeTab === 'statistics' ? '#38bdf8' : '#94a3b8', transition: 'all 0.2s', whiteSpace: 'nowrap' }}>◴ Statystyki</button>
        <button onClick={() => setActiveTab('reports')} style={{ padding: '18px 25px', border: 'none', borderBottom: activeTab === 'reports' ? '3px solid #38bdf8' : '3px solid transparent', backgroundColor: 'transparent', cursor: 'pointer', fontSize: '14px', fontWeight: '600', color: activeTab === 'reports' ? '#38bdf8' : '#94a3b8', transition: 'all 0.2s', whiteSpace: 'nowrap' }}>𝌆 Raporty CSV & E-mail</button>
        <button onClick={() => setActiveTab('helpdesk')} style={{ padding: '18px 25px', border: 'none', borderBottom: activeTab === 'helpdesk' ? '3px solid #38bdf8' : '3px solid transparent', backgroundColor: 'transparent', cursor: 'pointer', fontSize: '14px', fontWeight: '600', color: activeTab === 'helpdesk' ? '#38bdf8' : '#94a3b8', transition: 'all 0.2s', whiteSpace: 'nowrap' }}>✉ Helpdesk</button>
      </nav>

      <div key={activeTab}>
        {activeTab === 'employees' && (
          <EmployeeDashboard 
            employees={employees} allAssets={allAssets} allLicenses={allLicenses}
            filteredEmployees={filteredEmployees} availableSkills={skills}
            searchTerm={searchTerm} setSearchTerm={setSearchTerm}
            statusFilter={statusFilter} setStatusFilter={setStatusFilter}
            skillFilter={skillFilter} setSkillFilter={setSkillFilter}
            onlyAlerts={onlyAlerts} setOnlyAlerts={setOnlyAlerts}
            showForm={showForm} setShowForm={setShowForm}
            resetAllForms={resetAllForms} handleEditClick={handleEditClick}
            triggerDeleteConfirm={triggerDeleteConfirm}
            isExpiringSoonOrExpired={isExpiringSoonOrExpired}
            statusLabels={statusLabels} handleEmployeeSubmit={handleEmployeeSubmit}
            formFirstName={formFirstName} setFormFirstName={setFormFirstName}
            formLastName={formLastName} setFormLastName={setFormLastName}
            formEmail={formEmail} setFormEmail={setFormEmail}
            formPassword={formPassword} setFormPassword={setFormPassword}
            formRole={formRole} setFormRole={setFormRole}
            formSkills={formSkills} setFormSkills={setFormSkills}
            formAssets={formAssets} setFormAssets={setFormAssets}
            formLicenses={formLicenses} setFormLicenses={setFormLicenses}
            isEditing={isEditing} isFormRoleOpen={isFormRoleOpen}
            setIsFormRoleOpen={setIsFormRoleOpen}
          />
        )}
        {activeTab === 'assets' && (
          <AssetDashboard
            allAssets={allAssets} showAssetForm={showAssetForm} setShowAssetForm={setShowAssetForm}
            isEditingAsset={isEditingAsset} newAssetName={newAssetName} setNewAssetName={setNewAssetName}
            newAssetType={newAssetType} setNewAssetType={setNewAssetType} newAssetStatus={newAssetStatus} setNewAssetStatus={setNewAssetStatus}
            isAssetTypeOpen={isAssetTypeOpen} setIsAssetTypeOpen={setIsAssetTypeOpen} isAssetStatusOpen={isAssetStatusOpen} setIsAssetStatusOpen={setIsAssetStatusOpen}
            handleAssetSubmit={handleAssetSubmit} handleAssetEditClick={handleAssetEditClick} triggerDeleteConfirm={triggerDeleteConfirm} resetAllForms={resetAllForms}
          />
        )}
        {activeTab === 'licenses' && (
          <LicenseDashboard
            allLicenses={allLicenses} showLicenseForm={showLicenseForm} setShowLicenseForm={setShowLicenseForm}
            isEditingLicense={isEditingLicense} newLicSoftwareName={newLicSoftwareName} setNewLicSoftwareName={setNewLicSoftwareName}
            newLicKey={newLicKey} setNewLicKey={setNewLicKey} newLicExpiryDate={newLicExpiryDate} setNewLicExpiryDate={setNewLicExpiryDate}
            handleLicenseSubmit={handleLicenseSubmit} handleLicenseEditClick={handleLicenseEditClick} triggerDeleteConfirm={triggerDeleteConfirm}
            isExpiringSoonOrExpired={isExpiringSoonOrExpired} resetAllForms={resetAllForms}
          />
        )}
        {activeTab === 'skills' && (
          <SkillDashboard
            skills={skills} 
            newSkillName={newSkillName} 
            setNewSkillName={setNewSkillName}
            showSkillForm={showSkillForm}
            setShowSkillForm={setShowSkillForm}
            isEditingSkill={isEditingSkill}
            handleSkillSubmit={handleSkillSubmit} 
            handleSkillEditClick={handleSkillEditClick}
            triggerDeleteConfirm={triggerDeleteConfirm}
            resetAllForms={resetAllForms}
          />
        )}
        {activeTab === 'history' && (
          <AssetHistoryDashboard assetHistory={assetHistory} />
        )}        
        {activeTab === 'reports' && (
          <ReportsView />
        )}
        {activeTab === 'helpdesk' && (
          <HelpdeskDashboard />
        )}
        {activeTab === 'statistics' && (
          <StatisticReport ticketStats={ticketStats} />
        )}
      </div>
    </>
  );
}