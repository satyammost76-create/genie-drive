
import React, { useState, useCallback } from "react";
import "./FileCard.css";

const FileCard = ({
  file,
  onDownload,
  onDelete,
  onRestore,
  onToggleStar,
  onShare,
  activeTab,
}) => {
  const [showConfirm, setShowConfirm] = useState(false);

  const isTrash = activeTab === "trash";
  const isShared = activeTab === "shared";

  /* ===============================
     TIME FORMAT
  ================================ */
  const formatTimeAgo = useCallback((dateString) => {
    const now = new Date();
    const uploadedAt = new Date(dateString);
    const diff = Math.floor((now - uploadedAt) / 1000);

    if (diff < 60) return "Just now";
    const mins = Math.floor(diff / 60);
    if (mins < 60) return `${mins} min ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs} hr ago`;
    if (hrs < 48) return "Yesterday";
    return uploadedAt.toLocaleDateString();
  }, []);

  /* ===============================
     FILE ICON
  ================================ */
  const getFileIcon = (name) => {
    const ext = name.split(".").pop().toLowerCase();
    const icons = {
      pdf: "https://cdn-icons-png.flaticon.com/512/337/337946.png",
      doc: "https://cdn-icons-png.flaticon.com/512/337/337932.png",
      jpg: "https://cdn-icons-png.flaticon.com/512/337/337940.png",
      png: "https://cdn-icons-png.flaticon.com/512/337/337940.png",
      mp3: "https://cdn-icons-png.flaticon.com/512/337/337953.png",
      txt: "https://cdn-icons-png.flaticon.com/512/337/337956.png",
    };
    return (
      icons[ext] ||
      "https://cdn-icons-png.flaticon.com/512/337/337947.png"
    );
  };

  /* ===============================
     CARD CLICK
  ================================ */
  const handleCardClick = (e) => {
    if (e.target.closest("button")) return;
    if (isShared) {
      onDownload(file.id, file.name);
    }
  };

  /* ===============================
     DRAG START
  ================================ */
  const handleDragStart = (e) => {
    if (isTrash || isShared) return;
    e.dataTransfer.setData("fileId", file.id);
  };

  return (
    <>
      <div
        className={`file-card ${isTrash ? "in-trash" : ""}`}
        draggable={!isTrash && !isShared}
        onDragStart={handleDragStart}
        onClick={handleCardClick}
      >
        {/* ⭐ STAR */}
        {!isTrash && !isShared && (
          <button
            className={`star-btn ${file.starred ? "is-starred" : ""}`}
            title="Star"
            onClick={(e) => {
              e.stopPropagation();
              onToggleStar(file.id);
            }}
          >
            {file.starred ? "★" : "☆"}
          </button>
        )}

        {/* ICON */}
        <img src={getFileIcon(file.name)} alt="file" />

        {/* INFO */}
        <p className="file-name" title={file.name}>
          {file.name}
        </p>

        <div className="file-meta">
          <span className="file-size">
            {(file.size / 1024).toFixed(1)} KB
          </span>
          <span className="file-time">
            • {formatTimeAgo(file.createdAt)}
          </span>
        </div>

        {/* SHARED INFO */}
        {isShared && (
          <div className="shared-info">
            🔒 View only <br />
            <small>{file.sharedByEmail || "Unknown"}</small>
          </div>
        )}

        {/* ACTIONS */}
        <div className="file-actions">
          {isTrash ? (
            <>
              <button
                className="restore-btn"
                title="Restore"
                onClick={() => onRestore(file.id)}
              >
                ♻
              </button>

              <button
                className="delete-btn hard-delete"
                title="Delete permanently"
                onClick={() => setShowConfirm(true)}
              >
                ❌
              </button>
            </>
          ) : (
            <>
              <button
                className="download-btn"
                title="Download"
                onClick={(e) => {
                  e.stopPropagation();
                  onDownload(file.id, file.name);
                }}
              >
                ⬇
              </button>

              {!isShared && (
                <button
                  className="share-btn"
                  title="Share"
                  onClick={(e) => {
                    e.stopPropagation();
                    onShare(file.id);
                  }}
                >
                  📤
                </button>
              )}

              {!isShared && (
                <button
                  className="delete-btn"
                  title="Move to trash"
                  onClick={() => onDelete(file.id)}
                >
                  🗑
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* CONFIRM MODAL */}
      {showConfirm && (
        <div className="confirm-overlay">
          <div className="confirm-box">
            <h3>Delete permanently?</h3>
            <p>This action cannot be undone.</p>

            <div className="confirm-actions">
              <button onClick={() => setShowConfirm(false)}>
                Cancel
              </button>
              <button
                className="danger"
                onClick={() => {
                  onDelete(file.id);
                  setShowConfirm(false);
                }}
              >
                Delete forever
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default FileCard;
