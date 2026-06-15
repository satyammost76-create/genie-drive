package com.genie.Drive_BE.repo;

import com.genie.Drive_BE.entity.OtpEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Repository
public interface OtpRepository extends JpaRepository<OtpEntity, Long> {

    Optional<OtpEntity> findByEmailAndOtp(String email, String otp);

    @Transactional // Ye zaroori hai delete operation ke liye
    void deleteByEmail(String email);
}