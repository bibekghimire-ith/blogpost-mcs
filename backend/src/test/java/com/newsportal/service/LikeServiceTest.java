package com.newsportal.service;

import com.newsportal.entity.*;
import com.newsportal.repository.CategoryRepository;
import com.newsportal.repository.CommentRepository;
import com.newsportal.repository.PostRepository;
import com.newsportal.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
class LikeServiceTest {

    @Autowired
    private LikeService likeService;

    @Autowired
    private PostRepository postRepository;

    @Autowired
    private CommentRepository commentRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    private User user;
    private Post post;
    private Comment comment;

    @BeforeEach
    void setUp() {
        commentRepository.deleteAll();
        postRepository.deleteAll();
        userRepository.deleteAll();
        categoryRepository.deleteAll();

        user = User.builder()
                .username("liketestuser")
                .email("liketest@example.com")
                .password("password")
                .role(UserRole.VIEWER)
                .userType(UserType.HUMAN)
                .isActive(true)
                .build();
        userRepository.save(user);

        Category category = Category.builder()
                .name("Like Tech")
                .slug("like-tech")
                .isActive(true)
                .build();
        categoryRepository.save(category);

        post = Post.builder()
                .title("Like Test Post")
                .slug("like-test-post")
                .content("Content")
                .status(PostStatus.PUBLISHED)
                .author(user)
                .category(category)
                .viewCount(0L)
                .build();
        postRepository.save(post);

        comment = Comment.builder()
                .content("Comment to Like")
                .post(post)
                .author(user)
                .isApproved(true)
                .build();
        commentRepository.save(comment);
    }

    @Test
    void testLikeAndUnlikePost() {
        likeService.likePost(post.getId(), user);

        Post updatedPost = postRepository.findById(post.getId()).orElseThrow();
        assertTrue(updatedPost.getLikedByUsers().stream().anyMatch(u -> u.getId().equals(user.getId())));
        assertEquals(1, updatedPost.getLikeCount());

        likeService.unlikePost(post.getId(), user);
        updatedPost = postRepository.findById(post.getId()).orElseThrow();
        assertFalse(updatedPost.getLikedByUsers().stream().anyMatch(u -> u.getId().equals(user.getId())));
        assertEquals(0, updatedPost.getLikeCount());
    }

    @Test
    void testLikeAndUnlikeComment() {
        likeService.likeComment(comment.getId(), user);

        Comment updatedComment = commentRepository.findById(comment.getId()).orElseThrow();
        assertTrue(updatedComment.getLikedByUsers().stream().anyMatch(u -> u.getId().equals(user.getId())));
        assertEquals(1, updatedComment.getLikeCount());

        likeService.unlikeComment(comment.getId(), user);
        updatedComment = commentRepository.findById(comment.getId()).orElseThrow();
        assertFalse(updatedComment.getLikedByUsers().stream().anyMatch(u -> u.getId().equals(user.getId())));
        assertEquals(0, updatedComment.getLikeCount());
    }
}
