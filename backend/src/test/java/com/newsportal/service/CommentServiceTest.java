package com.newsportal.service;

import com.newsportal.dto.CommentDTO;
import com.newsportal.dto.CreateCommentRequest;
import com.newsportal.entity.*;
import com.newsportal.repository.CategoryRepository;
import com.newsportal.repository.CommentRepository;
import com.newsportal.repository.PostRepository;
import com.newsportal.repository.UserRepository;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.domain.Page;
import org.springframework.transaction.annotation.Transactional;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
class CommentServiceTest {

    @Autowired
    private CommentService commentService;

    @Autowired
    private CommentRepository commentRepository;

    @Autowired
    private PostRepository postRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private EntityManager entityManager;

    private User author;
    private Post post;

    @BeforeEach
    void setUp() {
        commentRepository.deleteAll();
        postRepository.deleteAll();
        userRepository.deleteAll();
        categoryRepository.deleteAll();

        author = User.builder()
                .username("testuser")
                .email("test@example.com")
                .password("password")
                .role(UserRole.VIEWER)
                .userType(UserType.HUMAN)
                .isActive(true)
                .build();
        userRepository.save(author);

        Category category = Category.builder()
                .name("Tech")
                .slug("tech")
                .isActive(true)
                .build();
        categoryRepository.save(category);

        post = Post.builder()
                .title("Comment Test Post")
                .slug("comment-test-post")
                .content("Content")
                .status(PostStatus.PUBLISHED)
                .author(author)
                .category(category)
                .build();
        postRepository.save(post);

        entityManager.flush();
        entityManager.clear();
    }

    @Test
    void testCreateCommentAndNestedReply() {
        // Create root comment
        CreateCommentRequest rootRequest = new CreateCommentRequest("Root comment", null);
        CommentDTO rootDTO = commentService.createComment(post.getId(), rootRequest, author);

        assertNotNull(rootDTO.getId());
        assertEquals("Root comment", rootDTO.getContent());
        assertNull(rootDTO.getParentCommentId());

        // Create reply
        CreateCommentRequest replyRequest = new CreateCommentRequest("Reply comment", rootDTO.getId());
        CommentDTO replyDTO = commentService.createComment(post.getId(), replyRequest, author);

        assertNotNull(replyDTO.getId());
        assertEquals("Reply comment", replyDTO.getContent());
        assertEquals(rootDTO.getId(), replyDTO.getParentCommentId());

        // Flush and clear to ensure H2 DB visibility
        entityManager.flush();
        entityManager.clear();

        // Verify hierarchical retrieval
        Page<CommentDTO> comments = commentService.getPostComments(post.getId(), 0, 10);
        assertEquals(1, comments.getTotalElements()); // Only root comment in top-level
        assertEquals(1, comments.getContent().get(0).getReplies().size());
        assertEquals(replyDTO.getId(), comments.getContent().get(0).getReplies().get(0).getId());
    }
}
