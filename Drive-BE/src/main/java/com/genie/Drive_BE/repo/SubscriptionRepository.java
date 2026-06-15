
package com.genie.Drive_BE.repo;

import com.genie.Drive_BE.entity.SubscriptionEntity; // PaymentEntity ki jagah SubscriptionEntity use karein
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.List;

@Repository
public interface SubscriptionRepository extends JpaRepository<SubscriptionEntity, Long> {

    // order_id se subscription find karne ke liye
    Optional<SubscriptionEntity> findByPaymentOrderId(String paymentOrderId);

    // user ke saare subscription records
    List<SubscriptionEntity> findByOwnerEmail(String ownerEmail);
}