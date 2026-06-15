package com.genie.Drive_BE.services;

import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendSubscriptionMail(String to) {
        SimpleMailMessage mail = new SimpleMailMessage();
        mail.setTo(to);
        mail.setSubject("Subscription Activated ");
        mail.setText(
                "Hello,\n\n" +
                        "Your subscription has been activated successfully.\n" +
                        "Now you can upload more than 3 files.\n\n" +
                        "Thank you for using Drive."
        );

        mailSender.send(mail);
    }
}
