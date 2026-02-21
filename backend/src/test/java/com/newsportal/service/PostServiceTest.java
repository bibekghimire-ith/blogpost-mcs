package com.newsportal.service;

import com.newsportal.entity.*;
import com.newsportal.repository.CategoryRepository;
import com.newsportal.repository.PostRepository;
import com.newsportal.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class PostServiceTest {

    @Autowired
    private PostRepository postRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @BeforeEach
    void setUp() {
        postRepository.deleteAll();
        userRepository.deleteAll();
        categoryRepository.deleteAll();
    }

    @Test
    void testCreateAndRetrievePost() {
        User user = User.builder()
                .username("author")
                .email("author@example.com")
                .password("password123")
                .role(UserRole.WRITER)
                .userType(UserType.HUMAN)
                .isActive(true)
                .build();
        userRepository.save(user);

        Category category = Category.builder()
                .name("Technology")
                .slug("technology")
                .isActive(true)
                .build();
        categoryRepository.save(category);

        Post post = Post.builder()
                .title("Test Post")
                .slug("test-post")
                .content("This is test content")
                .status(PostStatus.PUBLISHED)
                .author(user)
                .category(category)
                .build();

        Post savedPost = postRepository.save(post);

        assertNotNull(savedPost.getId());
        assertEquals("Test Post", savedPost.getTitle());
        assertEquals(PostStatus.PUBLISHED, savedPost.getStatus());
    }
}
