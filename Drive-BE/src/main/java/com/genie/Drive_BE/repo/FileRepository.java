
package com.genie.Drive_BE.repo;

import com.genie.Drive_BE.entity.FileEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FileRepository extends JpaRepository<FileEntity, Long> {


    //  HOME FILES (Oldest first)

    List<FileEntity> findByOwnerEmailAndIsDeletedFalseOrderByCreatedAtAsc(String ownerEmail);


    //  RECENT FILES (Latest first)

    List<FileEntity> findByOwnerEmailAndIsDeletedFalseOrderByCreatedAtDesc(String ownerEmail);


    //  STARRED FILES
    List<FileEntity> findByOwnerEmailAndIsStarredTrueAndIsDeletedFalse(String ownerEmail);


    // TRASH FILES
    List<FileEntity> findByOwnerEmailAndIsDeletedTrue(String ownerEmail);


    // SHARED WITH ME (The Missing Piece)
    // Join Query to get actual file details from SharedFile table

    @Query("SELECT f FROM FileEntity f JOIN SharedFile s ON f.id = s.fileId " +
            "WHERE s.sharedWithEmail = :email AND f.isDeleted = false")
    List<FileEntity> findFilesSharedWithMe(@Param("email") String email);


    // FOLDER VIEW

    List<FileEntity> findByOwnerEmailAndParentFolderIdAndIsDeletedFalse(String ownerEmail, Long parentFolderId);
}