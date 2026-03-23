package com.newsportal.service;

import com.newsportal.entity.*;
import com.newsportal.repository.CommentRepository;
import com.newsportal.repository.PostRepository;
import com.newsportal.repository.UserRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Slf4j
@Service
public class LikeService {

    @Autowired
    private PostRepository postRepository;

    @Autowired
    private CommentRepository commentRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private ActivityLogService activityLogService;

    public void likePost(Long postId, User user) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found"));

        if (!post.getLikedByUsers().contains(user)) {
            post.getLikedByUsers().add(user);
            user.getLikedPosts().add(post);
            log.info("[SERVICE] User: {} liked post id: {}", user.getUsername(), postId);
            postRepository.save(post);
            userRepository.save(user);

            activityLogService.logAction(
                    "LIKE_POST",
                    String.format("Liked post '%s'", post.getTitle()),
                    user.getUsername());

            notificationService.createNotification(post.getAuthor(), user, NotificationType.POST_LIKE, post, null);
        }
    }

    public void unlikePost(Long postId, User user) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found"));

        if (post.getLikedByUsers().contains(user)) {
            post.getLikedByUsers().remove(user);
            user.getLikedPosts().remove(post);
            postRepository.save(post);
            userRepository.save(user);

            activityLogService.logAction(
                    "UNLIKE_POST",
                    String.format("Unliked post '%s'", post.getTitle()),
                    user.getUsername());
        }
    }

    public boolean isPostLikedByUser(Long postId, User user) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found"));

        return post.getLikedByUsers().contains(user);
    }

    public void likeComment(Long commentId, User user) {
        Comment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new RuntimeException("Comment not found"));

        if (!comment.getLikedByUsers().contains(user)) {
            comment.getLikedByUsers().add(user);
            user.getLikedComments().add(comment);
            log.info("[SERVICE] User: {} liked comment id: {}", user.getUsername(), commentId);
            commentRepository.save(comment);
            userRepository.save(user);

            activityLogService.logAction(
                    "LIKE_COMMENT",
                    String.format("Liked a comment on post '%s'", comment.getPost().getTitle()),
                    user.getUsername());

            notificationService.createNotification(comment.getAuthor(), user, NotificationType.COMMENT_UPVOTE,
                    comment.getPost(), comment);
        }
    }

    public void unlikeComment(Long commentId, User user) {
        Comment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new RuntimeException("Comment not found"));

        if (comment.getLikedByUsers().contains(user)) {
            comment.getLikedByUsers().remove(user);
            user.getLikedComments().remove(comment);
            commentRepository.save(comment);
            userRepository.save(user);

            activityLogService.logAction(
                    "UNLIKE_COMMENT",
                    String.format("Unliked a comment on post '%s'", comment.getPost().getTitle()),
                    user.getUsername());
        }
    }

    public boolean isCommentLikedByUser(Long commentId, User user) {
        Comment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new RuntimeException("Comment not found"));

        return comment.getLikedByUsers().contains(user);
    }
}
