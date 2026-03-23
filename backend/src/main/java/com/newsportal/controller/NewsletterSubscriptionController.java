package com.newsportal.controller;

import com.newsportal.entity.NewsletterSubscription;
import com.newsportal.service.NewsletterSubscriptionService;
import com.newsportal.service.SystemSettingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/newsletter")
public class NewsletterSubscriptionController {

    @Autowired
    private NewsletterSubscriptionService service;

    @Autowired
    private SystemSettingService systemSettingService;

    @PostMapping("/subscribe")
    public ResponseEntity<?> subscribe(@RequestBody Map<String, String> request) {
        String newsletterEnabled = systemSettingService.getSettingValue("enable_newsletter").orElse("false");
        if (!"true".equalsIgnoreCase(newsletterEnabled)) {
            return ResponseEntity.badRequest().body(Map.of("message", "Newsletter subscription is currently disabled."));
        }
        String email = request.get("email");
        if (email == null || email.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email is required"));
        }
        NewsletterSubscription sub = service.subscribe(email);
        return ResponseEntity.ok(sub);
    }

    @PostMapping("/unsubscribe")
    public ResponseEntity<?> unsubscribe(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        if (email == null || email.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email is required"));
        }
        service.unsubscribe(email);
        return ResponseEntity.ok(Map.of("message", "Unsubscribed successfully"));
    }
}
