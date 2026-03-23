package com.newsportal.service;

import com.newsportal.entity.*;
import com.newsportal.repository.NotificationRepository;
import com.newsportal.repository.UserRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.List;

@Slf4j
@Service
public class NotificationService {

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private UserRepository userRepository;

    public void createNotification(User recipient, User actor, NotificationType type, Post post, Comment comment) {
        log.debug("[SERVICE] Creating notification for recipient: {} (type: {})", recipient.getUsername(), type);

        // Don't notify if the actor is the recipient
        if (recipient != null && actor != null && recipient.getId().equals(actor.getId())) {
            return;
        }

        Notification notification = Notification.builder()
                .recipient(recipient)
                .actor(actor)
                .type(type)
                .post(post)
                .comment(comment)
                .isRead(false)
                .build();
        notificationRepository.save(notification);
    }

    public void createNotificationForAllUsers(User actor, NotificationType type, Post post) {
        log.info("[SERVICE] Creating notification for ALL users (actor: {}, type: {})", actor.getUsername(), type);
        List<User> allUsers = userRepository.findAll();
        for (User recipient : allUsers) {
            if (!recipient.getId().equals(actor.getId())) {
                createNotification(recipient, actor, type, post, null);
            }
        }
    }

    public Page<Notification> getUserNotifications(User user, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return notificationRepository.findByRecipientOrderByCreatedAtDesc(user, pageable);
    }

    public void markAsRead(Long notificationId, User user) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new RuntimeException("Notification not found"));

        if (!notification.getRecipient().getId().equals(user.getId())) {
            throw new RuntimeException("You do not have permission to mark this notification as read");
        }

        log.debug("[SERVICE] Marking notification id: {} as read for user: {}", notificationId, user.getUsername());
        notification.setIsRead(true);
        notificationRepository.save(notification);
    }

    public void markAllAsRead(User user) {
        // This is a naive implementation, ideally you'd have a custom query
        Page<Notification> unread = notificationRepository.findByRecipientOrderByCreatedAtDesc(user,
                Pageable.unpaged());
        unread.forEach(n -> {
            if (!n.getIsRead()) {
                n.setIsRead(true);
                notificationRepository.save(n);
            }
        });
    }

    public long getUnreadCount(User user) {
        return notificationRepository.countByRecipientAndIsReadFalse(user);
    }
}
