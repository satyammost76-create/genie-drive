
package com.genie.Drive_BE.repo;

import com.genie.Drive_BE.entity.SharedFile;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SharedFileRepository extends JpaRepository<SharedFile, Long> {

    //  FIXED: field ka exact naam
    List<SharedFile> findBySharedWithEmail(String sharedWithEmail);

    // optional – owner ke liye
    List<SharedFile> findByOwnerEmail(String ownerEmail);


}

