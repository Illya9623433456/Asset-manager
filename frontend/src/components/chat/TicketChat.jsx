import React, { useState, useEffect, useRef } from 'react';
const chatCache = {};
const activeFetches = {};

export default function TicketChat({ ticketId, currentUserId, onClose }) {
  const [ticketData, setTicketData] = useState(chatCache[ticketId] || null);
  const [loading, setLoading] = useState(!chatCache[ticketId]);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const [attachedFile, setAttachedFile] = useState(null);
  const [selectedMsg, setSelectedMsg] = useState(null);
  const [editingMsgId, setEditingMsgId] = useState(null);
  const [lightboxData, setLightboxData] = useState(null);
  const [lightboxError, setLightboxError] = useState(false);

  useEffect(() => {
    let isMounted = true;
    if (chatCache[ticketId]) {
      setTicketData(chatCache[ticketId]);
      setLoading(false);
    } else {
      setLoading(true);
    }
    if (!activeFetches[ticketId]) {
      activeFetches[ticketId] = fetch(`/api/tickets/${ticketId}`).then(res => res.json());
    }
    activeFetches[ticketId]
      .then(data => {
        chatCache[ticketId] = data; 
        if (isMounted) {
          setTicketData(data);
          setLoading(false);
        }
      })
      .catch(err => {
        console.error('Błąd czatu:', err);
        delete activeFetches[ticketId]; 
        if (isMounted) setLoading(false);
      });
    return () => { isMounted = false; };
  }, [ticketId]);

  useEffect(() => {
    let isMounted = true;
    let pollInterval;
    const fetchLatestMessages = async () => {
      try {
        const response = await fetch(`/api/tickets/${ticketId}`);
        if (!response.ok) return;
        const data = await response.json();
        if (isMounted) {
          setTicketData(prevData => {
            if (!prevData || prevData.messages.length !== data.messages.length) {
              chatCache[ticketId] = data; 
              return data;
            }
            return prevData;
          });
        }
      } catch (error) {}
    };
    if (!loading) {
      pollInterval = setInterval(fetchLatestMessages, 3000); 
    }
    return () => {
      isMounted = false;
      if (pollInterval) clearInterval(pollInterval);
    };
  }, [ticketId, loading]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (ticketData?.messages) scrollToBottom();
  }, [ticketData?.messages?.length]); 

  const getLocalTimeStr = () => {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  };

  const formatDateTime = (dateStr) => {
    if (!dateStr) return '';
    const parts = dateStr.split(' ');
    if (parts.length === 2) {
      const [y, m, d] = parts[0].split('-');
      const [H, i] = parts[1].split(':');
      return `${d}.${m}.${y}, ${H}:${i}`;
    }
    return dateStr;
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();    
    let finalContent = newMessage;
    if (attachedFile) {
      const type = attachedFile.isImage ? 'IMG' : 'DOC';
      const url = attachedFile.previewUrl || '';
      const safeName = attachedFile.name.replace(/\|/g, '_');
      finalContent = `[ATTACHMENT|${type}|${safeName}|${url}] ${newMessage}`;
    }
    if (!finalContent.trim()) return;
    setSending(true);
    try {
      if (editingMsgId) {
        await fetch(`/api/tickets/messages/${editingMsgId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ content: finalContent })
        });
        const updatedMessages = ticketData.messages.map(m => 
          m.id === editingMsgId ? { ...m, content: finalContent } : m
        );
        const updatedData = { ...ticketData, messages: updatedMessages };
        chatCache[ticketId] = updatedData;
        setTicketData(updatedData);
        setEditingMsgId(null);
      } else {
        const response = await fetch(`/api/tickets/${ticketId}/messages`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ content: finalContent })
        });
        if (response.ok) {
          const result = await response.json();
          const newMsgObj = {
            id: result.message_id || Date.now(),
            content: finalContent,
            sender_id: currentUserId,
            sender_name: 'Ja', 
            createdAt: getLocalTimeStr() 
          };
          const updatedData = { ...ticketData, messages: [...(ticketData?.messages || []), newMsgObj] };
          chatCache[ticketId] = updatedData;
          setTicketData(updatedData);
        }
      }
      setNewMessage('');
      setAttachedFile(null);
    } catch (error) {
      console.error('Błąd:', error);
    } finally {
      setSending(false);
    }
  };

  const extractTextFromAttachment = (content) => {
    if (content.startsWith('[ATTACHMENT|')) {
      const closingBracket = content.indexOf(']');
      return closingBracket !== -1 ? content.substring(closingBracket + 1).trim() : content;
    }
    if (content.startsWith('[PLIK:')) {
      const closingBracket = content.indexOf(']');
      if (closingBracket !== -1) {
        const afterBracket = content.substring(closingBracket + 1).trim();
        const firstLineEnd = afterBracket.indexOf('\n');
        return firstLineEnd !== -1 ? afterBracket.substring(firstLineEnd + 1).trim() : '';
      }
    }
    return content;
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(extractTextFromAttachment(selectedMsg.content));
    setSelectedMsg(null);
  };

  const handleEdit = () => {
    setNewMessage(extractTextFromAttachment(selectedMsg.content));
    setEditingMsgId(selectedMsg.id);
    setSelectedMsg(null);
  };

  const handleDelete = async () => {
    const msgIdToDelete = selectedMsg.id;
    setSelectedMsg(null);

    const updatedMessages = ticketData.messages.filter(m => m.id !== msgIdToDelete);
    const updatedData = { ...ticketData, messages: updatedMessages };
    chatCache[ticketId] = updatedData;
    setTicketData(updatedData);
    try {
      await fetch(`/api/tickets/messages/${msgIdToDelete}`, { method: 'DELETE' });
    } catch (error) {
      console.error('Błąd usuwania:', error);
    }
  };

  const cancelEdit = () => {
    setEditingMsgId(null);
    setNewMessage('');
  };

  const handleAttachmentClick = () => {
    fileInputRef.current?.click(); 
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert("Wybrany plik jest za duży! (Maksymalnie 5MB)");
      e.target.value = null;
      return;
    }
    const isImage = file.type.startsWith('image/');
    if (isImage) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          const MAX_WIDTH = 800; 
          if (width > MAX_WIDTH) {
            height = Math.round((height * MAX_WIDTH) / width);
            width = MAX_WIDTH;
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.6); 
          setAttachedFile({ name: file.name, isImage: true, previewUrl: dataUrl });
        };
        img.src = event.target.result;
      };
      reader.readAsDataURL(file);
    } else {
      const reader = new FileReader();
      reader.onload = (event) => {
        setAttachedFile({ name: file.name, isImage: false, previewUrl: event.target.result });
      };
      reader.readAsDataURL(file);
    }
    e.target.value = null; 
  };

  const clearAttachment = () => {
    setAttachedFile(null);
  };

  const openDocumentInNewTab = (e, url, fileName) => {
    e.stopPropagation();
    if (!url) {
      alert("Nie można otworzyć. Ten stary dokument nie posiada pełnych danych.");
      return;
    }
    try {
      const mimeType = url.substring(url.indexOf(':') + 1, url.indexOf(';'));
      const b64Data = url.split(',')[1];
      const byteCharacters = atob(b64Data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: mimeType });
      const blobUrl = URL.createObjectURL(blob);
      window.open(blobUrl, '_blank');
    } catch (err) {
      console.error("Błąd otwierania dokumentu:", err);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName || "dokument";
      a.click();
    }
  };

  const renderMessageContent = (content) => {
    let isImage = false;
    let isDoc = false;
    let fileName = '';
    let fileUrl = '';
    let textMsg = content;
    if (content.startsWith('[ATTACHMENT|')) {
      const closingBracket = content.indexOf(']');
      if (closingBracket !== -1) {
        const meta = content.substring(12, closingBracket);
        textMsg = content.substring(closingBracket + 1).trim();
        const parts = meta.split('|');
        isImage = parts[0] === 'IMG';
        isDoc = parts[0] === 'DOC';
        if (parts.length >= 3) {
          fileName = parts[1];
          fileUrl = parts.slice(2).join('|'); 
        }
      }
    } else if (content.startsWith('[PLIK:')) {
      const cleanContent = content.substring(content.indexOf(']') + 1).trim();
      return <span style={{ whiteSpace: 'pre-wrap' }}>{cleanContent}</span>;
    }

    if (isImage) {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {fileUrl ? (
            <img 
              src={fileUrl} 
              alt={fileName} 
              onClick={(e) => { e.stopPropagation(); setLightboxData({ type: 'IMG', name: fileName, url: fileUrl }); }} 
              style={{ width: '100%', maxWidth: '300px', objectFit: 'contain', borderRadius: '8px', cursor: 'pointer', border: '1px solid rgba(255,255,255,0.1)' }} 
            />
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(0,0,0,0.2)', padding: '10px 14px', borderRadius: '8px' }}>
               <span style={{ fontSize: '20px' }}>🖼️</span>
               <span style={{ fontSize: '13px', fontStyle: 'italic', color: '#cbd5e1' }}>Stary załącznik niedostępny</span>
            </div>
          )}
          {textMsg && <span style={{ whiteSpace: 'pre-wrap', marginTop: '4px' }}>{textMsg}</span>}
        </div>
      );
    }
    if (isDoc) {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div 
            onClick={(e) => openDocumentInNewTab(e, fileUrl, fileName)}
            style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'rgba(0,0,0,0.25)', padding: '10px 14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer', transition: 'background 0.2s' }}
            onMouseEnter={(e)=> (e.currentTarget.style.background='rgba(0,0,0,0.4)')}
            onMouseLeave={(e)=> (e.currentTarget.style.background='rgba(0,0,0,0.25)')}
          >
            <span style={{ color: '#a78bfa', display: 'flex' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
            </span> 
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '13px', wordBreak: 'break-all', fontWeight: '600', color: '#f8fafc' }}>{fileName}</span>
              <span style={{ fontSize: '10px', color: '#94a3b8' }}>Kliknij, aby otworzyć dokument</span>
            </div>
          </div>
          {textMsg && <span style={{ whiteSpace: 'pre-wrap' }}>{textMsg}</span>}
        </div>
      );
    }
    return <span style={{ whiteSpace: 'pre-wrap' }}>{content}</span>;
  };

  const renderLightbox = () => {
    if (!lightboxData || lightboxData.type !== 'IMG') return null;
    const closeLightbox = () => { setLightboxData(null); setLightboxError(false); };
    return (
      <div onClick={closeLightbox} style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0, 0, 0, 0.85)', backdropFilter: 'blur(5px)', animation: 'scaleIn 0.2s ease-out' }}>
        <div onClick={e => e.stopPropagation()} style={{ position: 'relative', width: '90vw', maxWidth: '800px', maxHeight: '90vh', background: '#1e293b', borderRadius: '16px', padding: '15px', border: '1px solid #334155', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)', boxSizing: 'border-box' }}>
          <button onClick={closeLightbox} style={{ position: 'absolute', top: '10px', right: '10px', background: '#ef4444', color: '#fff', border: 'none', borderRadius: '50%', width: '36px', height: '36px', cursor: 'pointer', fontWeight: 'bold', boxShadow: '0 4px 6px rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10 }}>✕</button>
          {lightboxData.url && !lightboxError ? (
            <img 
              src={lightboxData.url} 
              alt={lightboxData.name || 'Zdjecie'} 
              style={{ maxWidth: '100%', maxHeight: 'calc(90vh - 60px)', objectFit: 'contain', borderRadius: '8px' }} 
              onError={() => setLightboxError(true)} 
            />
          ) : (
            <div style={{ textAlign: 'center', padding: '40px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <span style={{ fontSize: '48px', marginBottom: '16px' }}>🖼️</span>
              <h3 style={{ color: '#f8fafc', margin: '0 0 16px 0', wordBreak: 'break-all' }}>{lightboxData.name || 'Plik'}</h3>
              <p style={{ color: '#ef4444', fontSize: '13px', maxWidth: '300px', margin: 0 }}>Nie udało się załadować podglądu pliku. Został uszkodzony w pamięci przeglądarki.</p>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.75)', zIndex: 1000,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      backdropFilter: 'blur(5px)', padding: '20px'
    }}>
      <style>{`
        @keyframes scaleIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
        @keyframes slideUpMenu { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes msgPop { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes slideUpAttach { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .chat-area {
          background-color: #0f172a;
          background-image: linear-gradient(rgba(56, 189, 248, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(56, 189, 248, 0.05) 1px, transparent 1px);
          background-size: 20px 20px;
        }
        .chat-scroll::-webkit-scrollbar { width: 6px; }
        .chat-scroll::-webkit-scrollbar-track { background: transparent; }
        .chat-scroll::-webkit-scrollbar-thumb { background: #334155; border-radius: 4px; }
        .msg-bubble { transition: filter 0.2s; animation: msgPop 0.2s ease-out; }
        .msg-bubble:hover { filter: brightness(1.1); }
        .menu-btn { transition: background 0.15s; }
        .menu-btn:hover { background: #334155 !important; }
        .menu-btn.delete-btn:hover { background: rgba(239, 68, 68, 0.15) !important; color: #ef4444 !important; }
        .attach-btn { transition: transform 0.2s, color 0.2s; }
        .attach-btn:hover { transform: scale(1.15) rotate(-10deg); color: #38bdf8 !important; }
        @keyframes pulseSend {
          0% { box-shadow: 0 0 0 0 rgba(14, 165, 233, 0.6); }
          70% { box-shadow: 0 0 0 10px rgba(14, 165, 233, 0); }
          100% { box-shadow: 0 0 0 0 rgba(14, 165, 233, 0); }
        }
        .send-btn { transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1); }
        .send-btn.active { background: #0ea5e9; color: #fff; animation: pulseSend 1.5s infinite; }
        .send-btn.active:hover { transform: scale(1.05); }
        .send-icon { transition: transform 0.3s ease; }
        .send-btn.active:hover .send-icon { transform: translate(3px, -3px); }
      `}</style>
      {renderLightbox()}
      {selectedMsg && (
        <div onClick={() => setSelectedMsg(null)} style={{ position: 'fixed', inset: 0, zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.5)' }}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: '#1e293b', borderRadius: '12px', padding: '8px', width: '260px', border: '1px solid #334155', animation: 'slideUpMenu 0.2s', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.5)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <button onClick={handleCopy} className="menu-btn" style={{ width: '100%', padding: '12px 16px', background: 'transparent', border: 'none', color: '#f8fafc', textAlign: 'left', fontSize: '14px', cursor: 'pointer', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
              Kopiuj tekst
            </button>
            {selectedMsg.sender_id === currentUserId && (
              <>
                <button onClick={handleEdit} className="menu-btn" style={{ width: '100%', padding: '12px 16px', background: 'transparent', border: 'none', color: '#38bdf8', textAlign: 'left', fontSize: '14px', cursor: 'pointer', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                  Edytuj wiadomość
                </button>
                <div style={{ height: '1px', background: '#334155', margin: '4px 0' }}></div>
                <button onClick={handleDelete} className="menu-btn delete-btn" style={{ width: '100%', padding: '12px 16px', background: 'transparent', border: 'none', color: '#f87171', textAlign: 'left', fontSize: '14px', cursor: 'pointer', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                  Usuń wiadomość
                </button>
              </>
            )}
          </div>
        </div>
      )}
      <div style={{ background: '#1e293b', width: '100%', maxWidth: '650px', height: '85vh', borderRadius: '16px', border: '1px solid #334155', display: 'flex', flexDirection: 'column', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)', animation: 'scaleIn 0.2s ease-out', overflow: 'hidden' }}>
        <div style={{ padding: '15px 20px', borderBottom: '1px solid #334155', background: '#1e293b', display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 10 }}>
          {loading ? (
            <div style={{ color: '#94a3b8' }}>Wczytywanie...</div>
          ) : (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                <h3 style={{ margin: 0, color: '#f8fafc', fontSize: '16px' }}>{ticketData?.subject}</h3>
              </div>
              <div style={{ color: '#38bdf8', fontSize: '13px', fontWeight: '500' }}>
                {ticketData?.asset_name ? `Dotyczy: ${ticketData.asset_name}` : 'Dotyczy ogólnego problemu'}
              </div>
            </div>
          )}
          <button onClick={onClose} style={{ background: '#334155', borderRadius: '50%', width: '32px', height: '32px', border: 'none', color: '#cbd5e1', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.2s' }} onMouseEnter={(e)=>e.target.style.background='#475569'} onMouseLeave={(e)=>e.target.style.background='#334155'}>✕</button>
        </div>
        <div className="chat-scroll chat-area" style={{ flex: 1, padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '15px' }}>
          {loading ? (
            <div style={{ textAlign: 'center', color: '#94a3b8', marginTop: '20px' }}>Ładowanie historii...</div>
          ) : ticketData?.messages?.length > 0 ? (
            ticketData.messages.map((msg) => {
              const isMine = msg.sender_id === currentUserId;
              return (
                <div key={msg.id} style={{ display: 'flex', flexDirection: 'column', alignItems: isMine ? 'flex-end' : 'flex-start' }}>
                  {/* TUTAJ ZMIENIONO KOLORY TŁA I TEKSTU DLA DYMKÓW CZATU */}
                  <div onClick={() => setSelectedMsg(msg)} className="msg-bubble" style={{ maxWidth: '75%', padding: '10px 14px', borderRadius: isMine ? '16px 16px 4px 16px' : '16px 16px 16px 4px', background: isMine ? '#38bdf8' : '#334155', border: isMine ? 'none' : '1px solid #475569', color: isMine ? '#0f172a' : '#f8fafc', fontWeight: isMine ? '500' : '400', fontSize: '14px', lineHeight: '1.4', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.2)' }}>
                    {renderMessageContent(msg.content)}
                  </div>
                  <div style={{ fontSize: '11px', color: '#64748b', marginTop: '4px', display: 'flex', gap: '8px' }}>
                    {!isMine && <strong>{msg.sender_name}</strong>}
                    <span>{formatDateTime(msg.createdAt)}</span>
                  </div>
                </div>
              );
            })
          ) : (
            <div style={{ textAlign: 'center', color: '#64748b', margin: 'auto', background: 'rgba(30, 41, 59, 0.8)', padding: '10px 20px', borderRadius: '20px' }}>Brak wiadomości. Rozpocznij konwersację.</div>
          )}
          <div ref={messagesEndRef} />
        </div>
        <div style={{ borderTop: '1px solid #334155', background: '#1e293b', display: 'flex', flexDirection: 'column' }}>
          {editingMsgId && (
            <div style={{ background: '#0f172a', padding: '8px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #334155' }}>
              <span style={{ color: '#38bdf8', fontSize: '12px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '6px' }}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>Edytujesz wiadomość</span>
              <button onClick={cancelEdit} style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '12px' }}>Anuluj</button>
            </div>
          )}
          {attachedFile && (
            <div style={{ background: '#0f172a', padding: '12px 20px', borderBottom: '1px solid #334155', display: 'flex', alignItems: 'center', justifyContent: 'space-between', animation: 'slideUpAttach 0.3s cubic-bezier(0.16, 1, 0.3, 1)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: '#38bdf8', fontSize: '13px', fontWeight: '500' }}>    
                {attachedFile.isImage && attachedFile.previewUrl ? (
                  <img src={attachedFile.previewUrl} alt="preview" style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '6px', border: '1px solid #334155' }} />
                ) : (
                  <div style={{ width: '40px', height: '40px', background: '#1e293b', borderRadius: '6px', border: '1px solid #334155', display: 'flex', alignItems: 'center', justifyContent: 'center', color: attachedFile.isImage ? '#38bdf8' : '#a78bfa' }}>
                    {attachedFile.isImage ? (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>
                    ) : (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                    )}
                  </div>
                )}
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ color: '#f8fafc', fontWeight: 'bold' }}>Gotowe do wysłania</span>
                  <span style={{ color: '#94a3b8', fontSize: '11px', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{attachedFile.name}</span>
                </div>
              </div>
              <button onClick={() => setAttachedFile(null)} style={{ background: 'rgba(239, 68, 68, 0.1)', border: 'none', color: '#f87171', cursor: 'pointer', fontSize: '16px', fontWeight: 'bold', width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.2s' }} onMouseEnter={(e)=>e.currentTarget.style.background='rgba(239, 68, 68, 0.2)'} onMouseLeave={(e)=>e.currentTarget.style.background='rgba(239, 68, 68, 0.1)'}>✕</button>
            </div>
          )}
          <input type="file" ref={fileInputRef} onChange={handleFileChange} style={{ display: 'none' }} />
          <form onSubmit={handleSendMessage} style={{ display: 'flex', gap: '12px', padding: '15px 20px', alignItems: 'center' }}>
            <button type="button" onClick={handleAttachmentClick} className="attach-btn" style={{ background: 'transparent', border: 'none', color: attachedFile ? '#38bdf8' : '#94a3b8', cursor: 'pointer', padding: '8px', display: 'flex', alignItems: 'center' }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"></path></svg>
            </button>
            <input type="text" placeholder="Napisz wiadomość..." value={newMessage} onChange={(e) => setNewMessage(e.target.value)} style={{ flex: 1, padding: '12px 18px', borderRadius: '24px', background: '#0f172a', border: '1px solid #334155', color: '#f8fafc', fontSize: '14px', outline: 'none' }} />
            <button type="submit" disabled={sending || (!newMessage.trim() && !attachedFile)} className={`send-btn ${newMessage.trim() || attachedFile ? 'active' : ''}`} style={{ width: '42px', height: '42px', borderRadius: '50%', background: '#334155', color: '#94a3b8', border: 'none', cursor: (newMessage.trim() || attachedFile) ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {sending ? (
                <span style={{ fontSize: '10px' }}>...</span>
              ) : (
                <svg className="send-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginLeft: '-2px', marginTop: '2px' }}>
                  <line x1="22" y1="2" x2="11" y2="13"></line>
                  <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                </svg>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}