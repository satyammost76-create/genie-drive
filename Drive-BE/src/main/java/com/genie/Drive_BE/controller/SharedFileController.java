
package com.genie.Drive_BE.controller;

import com.genie.Drive_BE.services.SharedFileService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/share-action")
public class SharedFileController {

    private final SharedFileService sharedService;

    public SharedFileController(SharedFileService sharedService) {
        this.sharedService = sharedService;
    }

    @PostMapping("/share")
    public ResponseEntity<?> shareFile(@RequestBody Map<String, Object> payload) {
        try {
            // token se email nikalana
            String ownerEmail = SecurityContextHolder.getContext().getAuthentication().getName();

            Long fileId = Long.valueOf(payload.get("fileId").toString());
            String sharedWithEmail = payload.get("sharedWithEmail").toString();

            sharedService.share(fileId, ownerEmail, sharedWithEmail, "VIEW");
            return ResponseEntity.ok("File shared successfully!");
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error: " + e.getMessage());
        }
    }
}