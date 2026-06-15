package com.genie.Drive_BE.entity;

import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "files",
        indexes = {
                @Index(name = "idx_owner_email", columnList = "ownerEmail"),
                @Index(name = "idx_parent_folder", columnList = "parentFolderId")
        }
)
public class FileEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // FILE INFO
    @Column(nullable = false)
    private String name;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String path;

    @Column(nullable = false)
    private Long size;

    private String type;

    // FOLDER STRUCTURE
    private Long parentFolderId;   // null = root

    // CREATED AT (AUTO)
    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    //  DOWNLOAD INFO
    private Integer downloadCount = 0;
    private LocalDateTime lastDownloadedAt;

    // OWNER
    @Column(nullable = false)
    private String ownerEmail;

    // 🗑 TRASH
    @Column(nullable = false)
    private boolean isDeleted = false;

    //  STARRED
    @Column(nullable = false)
    private boolean isStarred = false;

    public FileEntity() {}

    /* ===== GETTERS & SETTERS ===== */

    public Long getId() { return id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getPath() { return path; }
    public void setPath(String path) { this.path = path; }

    public Long getSize() { return size; }
    public void setSize(Long size) { this.size = size; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public Long getParentFolderId() { return parentFolderId; }
    public void setParentFolderId(Long parentFolderId) {
        this.parentFolderId = parentFolderId;
    }

    public LocalDateTime getCreatedAt() { return createdAt; }

    public Integer getDownloadCount() { return downloadCount; }
    public void setDownloadCount(Integer downloadCount) {
        this.downloadCount = downloadCount;
    }

    public LocalDateTime getLastDownloadedAt() { return lastDownloadedAt; }
    public void setLastDownloadedAt(LocalDateTime lastDownloadedAt) {
        this.lastDownloadedAt = lastDownloadedAt;
    }

    public String getOwnerEmail() { return ownerEmail; }
    public void setOwnerEmail(String ownerEmail) {
        this.ownerEmail = ownerEmail;
    }

    public boolean isDeleted() { return isDeleted; }
    public void setDeleted(boolean deleted) {
        isDeleted = deleted;
    }

    public boolean isStarred() { return isStarred; }
    public void setStarred(boolean starred) {
        isStarred = starred;
    }
}
