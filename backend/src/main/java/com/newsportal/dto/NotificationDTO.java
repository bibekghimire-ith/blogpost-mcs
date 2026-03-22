package com.newsportal.dto;

import com.newsportal.entity.NotificationType;
import lombok.*;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class NotificationDTO {
    private Long id;
    private UserDTO actor;
    private NotificationType type;
    private Long postId;
    private String postSlug;
    private String postTitle;
    private Long commentId;
    private String commentPreview;
    private Boolean isRead;
    private LocalDateTime createdAt;
}
