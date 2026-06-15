
package com.genie.Drive_BE.controller;

import com.genie.Drive_BE.entity.User;
import com.genie.Drive_BE.repo.UserRepository;
import com.genie.Drive_BE.services.JwtService;
import com.genie.Drive_BE.services.OtpService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final OtpService otpService;
    private final JwtService jwtService;
    private final UserRepository userRepository;

    public AuthController(
            OtpService otpService,
            JwtService jwtService,
            UserRepository userRepository) {
        this.otpService = otpService;
        this.jwtService = jwtService;
        this.userRepository = userRepository;
    }

    // DTOs
    record EmailRequest(String email) {}
    record VerifyOtpRequest(String email, String otp) {}

    @PostMapping("/send-otp")
    public ResponseEntity<?> sendOtp(@RequestBody EmailRequest req) {
        otpService.sendOtp(req.email());
        return ResponseEntity.ok(Map.of("message", "OTP sent"));
    }

    @PostMapping("/verify-otp")
    public ResponseEntity<?> verifyOtp(@RequestBody VerifyOtpRequest req) {

        if (!otpService.validateOtp(req.email(), req.otp())) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Invalid OTP"));
        }

        userRepository.findByEmail(req.email())
                .orElseGet(() -> {
                    User u = new User();
                    u.setEmail(req.email());
                    u.setName(req.email().split("@")[0]);
                    return userRepository.save(u);
                });

        String token = jwtService.generateToken(req.email());

        return ResponseEntity.ok(
                Map.of("token", token, "email", req.email())
        );
    }
}
