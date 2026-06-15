package com.genie.Drive_BE.services;

import com.genie.Drive_BE.entity.FileEntity;
import com.genie.Drive_BE.entity.User;
import com.genie.Drive_BE.repo.FileRepository;
import com.genie.Drive_BE.repo.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class FileServiceStorage {

    @Value("${file.upload-dir}")
    private String uploadDir;

    private final FileRepository repo;
    private final UserRepository userRepo;

    // =========================
    //  UPLOAD FILE
    // =========================
    public String saveFile(MultipartFile file, Long parentId, String email) throws IOException {

        if (email == null || email.isBlank()) {
            throw new RuntimeException("Unauthorized: email missing from JWT");
        }

        Files.createDirectories(Paths.get(uploadDir));
        Path path = Paths.get(uploadDir, file.getOriginalFilename());
        Files.copy(file.getInputStream(), path, StandardCopyOption.REPLACE_EXISTING);

        FileEntity fe = new FileEntity();
        fe.setName(file.getOriginalFilename());
        fe.setPath(path.toString());
        fe.setSize(file.getSize());
        fe.setType(file.getContentType());
        fe.setParentFolderId(parentId);
        fe.setOwnerEmail(email);

        fe.setDeleted(false);
        fe.setStarred(false);
        fe.setDownloadCount(0);

        //  DO NOT set createdAt (Hibernate handles it)

        repo.save(fe);
        return "Uploaded";
    }

    // =========================
    //  SHARED WITH ME
    // =========================
    public List<FileEntity> getSharedFiles(String email) {
        return repo.findFilesSharedWithMe(email);
    }

    // =========================
    // 🏠 HOME FILES
    // =========================
    public List<FileEntity> getHomeFiles(String email) {
        return repo.findByOwnerEmailAndIsDeletedFalseOrderByCreatedAtAsc(email);
    }

    // =========================
    //  RECENT FILES
    // =========================
    public List<FileEntity> getRecentFiles(String email) {
        return repo.findByOwnerEmailAndIsDeletedFalseOrderByCreatedAtDesc(email)
                .stream()
                .limit(5)
                .toList();
    }

    // =========================
    //  STARRED FILES
    // =========================
    public List<FileEntity> getStarredFiles(String email) {
        return repo.findByOwnerEmailAndIsStarredTrueAndIsDeletedFalse(email);
    }

    // =========================
    // 🗑 TRASH FILES
    // =========================
    public List<FileEntity> getTrashedFiles(String email) {
        return repo.findByOwnerEmailAndIsDeletedTrue(email);
    }

    // =========================
    //  TOGGLE STAR
    // =========================
    public void toggleStar(Long id, String email) {
        FileEntity f = getFileById(id, email);
        f.setStarred(!f.isStarred());
        repo.save(f);
    }

    // =========================
    // 🗑 MOVE TO TRASH
    // =========================
    public void moveToTrash(Long id, String email) {
        FileEntity f = getFileById(id, email);
        f.setDeleted(true);
        repo.save(f);
    }

    // =========================
    //  RESTORE FILE
    // =========================
    public void restore(Long id, String email) {
        FileEntity f = getFileById(id, email);
        f.setDeleted(false);
        repo.save(f);
    }

    // =========================
    //  DELETE FOREVER
    // =========================
    public void deleteForever(Long id, String email) {

        FileEntity f = getFileById(id, email);

        try {
            Files.deleteIfExists(Paths.get(f.getPath()));
        } catch (IOException ignored) {}

        repo.delete(f);
    }

    // =========================
    // 📥 DOWNLOAD COUNT
    // =========================
    public void incrementDownloadCount(Long id, String email) {

        FileEntity f = getFileById(id, email);

        if (f.getDownloadCount() == null) {
            f.setDownloadCount(0);
        }

        f.setDownloadCount(f.getDownloadCount() + 1);
        f.setLastDownloadedAt(LocalDateTime.now());

        repo.save(f);
    }

    // =========================
    // 🔍 GET FILE (OWNER + SHARED)
    // =========================
    public FileEntity getFileById(Long id, String email) {

        FileEntity f = repo.findById(id)
                .orElseThrow(() -> new RuntimeException("File not found"));

        if (email.equals(f.getOwnerEmail())) {
            return f;
        }

        boolean shared = repo.findFilesSharedWithMe(email)
                .stream()
                .anyMatch(file -> file.getId().equals(id));

        if (!shared) {
            throw new RuntimeException("Access Denied");
        }

        return f;
    }


    //  USER ID BY EMAIL

    public Long getUserIdByEmail(String email) {
        User user = userRepo.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return user.getId();
    }


    //  FILE FOR SHARING

    public FileEntity getFileForShare(Long fileId, String ownerEmail) {

        FileEntity f = repo.findById(fileId)
                .orElseThrow(() -> new RuntimeException("File not found"));

        if (!ownerEmail.equals(f.getOwnerEmail())) {
            throw new RuntimeException("Only owner can share this file");
        }

        return f;
    }
}
