package com.genie.Drive_BE.services;

import com.genie.Drive_BE.entity.SubscriptionEntity;
import com.genie.Drive_BE.entity.User;
import com.genie.Drive_BE.repo.SubscriptionRepository;
import com.genie.Drive_BE.repo.UserRepository;
import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import lombok.RequiredArgsConstructor;
import org.apache.commons.codec.digest.HmacUtils;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private final RazorpayClient razorpayClient;
    private final SubscriptionRepository subscriptionRepository;
    private final UserRepository userRepository;

    @Value("${razorpay.key.secret}")
    private String razorpaySecret;

    /**
     * Razorpay Order Create karne ke liye aur
     * Subscription record 'CREATED' status mein save karne ke liye.
     */
    @Transactional
    public Order createOrder(Long amount, String email) throws RazorpayException {
        if (amount == null || amount <= 0) {
            throw new RuntimeException("Invalid amount");
        }

        JSONObject options = new JSONObject();
        options.put("amount", amount * 100); // Paise mein convert (INR * 100)
        options.put("currency", "INR");
        options.put("receipt", "rcpt_" + System.currentTimeMillis());

        Order order = razorpayClient.orders.create(options);

        // Database mein pending subscription save karein
        SubscriptionEntity subscription = new SubscriptionEntity();
        subscription.setPaymentOrderId(order.get("id"));
        subscription.setAmount(amount);
        subscription.setOwnerEmail(email);
        subscription.setPlan("PREMIUM");
        subscription.setStatus("CREATED");
        subscription.setStartDate(LocalDateTime.now());

        subscriptionRepository.save(subscription);
        return order;
    }


     // Payment verify karne ke liye aur user ko
     //PREMIUM plan mein upgrade karne ke liye.

    @Transactional
    public boolean verifyPayment(String orderId, String paymentId, String signature, String email) {
        // 1. Subscription record dhoondein
        SubscriptionEntity subscription = subscriptionRepository.findByPaymentOrderId(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found with ID: " + orderId));

        // Agar pehle hi active hai toh baar-baar process na karein
        if ("ACTIVE".equals(subscription.getStatus())) {
            return true;
        }

        try {
            // 2. Signature verification logic
            String payload = orderId + "|" + paymentId;
            String generatedSignature = HmacUtils.hmacSha256Hex(razorpaySecret, payload);

            if (!generatedSignature.equals(signature)) {
                subscription.setStatus("FAILED");
                subscriptionRepository.save(subscription);
                return false;
            }

            // 3. UPDATE SUBSCRIPTION STATUS
            subscription.setStatus("ACTIVE");
            subscription.setStartDate(LocalDateTime.now());
            subscription.setEndDate(LocalDateTime.now().plusMonths(1)); // 1 month validity
            subscriptionRepository.save(subscription);

            // 4. UPDATE USER TABLE (Upgrade to PREMIUM)
            // Yahan hum ensure kar rahe hain ki wahi user upgrade ho jisne payment ki hai
            User user = userRepository.findByEmail(email)
                    .orElseThrow(() -> new RuntimeException("User not found for email: " + email));

            user.setPlan("PREMIUM");
            userRepository.save(user); // Database mein save

            return true;

        } catch (Exception e) {
            subscription.setStatus("FAILED");
            subscriptionRepository.save(subscription);
            return false;
        }
    }
}