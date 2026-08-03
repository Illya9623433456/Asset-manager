import { useState, useEffect, useRef } from 'react'
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import './App.css';
import { Html5QrcodeScanner } from 'html5-qrcode';

import { apiFetch } from './api/apiClient';
import LoginForm from './components/LoginForm';
import DeleteModal from './components/DeleteModal';
import AdminDashboard from './components/admin/AdminDashboard';
import UserProfile from './components/UserProfile';

function App() {
  const [employees, setEmployees] = useState([])
  const [allAssets, setAllAssets] = useState([]) 
  const [allLicenses, setAllLicenses] = useState([])
  const [skills, setSkills] = useState([])
  const [assetHistory, setAssetHistory] = useState([])
  const [ticketStats, setTicketStats] = useState(null)
  const [activeTab, setActiveTab] = useState('employees') 
  const [error, setError] = useState(null)
  const [user, setUser] = useState(null)
  const [emailInput, setEmailInput] = useState('')
  const [passwordInput, setPasswordInput] = useState('')
  const [loginError, setLoginError] = useState('')
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' })
  const [deleteModal, setDeleteModal] = useState({ show: false, type: '', id: null, name: '' })
  const [showForm, setShowForm] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editEmployeeId, setEditEmployeeId] = useState(null)
  const [formFirstName, setFormFirstName] = useState('')
  const [formLastName, setFormLastName] = useState('')
  const [formEmail, setFormEmail] = useState('')
  const [formPassword, setFormPassword] = useState('')
  const [formRole, setFormRole] = useState('ROLE_USER')
  const [formSkills, setFormSkills] = useState([])
  const [formAssets, setFormAssets] = useState([])
  const [formLicenses, setFormLicenses] = useState([])
  const [showAssetForm, setShowAssetForm] = useState(false)
  const [newAssetName, setNewAssetName] = useState('')
  const [newAssetType, setNewAssetType] = useState('komputer')
  const [newAssetStatus, setNewAssetStatus] = useState('dostępny')
  const [showLicenseForm, setShowLicenseForm] = useState(false)
  const [newLicSoftwareName, setNewLicSoftwareName] = useState('')
  const [newLicKey, setNewLicKey] = useState('')
  const [newLicExpiryDate, setNewLicExpiryDate] = useState('')
  const [showSkillForm, setShowSkillForm] = useState(false)
  const [isEditingSkill, setIsEditingSkill] = useState(false)
  const [editSkillId, setEditSkillId] = useState(null)
  const [newSkillName, setNewSkillName] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [skillFilter, setSkillFilter] = useState('all')
  const [onlyAlerts, setOnlyAlerts] = useState(false)
  const [isEditingAsset, setIsEditingAsset] = useState(false)
  const [editAssetId, setEditAssetId] = useState(null)
  const [isEditingLicense, setIsEditingLicense] = useState(false)
  const [editLicenseId, setEditLicenseId] = useState(null)
  const [isFormRoleOpen, setIsFormRoleOpen] = useState(false)
  const [isAssetTypeOpen, setIsAssetTypeOpen] = useState(false)
  const [isAssetStatusOpen, setIsAssetStatusOpen] = useState(false)
  const [showQrModal, setShowQrModal] = useState(false)
  const [scannedAsset, setScannedAsset] = useState(null)
  const [qrError, setQrError] = useState('')
  const [isVerifyingQr, setIsVerifyingQr] = useState(false) 

  const showNotification = (message, type = 'success') => {
    setToast({ show: true, message, type })
    setTimeout(() => {
      setToast({ show: false, message: '', type: 'success' })
    }, 4000)
  }

  const fetchEmployees = () => {
    apiFetch('/employees').then(data => setEmployees(data)).catch(err => setError(err.message))
  }

  const fetchAssets = () => {
    apiFetch('/assets').then(data => setAllAssets(data)).catch(err => console.error(err))
  }

  const fetchLicenses = () => {
    apiFetch('/licenses').then(data => setAllLicenses(data)).catch(err => console.error(err))
  }

  const fetchSkills = () => {
    apiFetch('/skills').then(data => setSkills(data)).catch(err => console.error(err))
  }

  const fetchTicketStats = () => {
    apiFetch('/tickets/statistics')
      .then(data => setTicketStats(data))
      .catch(err => {
        console.error('Błąd pobierania statystyk:', err);
        setTicketStats([]); 
      });
  }

  const fetchHistory = () => {
    const today = new Date().toISOString().split('T')[0]; 

    apiFetch('/asset-history')
      .then(data => setAssetHistory(data))
      .catch(() => {
        if (allAssets && allAssets.length > 0) {
          const generatedHistory = allAssets
            .filter(a => a.employee)
            .map((a, index) => ({
              id: index + 1,
              assetName: a.name,
              employeeName: `${a.employee.firstName} ${a.employee.lastName}`,
              assignedAt: a.assignedAt || today, 
              status: a.status || 'W użyciu'
            }));
          setAssetHistory(generatedHistory);
        }
      });
  }

  const fetchAllData = () => {
    fetchEmployees(); 
    fetchAssets(); 
    fetchLicenses(); 
    fetchSkills(); 
    fetchHistory();
    fetchTicketStats(); 
  }

  useEffect(() => {
    const savedUser = localStorage.getItem('logged_user')
    if (savedUser) { setUser(JSON.parse(savedUser)) }
  }, [])
  const dataFetchedRef = useRef(false);

  useEffect(() => {
    if (!user) return; 
    if (dataFetchedRef.current) return; 
    dataFetchedRef.current = true; 
    if (user.roles.includes('ROLE_ADMIN')) { 
      fetchAllData(); 
    } else {
      fetchHistory();
    }
  }, [user?.id]); 

  useEffect(() => {
    if (!showQrModal) return;    
    const intervalId = setInterval(() => {
      const startBtn = document.getElementById('html5-qrcode-button-camera-start');
      if (startBtn && !startBtn.innerHTML.includes('<svg')) {
        startBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 6px;"><polygon points="23 7 16 12 23 17 23 7"></polygon><rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect></svg> Uruchom kamerę`;
      }
      const stopBtn = document.getElementById('html5-qrcode-button-camera-stop');
      if (stopBtn && !stopBtn.innerHTML.includes('<svg')) {
        stopBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 6px;"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="9" y1="9" x2="15" y2="15"></line><line x1="15" y1="9" x2="9" y2="15"></line></svg> Zatrzymaj kamerę`;
      }
      const fileSelectionBtn = document.getElementById('html5-qrcode-button-file-selection');
      if (fileSelectionBtn && !fileSelectionBtn.innerHTML.includes('<svg')) {
        fileSelectionBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 6px;"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg> Wybierz plik ze zdjęciem`;
      }
      const anchor = document.getElementById('html5-qrcode-anchor-scan-type-change');
      if (anchor) {
        if (anchor.innerText.includes('Scan an Image File') || anchor.innerText.includes('Wgraj plik z dysku')) {
          if (!anchor.innerHTML.includes('<svg')) {
            anchor.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 6px;"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg> Wgraj plik z dysku zamiast kamery`;
          }
        }
        if (anchor.innerText.includes('Scan using camera directly') || anchor.innerText.includes('Skanuj bezpośrednio')) {
          if (!anchor.innerHTML.includes('<svg')) {
            anchor.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 6px;"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle></svg> Skanuj bezpośrednio z kamery`;
          }
        }
      }
    }, 300);
    return () => clearInterval(intervalId);
  }, [showQrModal]);

  useEffect(() => {
    let scanner = null;
    if (showQrModal && !scannedAsset && !isVerifyingQr) {
      scanner = new Html5QrcodeScanner("reader", {
        fps: 15,
        qrbox: { width: 250, height: 250 },
      }, false);
      scanner.render(
        (decodedText) => {
          const match = decodedText.match(/\d+/);
          if (match) {
            handleVerifyQrAsset(match[0]);
            scanner.clear().catch(() => {});
          } else {
            setQrError('Błędna treść kodu QR!');
          }
        },
        (error) => {}
      );
    }
    return () => {
      if (scanner) {
        scanner.clear().catch(() => {});
      }
    };
  }, [showQrModal, scannedAsset, isVerifyingQr]);

  const handleLogin = (e) => {
    e.preventDefault()
    setLoginError('')
    return apiFetch('/login', { method: 'POST', body: JSON.stringify({ email: emailInput, password: passwordInput }) })
      .then(data => {
        if (data.status === 'mfa_required') {
          return data;
        } else if (data.success) {
          setUser(data.user)
          localStorage.setItem('logged_user', JSON.stringify(data.user))
          setEmailInput(''); setPasswordInput('');
          showNotification(`Zalogowano pomyślnie jako ${data.user.firstName}!`)
          return data;
        } else { 
          throw new Error(data.error || 'Błędny login lub hasło.') 
        }
      })
      .catch(err => {
        setLoginError(err.message)
        throw err;
      })
  }

  const handleMfaSuccess = (data) => {
    setUser(data.user)
    localStorage.setItem('logged_user', JSON.stringify(data.user))
    setEmailInput(''); setPasswordInput('');
    showNotification(`Zalogowano pomyślnie jako ${data.user.firstName}!`)
  }

  const handleLogout = () => {
    setUser(null); localStorage.removeItem('logged_user');
    dataFetchedRef.current = false; 
    showNotification('Wylogowano z systemu.', 'info')
  }

  const handleAssetSubmit = (e) => {
    e.preventDefault()
    const payload = { name: newAssetName, type: newAssetType, status: newAssetStatus }
    apiFetch(isEditingAsset ? `/assets/${editAssetId}` : '/assets', { method: 'POST', body: JSON.stringify(payload) })
    .then(() => {
      showNotification(isEditingAsset ? 'Sprzęt zaktualizowany!' : 'Pomyślnie dodano nowy sprzęt!');
      resetAllForms(); 
      fetchAssets(); fetchHistory();
    }).catch(err => showNotification(err.message, 'error'))
  }

  const handleLicenseSubmit = (e) => {
    e.preventDefault()
    const payload = { softwareName: newLicSoftwareName, licenseKey: newLicKey, expiryDate: newLicExpiryDate }
    apiFetch(isEditingLicense ? `/licenses/${editLicenseId}` : '/licenses', { method: 'POST', body: JSON.stringify(payload) })
    .then(() => {
      showNotification(isEditingLicense ? 'Licencja zaktualizowana!' : 'Zarejestrowano licencję!');
      resetAllForms(); 
      fetchLicenses();
    }).catch(err => showNotification(err.message, 'error'))
  }

  const handleSkillSubmit = (e) => {
    e.preventDefault()
    const payload = { name: newSkillName }
    if (isEditingSkill) { payload.id = editSkillId; }
    
    apiFetch('/skills', { method: 'POST', body: JSON.stringify(payload) })
    .then(() => {
      showNotification(isEditingSkill ? 'Kompetencja zaktualizowana!' : 'Dodano nową kompetencję!');
      resetAllForms(); 
      fetchSkills();
    }).catch(err => showNotification(err.message, 'error'))
  }

  const handleSkillEditClick = (skill) => {
    setIsEditingSkill(true);
    setEditSkillId(skill.id);
    setNewSkillName(skill.name);
    setShowSkillForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const handleEmployeeSubmit = (e) => {
    e.preventDefault()
    const payload = { firstName: formFirstName, lastName: formLastName, email: formEmail, roles: [formRole], skills: formSkills, assets: formAssets, licenses: formLicenses }
    if (formPassword) payload.password = formPassword
    apiFetch(isEditing ? `/employees/${editEmployeeId}` : '/employees', { method: 'POST', body: JSON.stringify(payload) })
    .then(() => {
      showNotification(isEditing ? 'Pracownik zaktualizowany!' : 'Dodano pracownika!');
      resetAllForms(); 
      fetchEmployees(); fetchAssets(); fetchLicenses(); fetchHistory();
    }).catch(err => showNotification(err.message, 'error'))
  }

  const handleEditClick = (emp) => {
    setIsEditing(true); setEditEmployeeId(emp.id); setFormFirstName(emp.firstName); setFormLastName(emp.lastName); setFormEmail(emp.email);
    setFormRole(emp.roles && emp.roles.includes('ROLE_ADMIN') ? 'ROLE_ADMIN' : 'ROLE_USER'); setFormPassword('');
    setFormSkills(emp.skills ? emp.skills.map(s => s.id) : []); setFormAssets(emp.assets ? emp.assets.map(a => a.id) : []); setFormLicenses(emp.licenses ? emp.licenses.map(l => l.id) : []);
    setShowForm(true); window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const triggerDeleteConfirm = (type, id, name) => { setDeleteModal({ show: true, type, id, name }) }

  const confirmGlobalDelete = () => {
    const endpoints = { 
      employee: `/employees/${deleteModal.id}`, 
      asset: `/assets/${deleteModal.id}`, 
      license: `/licenses/${deleteModal.id}`,
      skill: `/skills/${deleteModal.id}` 
    }
    const deletedType = deleteModal.type;

    apiFetch(endpoints[deleteModal.type], { method: 'DELETE' })
      .then(() => {
        showNotification(`Usunięto pomyślnie!`); 
        setDeleteModal({ show: false, type: '', id: null, name: '' }); 
        
        if (deletedType === 'employee') { fetchEmployees(); fetchAssets(); fetchLicenses(); fetchHistory(); }
        else if (deletedType === 'asset') { fetchAssets(); fetchHistory(); fetchEmployees(); }
        else if (deletedType === 'license') { fetchLicenses(); fetchEmployees(); }
        else if (deletedType === 'skill') { fetchSkills(); fetchEmployees(); }
        
      }).catch(err => showNotification(err.message, 'error'))
  }

  const resetEmployeeForm = () => {
    setShowForm(false); setIsEditing(false); setEditEmployeeId(null); setFormFirstName(''); setFormLastName(''); setFormEmail(''); setFormPassword(''); setFormRole('ROLE_USER'); setFormSkills([]); setFormAssets([]); setFormLicenses([])
  }

  const resetAllForms = () => {
    resetEmployeeForm(); setShowAssetForm(false); setIsEditingAsset(false); setEditAssetId(null); setNewAssetName(''); setNewAssetType('komputer'); setNewAssetStatus('dostępny');
    setShowLicenseForm(false); setIsEditingLicense(false); setEditLicenseId(null); setNewLicSoftwareName(''); setNewLicKey(''); setNewLicExpiryDate('');
    setShowSkillForm(false); setIsEditingSkill(false); setEditSkillId(null); setNewSkillName('');
    setDeleteModal({ show: false, type: '', id: null, name: '' })
  }

  const isExpiringSoonOrExpired = (dateString) => {
    if (!dateString || dateString === 'bezterminowa' || dateString === '2099-12-31') return false;
    const expiryDate = new Date(dateString); const today = new Date();
    return Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24)) <= 60
  }

  const handleAssetEditClick = (asset) => {
    setIsEditingAsset(true); setEditAssetId(asset.id); setNewAssetName(asset.name); setNewAssetType(asset.type); setNewAssetStatus(asset.status); setShowAssetForm(true); window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleLicenseEditClick = (lic) => {
    setIsEditingLicense(true); setEditLicenseId(lic.id); setNewLicSoftwareName(lic.softwareName); setNewLicKey(lic.licenseKey); setNewLicExpiryDate(lic.expiryDate); setShowLicenseForm(true); window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleVerifyQrAsset = (id) => {
    setQrError(''); 
    setScannedAsset(null);
    setIsVerifyingQr(true); 

    apiFetch(`/assets/qr/${id}`)
      .then(data => setScannedAsset(data))
      .catch(err => setQrError(err.message || 'Brak uprawnień do podglądu lub urządzenie nie istnieje!'))
      .finally(() => setIsVerifyingQr(false)); 
  }

  const filteredEmployees = employees.filter(employee => {
    const matchesSearch = employee.firstName.toLowerCase().includes(searchTerm.toLowerCase()) || employee.lastName.toLowerCase().includes(searchTerm.toLowerCase()) || (employee.assets && employee.assets.some(a => a.name.toLowerCase().includes(searchTerm.toLowerCase()))) || (employee.licenses && employee.licenses.some(l => l.softwareName.toLowerCase().includes(searchTerm.toLowerCase())))
    let matchesStatus = true
    if (statusFilter === 'w uzyciu') { matchesStatus = employee.assets && employee.assets.some(a => a.status === 'w użyciu') }
    else if (statusFilter === 'w serwisie') { matchesStatus = employee.assets && employee.assets.some(a => a.status === 'w serwisie') }
    else if (statusFilter === 'brak') { matchesStatus = !employee.assets || employee.assets.length === 0 }
    let matchesSkill = skillFilter === 'all' || (employee.skills && employee.skills.some(s => s.name === skillFilter))
    let matchesAlerts = !onlyAlerts || (employee.licenses && employee.licenses.some(l => isExpiringSoonOrExpired(l.expiryDate)))
    return matchesSearch && matchesStatus && matchesSkill && matchesAlerts
  })

  if (!user) {
    return (
      <LoginForm 
        emailInput={emailInput} 
        setEmailInput={setEmailInput} 
        passwordInput={passwordInput} 
        setPasswordInput={setPasswordInput} 
        loginError={loginError} 
        handleLogin={handleLogin} 
        onLoginSuccess={handleMfaSuccess}
      />
    )
  }

  const isAdmin = user.roles.includes('ROLE_ADMIN')
  const statusLabels = { all: 'Wszystkie statusy', 'w uzyciu': '✔ W użyciu', 'w serwisie': '⎋ W serwisie', brak: '𐄂 Bez sprzętu' }

  return (
    <div style={{ fontFamily: 'Segoe UI, Roboto, sans-serif', backgroundColor: '#0f172a', minHeight: '100vh', boxSizing: 'border-box', position: 'relative', color: '#f3f4f6' }}>
      <style>{`
        @keyframes slideInRow { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
        @keyframes slideDownForm { from { opacity: 0; transform: translateY(-15px); max-height: 0; overflow: hidden; } to { opacity: 1; transform: translateY(0); max-height: 1000px; } }
        @keyframes scaleModal { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
        @keyframes dropdownFadeIn { from { opacity: 0; transform: translateY(8px) scale(0.98); } to { opacity: 1; transform: translateY(0) scale(1); } }
        @keyframes spinAnimation { 100% { transform: rotate(360deg); } }
        .spinner-animation { animation: spinAnimation 1s linear infinite; }
        tr { animation: slideInRow 0.45s cubic-bezier(0.16, 1, 0.3, 1) both; }
        .profile-card { animation: slideInRow 0.5s cubic-bezier(0.16, 1, 0.3, 1) both; }
        .animated-form { animation: slideDownForm 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; position: relative; z-index: 50; }
        .modal-animate { animation: scaleModal 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .action-btn { transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1) !important; }
        .action-btn:hover { transform: translateY(-1px); filter: brightness(1.2); box-shadow: 0 4px 10px rgba(0,0,0,0.25); }
        input:focus, select:focus { border-color: #38bdf8 !important; box-shadow: 0 0 0 2px rgba(56, 189, 248, 0.15); }
        .custom-dropdown-menu { animation: dropdownFadeIn 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .toast-container { position: fixed; top: 20px; right: 20px; padding: 16px 24px; border-radius: 12px; box-shadow: 0 10px 25px rgba(0,0,0,0.3); backdrop-filter: blur(8px); border: 1px solid rgba(255,255,255,0.1); z-index: 9999; font-weight: 600; color: white; }
        .dark-input-field { width: 100%; padding: 11px 14px; border-radius: 8px; border: 1px solid #334155; background-color: #0f172a; color: #f8fafc; box-sizing: border-box; outline: none; font-family: inherit; font-size: 14px; transition: all 0.2s ease; }
        .react-datepicker-wrapper { width: 100%; }
        .react-datepicker-popper { z-index: 9999 !important; }
        .react-datepicker { background-color: #1e293b !important; border: 1px solid #334155 !important; font-family: inherit !important; color: #f8fafc !important; box-shadow: 0 10px 25px rgba(0,0,0,0.5); border-radius: 12px !important; }
        .react-datepicker__header { background-color: #0f172a !important; border-bottom: 1px solid #334155 !important; border-top-left-radius: 12px !important; border-top-right-radius: 12px !important; padding-top: 10px !important; }
        .react-datepicker__current-month, .react-datepicker__day-name { color: #94a3b8 !important; font-weight: 600 !important; }
        .react-datepicker__day { color: #e2e8f0 !important; transition: all 0.2s; }
        .react-datepicker__day:hover { background-color: rgba(56, 189, 248, 0.1) !important; color: #38bdf8 !important; border-radius: 6px !important; }
        .react-datepicker__day--selected, .react-datepicker__day--keyboard-selected { background-color: #38bdf8 !important; color: #0f172a !important; font-weight: bold !important; border-radius: 6px !important; }
        .react-datepicker__triangle { display: none !important; }
        #html5-qrcode-anchor-scan-type-change {
          text-decoration: none !important;
          color: #38bdf8 !important;
          background: rgba(56, 189, 248, 0.1) !important;
          border: 1px solid rgba(56, 189, 248, 0.4) !important;
          padding: 8px 16px !important;
          border-radius: 8px !important;
          font-weight: 600 !important;
          font-size: 13px !important;
          margin-top: 15px !important;
          transition: all 0.2s ease-in-out !important;
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
        }
        #html5-qrcode-anchor-scan-type-change:hover {
          background: rgba(56, 189, 248, 0.2) !important;
        }
        #reader {
          border: none !important;
          background: transparent !important;
          color: transparent !important; /* Ukrywamy brzydki wewnętrzny napis "Or drop an image..." */
        }
        #reader * {
          color: #f8fafc; /* Przywracamy kolor tekstów dzieci */
        }
        #reader img {
          display: none !important; /* Ukrywa stockową ikonkę kamery biblioteki */
        }
        
        #html5-qrcode-button-camera-start,
        #html5-qrcode-button-camera-stop,
        #html5-qrcode-button-camera-permission,
        #html5-qrcode-button-file-selection {
          background: linear-gradient(135deg, #38bdf8 0%, #0284c7 100%) !important;
          color: #f8fafc !important;
          border: none !important;
          padding: 10px 20px !important;
          border-radius: 8px !important;
          font-weight: 600 !important;
          font-size: 14px !important;
          cursor: pointer !important;
          transition: all 0.2s ease-in-out !important;
          box-shadow: 0 4px 6px -1px rgba(2, 132, 199, 0.3) !important;
          margin: 10px 5px !important;
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
        }
        #html5-qrcode-button-camera-start:hover,
        #html5-qrcode-button-camera-stop:hover,
        #html5-qrcode-button-camera-permission:hover,
        #html5-qrcode-button-file-selection:hover {
          transform: translateY(-2px) !important;
          filter: brightness(1.1) !important;
        }

        @media (max-width: 600px) {
          .qr-modal-box {
            padding: 20px 15px !important;
            width: 90% !important;
            max-width: none !important;
          }
          
          /* Wymuszenie pełnej szerokości na przyciskach biblioteki html5-qrcode */
          #html5-qrcode-button-camera-start,
          #html5-qrcode-button-camera-stop,
          #html5-qrcode-button-camera-permission,
          #html5-qrcode-button-file-selection,
          #html5-qrcode-anchor-scan-type-change {
            width: 100% !important;
            margin: 6px 0 !important;
            padding: 12px 10px !important;
            font-size: 12px !important;
            white-space: normal !important; /* Pozwala zawijać długi tekst w przyciskach */
            box-sizing: border-box !important;
            height: auto !important;
          }

          /* Kontener na przyciski na dole modalu */
          .qr-modal-actions {
            flex-direction: column !important;
            gap: 10px !important;
            width: 100%;
          }
          
          .qr-modal-actions button {
            width: 100% !important;
            justify-content: center !important;
          }
        }
      `}</style>

      {toast.show && (
        <div className="toast-container" style={{ backgroundColor: toast.type === 'success' ? 'rgba(56, 189, 248, 0.9)' : 'rgba(239, 68, 68, 0.9)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span>{toast.type === 'success' ? '⚡' : '⎋'}</span> {toast.message}
          </div>
        </div>
      )}
      <DeleteModal show={deleteModal.show} name={deleteModal.name} onConfirm={confirmGlobalDelete} onCancel={resetAllForms} />
      <header className="dashboard-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px 30px', backgroundColor: '#1e293b', borderBottom: '1px solid #334155' }}>
        <div className="header-left" style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <h1 className="header-brand-title" style={{ margin: 0, fontSize: '20px', color: '#f8fafc' }}>
            <span style={{ color: '#38bdf8' }}>⚡</span> Asset Manager
          </h1>
          <span className="header-badge" style={{ backgroundColor: '#334155', color: '#38bdf8', padding: '4px 8px', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold' }}>
            {isAdmin ? 'ADMIN' : 'STAFF'}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <button 
            onClick={() => { setShowQrModal(true); setScannedAsset(null); setQrError(''); setIsVerifyingQr(false); }}
            className="action-btn"
            style={{ padding: '8px 16px', background: 'rgba(56, 189, 248, 0.15)', border: '1px solid rgba(56, 189, 248, 0.4)', color: '#38bdf8', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="7" height="7" rx="1"></rect>
              <rect x="14" y="3" width="7" height="7" rx="1"></rect>
              <rect x="14" y="14" width="7" height="7" rx="1"></rect>
              <rect x="3" y="14" width="7" height="7" rx="1"></rect>
            </svg>
            Skanuj QR / Weryfikuj sprzęt
          </button>

          <div className="header-right" style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <span className="header-user-text" style={{ fontSize: '14px', color: '#94a3b8' }}>
              Zalogowany: <strong style={{ color: '#f8fafc' }}>{user.firstName} {user.lastName}</strong>
            </span>
            <button onClick={handleLogout} className="header-logout-btn" style={{ padding: '8px 14px', background: 'rgba(239, 68, 68, 0.2)', border: '1px solid rgba(239, 68, 68, 0.4)', color: '#f87171', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '13px' }}>
              Wyloguj się
            </button>
          </div>
        </div>
      </header>

      <main style={{ padding: '30px', maxWidth: '1400px', margin: '0 auto' }}>
        {isAdmin ? (
          <AdminDashboard
            activeTab={activeTab} setActiveTab={setActiveTab}
            ticketStats={ticketStats}
            employees={employees} allAssets={allAssets} allLicenses={allLicenses} skills={skills} assetHistory={assetHistory}
            filteredEmployees={filteredEmployees} searchTerm={searchTerm} setSearchTerm={setSearchTerm}
            statusFilter={statusFilter} setStatusFilter={setStatusFilter} skillFilter={skillFilter} setSkillFilter={setSkillFilter}
            onlyAlerts={onlyAlerts} setOnlyAlerts={setOnlyAlerts} showForm={showForm} setShowForm={setShowForm}
            resetAllForms={resetAllForms} handleEditClick={handleEditClick} triggerDeleteConfirm={triggerDeleteConfirm}
            isExpiringSoonOrExpired={isExpiringSoonOrExpired} statusLabels={statusLabels} handleEmployeeSubmit={handleEmployeeSubmit}
            formFirstName={formFirstName} setFormFirstName={setFormFirstName} formLastName={formLastName} setFormLastName={setFormLastName}
            formEmail={formEmail} setFormEmail={setFormEmail} formPassword={formPassword} setFormPassword={setFormPassword}
            formRole={formRole} setFormRole={setFormRole} formSkills={formSkills} setFormSkills={setFormSkills}
            formAssets={formAssets} setFormAssets={setFormAssets} formLicenses={formLicenses} setFormLicenses={setFormLicenses}
            isEditing={isEditing} isFormRoleOpen={isFormRoleOpen} setIsFormRoleOpen={setIsFormRoleOpen}
            showAssetForm={showAssetForm} setShowAssetForm={setShowAssetForm} isEditingAsset={isEditingAsset} newAssetName={newAssetName} setNewAssetName={setNewAssetName}
            newAssetType={newAssetType} setNewAssetType={setNewAssetType} newAssetStatus={newAssetStatus} setNewAssetStatus={setNewAssetStatus}
            isAssetTypeOpen={isAssetTypeOpen} setIsAssetTypeOpen={setIsAssetTypeOpen} isAssetStatusOpen={isAssetStatusOpen} setIsAssetStatusOpen={setIsAssetStatusOpen}
            handleAssetSubmit={handleAssetSubmit} handleAssetEditClick={handleAssetEditClick}
            showLicenseForm={showLicenseForm} setShowLicenseForm={setShowLicenseForm} isEditingLicense={isEditingLicense} newLicSoftwareName={newLicSoftwareName} setNewLicSoftwareName={setNewLicSoftwareName}
            newLicKey={newLicKey} setNewLicKey={setNewLicKey} newLicExpiryDate={newLicExpiryDate} setNewLicExpiryDate={setNewLicExpiryDate}
            handleLicenseSubmit={handleLicenseSubmit} handleLicenseEditClick={handleLicenseEditClick}
            showSkillForm={showSkillForm} setShowSkillForm={setShowSkillForm} isEditingSkill={isEditingSkill} newSkillName={newSkillName} setNewSkillName={setNewSkillName}
            handleSkillSubmit={handleSkillSubmit} handleSkillEditClick={handleSkillEditClick}
          />
        ) : (
          <UserProfile user={user} isExpiringSoonOrExpired={isExpiringSoonOrExpired} assetHistory={assetHistory}  />
        )}
      </main>
      {showQrModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.85)', backdropFilter: 'blur(5px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 }}>
          <div className="qr-modal-box" style={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '16px', padding: '25px', maxWidth: '460px', width: '100%', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.5)', textAlign: 'center' }}>
            <h3 style={{ margin: '0 0 15px 0', color: '#38bdf8', fontSize: '18px', fontWeight: '700', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="7" height="7" rx="1"></rect>
                <rect x="14" y="3" width="7" height="7" rx="1"></rect>
                <rect x="14" y="14" width="7" height="7" rx="1"></rect>
                <rect x="3" y="14" width="7" height="7" rx="1"></rect>
              </svg>
              SKANER KODU QR
            </h3>
            {isVerifyingQr && (
              <div style={{ padding: '40px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <svg className="spinner-animation" xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: '15px' }}>
                  <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"></path>
                  <path d="M21 3v5h-5"></path>
                </svg>
                <div style={{ color: '#38bdf8', fontSize: '15px', fontWeight: '700' }}>
                  Weryfikacja urządzenia...
                </div>
              </div>
            )}
            <div style={{ display: (!scannedAsset && !isVerifyingQr) ? 'block' : 'none', marginBottom: '15px' }}>
              <p style={{ fontSize: '13px', color: '#94a3b8', margin: '0 0 10px 0' }}>
                Zbliż kod QR do obiektywu lub wgraj z pliku:
              </p>
              <div id="reader" style={{ width: '100%', borderRadius: '12px', overflow: 'hidden', border: '1px solid #334155', background: '#0f172a' }}></div>
            </div>
            {qrError && !isVerifyingQr && (
              <div style={{ padding: '12px', borderRadius: '8px', backgroundColor: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#f87171', fontSize: '13px', fontWeight: '600', marginBottom: '15px' }}>
                ⚠️ {qrError}
              </div>
            )}
            {scannedAsset && !isVerifyingQr && (
              <div style={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '12px', padding: '18px', textAlign: 'left' }}>
                <div style={{ color: '#34d399', fontWeight: '700', fontSize: '12px', marginBottom: '8px' }}>
                  ✔ Znaleziono urządzenie!
                </div>
                <h4 style={{ margin: '0 0 10px 0', color: '#f8fafc', fontSize: '16px' }}>
                  💻 {scannedAsset.name}
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', color: '#cbd5e1' }}>
                  <div><strong>ID Sprzętu:</strong> <span style={{ color: '#38bdf8', fontFamily: 'monospace' }}>#{scannedAsset.id}</span></div>
                  <div><strong>Typ:</strong> <span style={{ color: '#38bdf8' }}>{scannedAsset.type}</span></div>
                  <div><strong>Status:</strong> <span style={{ color: scannedAsset.status === 'dostępny' ? '#34d399' : '#f87171' }}>{scannedAsset.status}</span></div>
                  <div>
                    <strong>Przypisany do:</strong>{' '}
                    {scannedAsset.employee ? (
                      <span style={{ color: '#38bdf8', fontWeight: '600' }}>
                        {scannedAsset.employee.firstName} {scannedAsset.employee.lastName} ({scannedAsset.employee.email})
                      </span>
                    ) : (
                      <span style={{ color: '#94a3b8' }}>Brak (W magazynie)</span>
                    )}
                  </div>
                </div>
              </div>
            )}
            <div className="qr-modal-actions" style={{ marginTop: '20px', display: 'flex', gap: '10px', justifyContent: 'center' }}>
              {scannedAsset && !isVerifyingQr && (
                <button 
                  onClick={() => { setScannedAsset(null); setQrError(''); }}
                  className="action-btn"
                  style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '9px 16px', background: '#0284c7', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '700', fontSize: '12px' }}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path>
                    <path d="M3 3v5h5"></path>
                    <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"></path>
                    <path d="M16 21h5v-5"></path>
                  </svg>
                  Skanuj kolejny
                </button>
              )}
              <button 
                onClick={() => { setShowQrModal(false); setIsVerifyingQr(false); }} 
                className="action-btn"
                style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '9px 16px', background: 'transparent', border: '1px solid #334155', color: '#94a3b8', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '12px' }}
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
    </div>
  )
}

export default App;