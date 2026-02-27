package com.newsportal.service;

import com.newsportal.dto.CommentDTO;
import com.newsportal.dto.CreateCommentRequest;
import com.newsportal.entity.*;
import com.newsportal.repository.CommentRepository;
import com.newsportal.repository.PostRepository;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.stream.Collectors;

@Slf4j
@Service
public class CommentService {

    @Autowired
    private CommentRepository commentRepository;

    @Autowired
    private PostRepository postRepository;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private ModelMapper modelMapper;

    public CommentDTO createComment(Long postId, CreateCommentRequest request, User author) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found"));

        Comment comment = new Comment();
        comment.setContent(request.getContent());
        comment.setPost(post);
        comment.setAuthor(author);
        comment.setIsApproved(true);

        if (request.getParentCommentId() != null) {
            Comment parentComment = commentRepository.findById(request.getParentCommentId())
                    .orElseThrow(() -> new RuntimeException("Parent comment not found"));
            comment.setParentComment(parentComment);
        }

        log.info("[SERVICE] Creating comment on post id: {} by user: {}", postId, author.getUsername());
        Comment savedComment = commentRepository.save(comment);

        if (comment.getParentComment() != null) {
            notificationService.createNotification(
                    comment.getParentComment().getAuthor(),
                    author,
                    NotificationType.COMMENT_REPLY,
                    post,
                    savedComment);
        }

        return convertToDTO(savedComment);
    }

    public Page<CommentDTO> getPostComments(Long postId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return commentRepository.findByPostIdAndParentCommentIsNull(postId, pageable)
                .map(this::convertToDTO);
    }

    public void deleteComment(Long commentId, User author) {
        Comment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new RuntimeException("Comment not found"));

        if (!comment.getAuthor().getId().equals(author.getId()) && !author.getRole().name().equals("ADMIN")) {
            throw new RuntimeException("You do not have permission to delete this comment");
        }

        log.info("[SERVICE] Deleting comment id: {} by user: {}", commentId, author.getUsername());
        commentRepository.delete(comment);
    }

    private CommentDTO convertToDTO(Comment comment) {
        CommentDTO dto = modelMapper.map(comment, CommentDTO.class);
        dto.setPostId(comment.getPost().getId());
        if (comment.getParentComment() != null) {
            dto.setParentCommentId(comment.getParentComment().getId());
        }

        dto.setLikeCount(comment.getLikeCount());

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof User) {
            User currentUser = (User) auth.getPrincipal();
            dto.setIsLikedByUser(comment.getLikedByUsers().stream()
                    .anyMatch(u -> u.getId().equals(currentUser.getId())));
        } else {
            dto.setIsLikedByUser(false);
        }

        // Handle replies recursively or just the first level
        if (comment.getReplies() != null && !comment.getReplies().isEmpty()) {
            dto.setReplies(comment.getReplies().stream()
                    .map(this::convertToDTO)
                    .collect(Collectors.toList()));
        }

        return dto;
    }
}
