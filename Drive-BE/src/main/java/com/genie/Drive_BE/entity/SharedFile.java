package com.genie.Drive_BE.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "shared_file")
public class SharedFile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    //  ORIGINAL FILE ID (OLD & STABLE)
    @Column(name = "file_id", nullable = false)
    private Long fileId;

    //  File owner
    @Column(nullable = false)
    private String ownerEmail;

    // Receiver
    @Column(nullable = false)
    private String sharedWithEmail;

    //  Permission
    @Column(nullable = false)
    private String permission;

    public SharedFile() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getFileId() { return fileId; }
    public void setFileId(Long fileId) { this.fileId = fileId; }

    public String getOwnerEmail() { return ownerEmail; }
    public void setOwnerEmail(String ownerEmail) { this.ownerEmail = ownerEmail; }

    public String getSharedWithEmail() { return sharedWithEmail; }
    public void setSharedWithEmail(String sharedWithEmail) { this.sharedWithEmail = sharedWithEmail; }

    public String getPermission() { return permission; }
    public void setPermission(String permission) { this.permission = permission; }
}
