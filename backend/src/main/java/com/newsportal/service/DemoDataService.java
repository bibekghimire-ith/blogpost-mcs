package com.newsportal.service;

import com.newsportal.entity.*;
import com.newsportal.repository.*;
import com.newsportal.util.SlugUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;

@Service
public class DemoDataService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private PostRepository postRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Transactional
    public void populateDemoData() {
        // Create demo users if they don't exist
        User demoAuthor = createDemoUser("Demo Author", "demo.author@bytefeed.com", "writer123", UserRole.WRITER);
        User demoEditor = createDemoUser("Demo Editor", "demo.editor@bytefeed.com", "editor123", UserRole.ADMIN);

        // Create categories
        Category aiCategory = createDemoCategory("Artificial Intelligence");
        Category hardwareCategory = createDemoCategory("Hardware");

        // Create demo posts
        createDemoPost("The Future of AI in 2026", aiCategory, demoAuthor, "Will AI take over everything?", "AI is changing the world at an unprecedented pace...");
        createDemoPost("Next Generation Quantum Processors", hardwareCategory, demoEditor, "What to expect in the next 5 years.", "Quantum computing is slowly becoming a reality. In this article we explore...");
        createDemoPost("How Machine Learning Models are Evolving", aiCategory, demoAuthor, "A deep dive into newer models like GPT.", "Machine learning continues to grow as new models demonstrate capabilities far exceeding...");
    }

    private User createDemoUser(String name, String email, String password, UserRole role) {
        Optional<User> existingUser = userRepository.findByEmail(email);
        if (existingUser.isPresent()) {
            return existingUser.get();
        }

        User user = new User();
        user.setUsername(name.replaceAll(" ", "") + "Demo");
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(password));
        user.setFirstName(name.split(" ")[0]);
        user.setLastName(name.split(" ").length > 1 ? name.split(" ")[1] : "");
        user.setRole(role);
        user.setUserType(UserType.BOT);
        user.setIsActive(true);
        user.setEmailVerified(true);
        return userRepository.save(user);
    }

    private Category createDemoCategory(String name) {
        Optional<Category> existingCategory = categoryRepository.findBySlug(SlugUtil.generateSlug(name));
        if (existingCategory.isPresent()) {
            return existingCategory.get();
        }

        Category category = new Category();
        category.setName(name);
        category.setSlug(SlugUtil.generateSlug(name));
        category.setDescription("Demo category for " + name);
        category.setIsActive(true);
        return categoryRepository.save(category);
    }

    private void createDemoPost(String title, Category category, User author, String excerpt, String content) {
        Optional<Post> existingPost = postRepository.findBySlug(SlugUtil.generateSlug(title));
        if (existingPost.isPresent()) {
            return;
        }

        Post post = new Post();
        post.setTitle(title);
        post.setSlug(SlugUtil.generateSlug(title));
        post.setExcerpt(excerpt);
        post.setContent(content);
        post.setCategory(category);
        post.setAuthor(author);
        post.setStatus(PostStatus.PUBLISHED);
        post.setPublishedAt(LocalDateTime.now());
        postRepository.save(post);
    }
}
