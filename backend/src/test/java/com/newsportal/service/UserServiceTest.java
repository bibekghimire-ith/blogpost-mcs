package com.newsportal.service;

import com.newsportal.entity.*;
import com.newsportal.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class UserServiceTest {

    @Autowired
    private UserRepository userRepository;

    @BeforeEach
    void setUp() {
        userRepository.deleteAll();
    }

    @Test
    void testCreateAndRetrieveUser() {
        User user = User.builder()
                .username("testuser")
                .email("test@example.com")
                .password("password123")
                .firstName("Test")
                .lastName("User")
                .role(UserRole.VIEWER)
                .userType(UserType.HUMAN)
                .isActive(true)
                .build();

        User savedUser = userRepository.save(user);

        assertTrue(userRepository.existsByEmail("test@example.com"));
        assertTrue(userRepository.existsByUsername("testuser"));
        assertEquals("Test", savedUser.getFirstName());
    }
}
