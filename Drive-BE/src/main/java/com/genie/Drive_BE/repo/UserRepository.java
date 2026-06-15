
package com.genie.Drive_BE.repo;

import com.genie.Drive_BE.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    // User ko uski email se dhundne ke liye
    Optional<User> findByEmail(String email);

    // Ye check karne ke liye ki email exist karti hai ya nahi
    Boolean existsByEmail(String email);
}