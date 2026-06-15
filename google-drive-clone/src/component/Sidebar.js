import React, { useRef, useState, useEffect } from "react";
import "./Sidebar.css";
import PaymentButton from "../PaymentButton"; 

function Sidebar({
  onFileSelect,
  fetchView,
  onDropOnStarred,
  activeTab,
  userPlan, 
  userEmail,
  filesCount // 👈 Ye naya prop add karo parent (Dashboard) se
}) {
  const imageInputRef = useRef(null);
  const docInputRef = useRef(null);
  const videoInputRef = useRef(null);
  const folderInputRef = useRef(null);
  const newMenuRef = useRef(null);

  const [showNewMenu, setShowNewMenu] = useState(false);
  const [isStarHover, setIsStarHover] = useState(false);

  // Dynamic Storage Calculation
  const currentCount = filesCount || 0;
  const isPremium = userPlan === 'PREMIUM';
  // Agar free hai toh (count/3)*100, agar premium hai toh fixed 10% (looking clean)
  const storageWidth = isPremium ? "10%" : `${Math.min((currentCount / 3) * 100, 100)}%`;

  useEffect(() => {
    const close = (e) => {
      if (newMenuRef.current && !newMenuRef.current.contains(e.target)) {
        setShowNewMenu(false);
      }
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const handleDragOver = (e) => {
    if (activeTab === "shared" || activeTab === "trash") return;
    e.preventDefault();
    setIsStarHover(true);
  };

  const handleDragLeave = () => setIsStarHover(false);

  const handleDrop = (e) => {
    if (activeTab === "shared" || activeTab === "trash") return;
    e.preventDefault();
    setIsStarHover(false);
    const fileId = e.dataTransfer.getData("fileId");
    if (fileId && onDropOnStarred) {
      onDropOnStarred(Number(fileId));
    }
  };

  const handleFiles = (files) => {
    Array.from(files).forEach((file) => onFileSelect(file));
    setShowNewMenu(false);
  };

  return (
    <div className="sidebar">
      {/* 👑 PLAN BADGE */}
      <div className={`plan-badge ${isPremium ? 'premium' : 'free'}`}>
        {isPremium ? '✨ Premium Member' : '🆓 Free Plan'}
      </div>

      {activeTab !== "shared" && activeTab !== "trash" && (
        <div className="new-wrapper" ref={newMenuRef}>
          <button className="new-btn" onClick={() => setShowNewMenu(!showNewMenu)}>
            + New
          </button>
          {showNewMenu && (
            <div className="new-menu">
              <div onClick={() => imageInputRef.current.click()}>🖼️ Upload Photos</div>
              <div onClick={() => docInputRef.current.click()}>📄 Upload Docs</div>
              <div onClick={() => videoInputRef.current.click()}>🎥 Upload Videos</div>
              <div onClick={() => folderInputRef.current.click()}>📁 Upload Folder</div>
            </div>
          )}
        </div>
      )}

      {/* Hidden Inputs */}
      <input ref={imageInputRef} type="file" accept="image/*" multiple hidden onChange={(e) => { handleFiles(e.target.files); e.target.value = null; }} />
      <input ref={docInputRef} type="file" accept=".pdf,.doc,.docx,.txt" multiple hidden onChange={(e) => { handleFiles(e.target.files); e.target.value = null; }} />
      <input ref={videoInputRef} type="file" accept="video/*" multiple hidden onChange={(e) => { handleFiles(e.target.files); e.target.value = null; }} />
      <input ref={folderInputRef} type="file" webkitdirectory="true" hidden onChange={(e) => { handleFiles(e.target.files); e.target.value = null; }} />

      <ul>
        <li className={`sidebar-item ${activeTab === "home" ? "active" : ""}`} onClick={() => fetchView("home")}>🏠 Home</li>
        <li className={`sidebar-item ${activeTab === "mydrive" ? "active" : ""}`} onClick={() => fetchView("mydrive")}>📁 My Drive</li>
        <li className={`sidebar-item ${activeTab === "recent" ? "active" : ""}`} onClick={() => fetchView("recent")}>🕒 Recent</li>
        <li className={`sidebar-item ${activeTab === "shared" ? "active" : ""}`} onClick={() => fetchView("shared")}>👥 Shared</li>
        <li className={`sidebar-item ${activeTab === "starred" ? "active" : ""} ${isStarHover ? "drag-hover" : ""}`} onClick={() => fetchView("starred")} onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}>⭐ Starred</li>
        <li className={`sidebar-item ${activeTab === "trash" ? "active" : ""}`} onClick={() => fetchView("trash")}>🗑️ Trash</li>
      </ul>

      <div className="sidebar-bottom">
        <div className="storage">
          <p>Storage</p>
          <div className="bar">
            {/* 🔥 Dynamic Width logic */}
            <div 
                className={`used ${currentCount >= 3 && !isPremium ? "full" : ""}`} 
                style={{ width: storageWidth }} 
            />
          </div>
          <span>
            {isPremium ? 'Unlimited Access' : `${currentCount} of 3 files used`}
          </span>
        </div>

        {!isPremium && (
          <div className="upgrade-box">
            <p>Running out of space?</p>
            <PaymentButton 
              userEmail={userEmail} 
              onTransactionSuccess={() => {
                alert("Payment Success! Refreshing...");
                window.location.reload();
              }} 
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default Sidebar;