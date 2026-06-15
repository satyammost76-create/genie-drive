import React, { useState, useEffect, useCallback } from "react";
import Sidebar from "./component/Sidebar";
import Header from "./component/Header";
import FileCard from "./component/FileCard";
import CommandPalette from "./component/CommandPalette";
import "./DriveApp.css";
import api from "./api";

function DriveApp({ darkMode, setDarkMode }) {
  const [files, setFiles] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("home");
  const [loading, setLoading] = useState(false);
  
  /* ===== 💎 PREMIUM STATES ===== */
  const [userPlan, setUserPlan] = useState("FREE"); 
  const [userEmail, setUserEmail] = useState(localStorage.getItem("email") || "");

  /* ===== 📤 SHARE MODAL STATES ===== */
  const [showShareModal, setShowShareModal] = useState(false);
  const [emailToShare, setEmailToShare] = useState("");
  const [selectedFileId, setSelectedFileId] = useState(null);

  /* 👤 Fetch Plan Status from Backend */
  const fetchUserStatus = useCallback(async () => {
    try {
      const res = await api.get("/api/files/status"); 
      if (res.data && res.data.plan) {
        setUserPlan(res.data.plan.toUpperCase());
        setUserEmail(res.data.email);
      }
    } catch (err) {
      console.error("User status fetch error:", err);
    }
  }, []);

  /* 📂 Fetch Files */
  const fetchFiles = useCallback(async (tabName = "home") => {
    try {
      setLoading(true);
      setActiveTab(tabName);
      if (tabName === "shared") {
        const res = await api.get("/api/files/shared"); // Shared files ka sahi endpoint
        setFiles(res.data || []);
        return;
      }
      let endpoint = (tabName === "home" || tabName === "mydrive") ? "home" : tabName;
      const res = await api.get(`/api/files/${endpoint}`);
      setFiles(res.data || []);
    } catch (err) {
      console.error("Fetch error:", err);
      setFiles([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFiles("home");
    fetchUserStatus(); 
  }, [fetchFiles, fetchUserStatus]);

  /* 📤 Upload Logic */
  const handleUploadFromSidebar = async (file) => {
    if (userPlan !== "PREMIUM" && files.length >= 3) {
      alert("⚠️ Free Limit Reached! 3 files allowed. Upgrade to PRO! 💎");
      return; 
    }
    const formData = new FormData();
    formData.append("file", file);
    try {
      setLoading(true);
      await api.post("/api/files/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      fetchFiles(activeTab);
      fetchUserStatus(); 
    } catch (err) {
      alert("Upload failed ❌");
    } finally {
      setLoading(false);
    }
  };

  /* 📤 Share Logic */
  const handleShareSubmit = async () => {
    if (!emailToShare) return alert("Enter email!");
    try {
      await api.post("/api/share-action/share", {
        fileId: selectedFileId,
        sharedWithEmail: emailToShare,
        permission: "READ",
      });
      setShowShareModal(false);
      setEmailToShare("");
      alert("File shared successfully! ✅");
    } catch (err) {
      alert("Sharing failed ❌");
    }
  };

  const handleDownload = async (id, fileName) => {
    try {
      const res = await api.get(`/api/files/download/${id}`, { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName || "file";
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch { alert("Download failed ❌"); }
  };

  const handleToggleStar = async (id) => {
    await api.put(`/api/files/star/${id}`);
    fetchFiles(activeTab);
  };

  const handleDelete = async (id) => {
    if (activeTab === "trash") {
      await api.delete(`/api/files/delete-forever/${id}`);
      fetchFiles("trash");
    } else {
      await api.put(`/api/files/trash/${id}`);
      fetchFiles(activeTab);
    }
  };

  const handleRestore = async (id) => {
    await api.put(`/api/files/restore/${id}`);
    fetchFiles("trash");
  };

  const filteredFiles = files.filter((f) =>
    f.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className={`main-layout ${darkMode ? "dark" : ""}`}>
      <Sidebar
        onFileSelect={handleUploadFromSidebar}
        fetchView={fetchFiles}
        activeTab={activeTab}
        userPlan={userPlan}
        userEmail={userEmail}
        filesCount={files.length} 
      />

      <div className="content-area">
        <Header onSearch={setSearchTerm} />

        {/* 📤 SHARE MODAL - Ye missing tha */}
        {showShareModal && (
          <div className="share-modal-overlay">
            <div className="share-modal">
              <h3>Share File 📤</h3>
              <input
                type="email"
                placeholder="Recipient email"
                value={emailToShare}
                onChange={(e) => setEmailToShare(e.target.value)}
              />
              <div className="modal-btns">
                <button onClick={() => setShowShareModal(false)}>Cancel</button>
                <button className="send-btn" onClick={handleShareSubmit}>Send</button>
              </div>
            </div>
          </div>
        )}

        <div className="header-actions">
          <div className="title-section">
            <h2>{activeTab.toUpperCase()}</h2>
            {userPlan === 'PREMIUM' && <span className="premium-label">✨ PRO MEMBER</span>}
          </div>
          <button onClick={() => setDarkMode(!darkMode)} className="theme-toggle">
            {darkMode ? "☀ Light" : "🌙 Dark"}
          </button>
        </div>

        <div className="files-grid">
          {loading ? (
            <p>Loading...</p>
          ) : filteredFiles.length > 0 ? (
            filteredFiles.map((file) => (
              <FileCard
                key={file.id}
                file={file}
                activeTab={activeTab}
                onDownload={() => handleDownload(file.id, file.name)}
                onDelete={() => handleDelete(file.id)}
                onRestore={() => handleRestore(file.id)}
                onToggleStar={() => handleToggleStar(file.id)}
                onShare={(id) => {
                  setSelectedFileId(id);
                  setShowShareModal(true);
                }}
              />
            ))
          ) : (
            <p className="no-files">No files found</p>
          )}
        </div>
      </div>

      <CommandPalette
        onGoHome={() => fetchFiles("home")}
        onGoMyDrive={() => fetchFiles("mydrive")}
        onGoRecent={() => fetchFiles("recent")}
        onGoShared={() => fetchFiles("shared")}
        onGoStarred={() => fetchFiles("starred")}
        onGoTrash={() => fetchFiles("trash")}
        onToggleTheme={() => setDarkMode(!darkMode)}
      />
    </div>
  );
}

export default DriveApp;