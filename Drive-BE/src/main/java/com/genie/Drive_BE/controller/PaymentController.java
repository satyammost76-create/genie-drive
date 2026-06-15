
package com.genie.Drive_BE.controller;

import com.genie.Drive_BE.entity.SubscriptionEntity;
import com.genie.Drive_BE.entity.User;
import com.genie.Drive_BE.repo.UserRepository;
import com.genie.Drive_BE.repo.SubscriptionRepository; //
import com.genie.Drive_BE.services.EmailService;
import com.genie.Drive_BE.services.PaymentService;
import com.razorpay.Order;
import com.razorpay.RazorpayException;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional; //
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.Map;

@RestController
@RequestMapping("/api/payment")
public class PaymentController {

    private final PaymentService paymentService;
    private final UserRepository userRepository;
    private final SubscriptionRepository subscriptionRepository; //  Added this
    private final EmailService emailService;

    public PaymentController(
            PaymentService paymentService,
            UserRepository userRepository,
            SubscriptionRepository subscriptionRepository, //  Added this
            EmailService emailService) {
        this.paymentService = paymentService;
        this.userRepository = userRepository;
        this.subscriptionRepository = subscriptionRepository;
        this.emailService = emailService;
    }

    @PostMapping("/create-order")
    public ResponseEntity<?> createOrder(Authentication auth) throws RazorpayException {
        String email = auth.getName();
        Order order = paymentService.createOrder(499L, email);
        return ResponseEntity.ok(order.toString());
    }

    @PostMapping("/confirm")
    @Transactional // Boht zaroori: Taaki User aur Subscription dono table update hon ya koi na ho
    public ResponseEntity<String> confirmPayment(
            @RequestBody Map<String, String> data,
            Authentication auth) {

        String email = auth.getName();

        boolean success = paymentService.verifyPayment(
                data.get("razorpay_order_id"),
                data.get("razorpay_payment_id"),
                data.get("razorpay_signature"),
                email
        );

        if (!success) {
            return ResponseEntity.badRequest().body("PAYMENT_FAILED");
        }

        //  Step: User Table Upgrade (Taki upload chale)
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setPlan("PREMIUM");
        userRepository.save(user);

        // Step: Subscription Table Entry (Jo table apki khali thi)
        SubscriptionEntity sub = new SubscriptionEntity();
        sub.setOwnerEmail(email);
        sub.setPlan("PREMIUM");
        sub.setAmount(499L);
        sub.setPaymentOrderId(data.get("razorpay_order_id"));
        sub.setStartDate(LocalDateTime.now());
        sub.setEndDate(LocalDateTime.now().plusMonths(1)); // 1 month validity
        sub.setStatus("ACTIVE");

        subscriptionRepository.save(sub); //  Ab data MySQL mein dikhega!

        //  Step: Send Mail
        try {
            emailService.sendSubscriptionMail(email);
        } catch (Exception e) {
            // Mail fail ho toh bhi payment success hi rahegi
            System.err.println("Mail failed: " + e.getMessage());
        }

        return ResponseEntity.ok("SUBSCRIPTION_ACTIVATED");
    }
}

