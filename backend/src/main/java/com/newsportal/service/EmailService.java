package com.newsportal.service;

import com.newsportal.config.AppProperties;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    @Autowired
    private AppProperties appProperties;

    public void sendWelcomeEmail(String to, String username) {
        if (!appProperties.getEmail().isEnabled()) {
            return;
        }

        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(to);
        message.setSubject("Welcome to " + appProperties.getName());
        message.setText("Hello " + username + ",\n\n" +
                "Welcome to " + appProperties.getName() + "!\n\n" +
                "Thank you for registering. You can now login and start reading news articles.\n\n" +
                "Best regards,\n" +
                appProperties.getName() + " Team");

        mailSender.send(message);
    }

    public void sendPostPublishedEmail(String to, String postTitle, String postSlug) {
        if (!appProperties.getEmail().isEnabled()) {
            return;
        }

        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(to);
        message.setSubject("Your post has been published: " + postTitle);
        message.setText("Your post \"" + postTitle + "\" has been published!\n\n" +
                "View it at: /posts/" + postSlug);

        mailSender.send(message);
    }
}
