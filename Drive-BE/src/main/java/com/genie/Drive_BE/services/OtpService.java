
package com.genie.Drive_BE.services;

import com.genie.Drive_BE.entity.OtpEntity;
import com.genie.Drive_BE.repo.OtpRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.Random;

@Service
public class OtpService {

    @Autowired
    private OtpRepository otpRepository;

    @Autowired
    private JavaMailSender mailSender;

    // SEND OTP (DB + EMAIL)
    public void sendOtp(String email) {

        // 6-digit OTP
        String otp = String.valueOf(new Random().nextInt(900000) + 100000);

        // delete old OTP if exists
        otpRepository.deleteByEmail(email);

        // save new OTP in DB
        OtpEntity otpEntity = new OtpEntity();
        otpEntity.setEmail(email);
        otpEntity.setOtp(otp);
        otpEntity.setExpiryTime(LocalDateTime.now().plusMinutes(5));
        otpRepository.save(otpEntity);

        // send OTP via email
        sendEmail(email, otp);
    }

    //  EMAIL ONLY
    private void sendEmail(String email, String otp) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(email);
            message.setSubject("Genie Drive - Login OTP");
            message.setText(
                    "Your OTP for Genie Drive login is: " + otp +
                            "\n\nThis OTP is valid for 5 minutes.\n\nDo not share this OTP with anyone."
            );

            mailSender.send(message);
            System.out.println("OTP EMAIL SENT TO: " + email);

        } catch (Exception e) {
            System.out.println(" FAILED TO SEND OTP EMAIL");
            e.printStackTrace();
        }
    }

    // 2️⃣ VERIFY OTP
    public boolean validateOtp(String email, String otp) {

        Optional<OtpEntity> otpData =
                otpRepository.findByEmailAndOtp(email, otp);

        if (otpData.isPresent()) {
            OtpEntity data = otpData.get();

            if (data.getExpiryTime().isAfter(LocalDateTime.now())) {
                otpRepository.delete(data); // one-time use
                return true;
            }
        }
        return false;
    }
}
