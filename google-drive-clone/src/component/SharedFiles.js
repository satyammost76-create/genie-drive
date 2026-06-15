

import React, { useEffect, useState } from "react";
import FileCard from "./FileCard";
import api from "../api";

const SharedFiles = () => {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSharedFiles();
  }, []);

  const fetchSharedFiles = async () => {
    try {
      setLoading(true);
      const res = await api.get("/api/files/shared");
      setFiles(res.data || []);
    } catch (err) {
      console.error(err);
      setFiles([]);
    } finally {
      setLoading(false);
    }
  };

 
  const handleDownload = async (id, fileName) => {
    try {
      const res = await api.get(`/api/files/download/${id}`, {
        responseType: "blob",
      });

      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName || "file";
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (e) {
      alert("Download failed ");
    }
  };

  if (loading) {
    return (
      <div style={{ padding: "12px 20px", marginTop: "-20px" }}>
        <h2 style={{ marginBottom: "6px" }}>👥 Shared with me</h2>
        <p>Loading shared files...</p>
      </div>
    );
  }

  return (
    // 🔽 yahin se section upar aayega
    <div style={{ padding: "12px 20px", marginTop: "-30px" }}>
      <h2 style={{ marginBottom: "4px" }}>👥 Shared with me</h2>

      <p style={{ color: "#888", marginBottom: "14px" }}>
        Files others have shared with you (view only)
      </p>

      {files.length === 0 ? (
        <p>No shared files found</p>
      ) : (
        <div className="files-grid" style={{ marginTop: "10px" }}>
          {files.map((file) => (
            <FileCard
              key={file.id}
              file={file}
              activeTab="shared"
              onDownload={handleDownload}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default SharedFiles;
