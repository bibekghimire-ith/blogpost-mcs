package com.newsportal.dto;

import lombok.*;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CommentDTO {
    private Long id;
    private String content;
    private Boolean isApproved;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private UserDTO author;
    private Long postId;
    private Long parentCommentId;
    private Long likeCount;
    private Boolean isLikedByUser;
    private List<CommentDTO> replies;
}
