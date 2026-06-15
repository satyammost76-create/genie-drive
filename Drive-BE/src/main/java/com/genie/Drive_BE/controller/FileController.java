package com.genie.Drive_BE.controller;

import com.genie.Drive_BE.entity.FileEntity;
import com.genie.Drive_BE.entity.User;
import com.genie.Drive_BE.repo.UserRepository;
import com.genie.Drive_BE.services.FileServiceStorage;

import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;

@RestController
@RequestMapping("/api/files")
public class FileController {

    private final FileServiceStorage service;
    private final UserRepository userRepository;

    public FileController(FileServiceStorage service, UserRepository userRepository) {
        this.service = service;
        this.userRepository = userRepository;
    }
    @GetMapping("/status")
    public ResponseEntity<?> getUserStatus(Authentication auth) {
        String userEmail = auth.getName(); // auth.getName() se email mil jayega
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return ResponseEntity.ok(user); // Isme 'plan' aur 'filesCount' dono honge
    }

    private String email(Authentication auth) {
        return auth.getName();
    }


    //  FILE UPLOAD (Premium Bypass Logic)

    @PostMapping("/upload")
    @Transactional
    public ResponseEntity<String> upload(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "parentFolderId", required = false) Long parentFolderId,
            Authentication auth) throws Exception {

        String userEmail = email(auth);
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        //  Plan check karein (Safe checking)
        String currentPlan = (user.getPlan() != null) ? user.getPlan().trim() : "FREE";

        //  Error Fix: Integer null check ke liye
        Integer countFromDb = user.getFilesCount();
        int currentFilesCount = (countFromDb != null) ? countFromDb : 0;

        // Agar user FREE hai, toh limit check karein
        if ("FREE".equalsIgnoreCase(currentPlan)) {
            if (currentFilesCount >= 3) {
                return ResponseEntity
                        .status(HttpStatus.FORBIDDEN)
                        .body("SUBSCRIPTION_REQUIRED");
            }
        }

        // File storage logic call karein
        String result = service.saveFile(file, parentFolderId, userEmail);

        // Upload successful: Increment count
        user.setFilesCount(currentFilesCount + 1);
        userRepository.save(user);

        return ResponseEntity.ok(result);
    }


    //  DELETE FOREVER (Limit Reset)

    @DeleteMapping("/delete-forever/{id}")
    @Transactional
    public ResponseEntity<Void> deleteForever(@PathVariable Long id, Authentication auth) {
        String userEmail = email(auth);

        // Storage aur DB se file delete karein
        service.deleteForever(id, userEmail);

        // Count -1 karein (Sirf agar count > 0 ho)
        User user = userRepository.findByEmail(userEmail).orElseThrow();
        Integer count = user.getFilesCount();
        if (count != null && count > 0) {
            user.setFilesCount(count - 1);
            userRepository.save(user);
        }

        return ResponseEntity.ok().build();
    }


    //  VIEW ENDPOINTS

    @GetMapping("/home")
    public ResponseEntity<List<FileEntity>> home(Authentication auth) {
        return ResponseEntity.ok(service.getHomeFiles(email(auth)));
    }

    @GetMapping("/recent")
    public ResponseEntity<List<FileEntity>> recent(Authentication auth) {
        return ResponseEntity.ok(service.getRecentFiles(email(auth)));
    }

    @GetMapping("/starred")
    public ResponseEntity<List<FileEntity>> starred(Authentication auth) {
        return ResponseEntity.ok(service.getStarredFiles(email(auth)));
    }

    @GetMapping("/trash")
    public ResponseEntity<List<FileEntity>> trash(Authentication auth) {
        return ResponseEntity.ok(service.getTrashedFiles(email(auth)));
    }

    @GetMapping("/shared")
    public ResponseEntity<List<FileEntity>> shared(Authentication auth) {
        return ResponseEntity.ok(service.getSharedFiles(email(auth)));
    }


    // 🔄 STATUS UPDATES

    @PutMapping("/star/{id}")
    public ResponseEntity<Void> toggleStar(@PathVariable Long id, Authentication auth) {
        service.toggleStar(id, email(auth));
        return ResponseEntity.ok().build();
    }

    @PutMapping("/trash/{id}")
    public ResponseEntity<Void> moveToTrash(@PathVariable Long id, Authentication auth) {
        service.moveToTrash(id, email(auth));
        return ResponseEntity.ok().build();
    }

    @PutMapping("/restore/{id}")
    public ResponseEntity<Void> restore(@PathVariable Long id, Authentication auth) {
        service.restore(id, email(auth));
        return ResponseEntity.ok().build();
    }


    // DOWNLOAD
    @GetMapping("/download/{id}")
    public ResponseEntity<Resource> download(@PathVariable Long id, Authentication auth) throws Exception {
        service.incrementDownloadCount(id, email(auth));
        FileEntity fe = service.getFileById(id, email(auth));

        Path path = Paths.get(fe.getPath());
        Resource resource = new UrlResource(path.toUri());

        if (!resource.exists()) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok()
                .header("Content-Disposition", "attachment; filename=\"" + fe.getName() + "\"")
                .header("Content-Type", "application/octet-stream")
                .body(resource);
    }
}