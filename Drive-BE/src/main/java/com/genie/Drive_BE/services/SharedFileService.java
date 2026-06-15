
package com.genie.Drive_BE.services;

import com.genie.Drive_BE.entity.FileEntity;
import com.genie.Drive_BE.entity.SharedFile;
import com.genie.Drive_BE.repo.FileRepository;
import com.genie.Drive_BE.repo.SharedFileRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Objects;

@Service
public class SharedFileService {

    private final SharedFileRepository sharedRepo;
    private final FileRepository fileRepo;

    public SharedFileService(SharedFileRepository sharedRepo, FileRepository fileRepo) {
        this.sharedRepo = sharedRepo;
        this.fileRepo = fileRepo;
    }

    //  File share karne ka logic
    public void share(Long fileId, String ownerEmail, String sharedWithEmail, String permission) {
        // Check if file exists
        fileRepo.findById(fileId)
                .orElseThrow(() -> new RuntimeException("File not found with ID: " + fileId));

        SharedFile sharedFile = new SharedFile();
        sharedFile.setFileId(fileId);
        sharedFile.setOwnerEmail(ownerEmail);
        sharedFile.setSharedWithEmail(sharedWithEmail);
        sharedFile.setPermission(permission != null ? permission : "VIEW");

        sharedRepo.save(sharedFile);
    }

    //  Shared files get karne ka logic
    public List<FileEntity> getFilesSharedWithMe(String email) {
        return sharedRepo.findBySharedWithEmail(email)
                .stream()
                .map(sf -> fileRepo.findById(sf.getFileId()).orElse(null))
                .filter(Objects::nonNull)
                .toList();
    }
}