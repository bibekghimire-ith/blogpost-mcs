package com.newsportal.service;

import com.newsportal.entity.NewsletterSubscription;
import com.newsportal.repository.NewsletterSubscriptionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class NewsletterSubscriptionService {

    @Autowired
    private NewsletterSubscriptionRepository repository;

    public NewsletterSubscription subscribe(String email) {
        Optional<NewsletterSubscription> existing = repository.findByEmail(email);
        if (existing.isPresent()) {
            NewsletterSubscription sub = existing.get();
            if (!sub.isActive()) {
                sub.setActive(true);
                sub.setSubscribedAt(LocalDateTime.now());
                return repository.save(sub);
            }
            return sub;
        }

        NewsletterSubscription newSub = NewsletterSubscription.builder()
                .email(email)
                .active(true)
                .subscribedAt(LocalDateTime.now())
                .build();
        return repository.save(newSub);
    }

    public void unsubscribe(String email) {
        repository.findByEmail(email).ifPresent(sub -> {
            sub.setActive(false);
            repository.save(sub);
        });
    }

    public List<NewsletterSubscription> getAllActiveSubscriptions() {
        return repository.findAll().stream()
                .filter(NewsletterSubscription::isActive)
                .toList();
    }
}
