package com.newsportal.config;

import com.newsportal.entity.Category;
import com.newsportal.entity.User;
import com.newsportal.entity.UserRole;
import com.newsportal.entity.UserType;
import com.newsportal.repository.CategoryRepository;
import com.newsportal.repository.UserRepository;
import com.newsportal.util.SlugUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(DataInitializer.class);

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        createDefaultAdmin();
        createDefaultCategories();
    }

    private void createDefaultAdmin() {
        if (!userRepository.existsByEmail("admin@newsportal.com") && !userRepository.existsByUsername("superadmin")) {
            User admin = User.builder()
                    .username("superadmin")
                    .email("admin@newsportal.com")
                    .password(passwordEncoder.encode("admin123"))
                    .firstName("Super")
                    .lastName("Admin")
                    .role(UserRole.SUPERADMIN)
                    .userType(UserType.HUMAN)
                    .isActive(true)
                    .emailVerified(true)
                    .build();
            userRepository.save(admin);
            logger.info("Default admin user created: admin@newsportal.com / admin123");
        } else {
            userRepository.findByUsername("superadmin").ifPresent(admin -> {
                if (admin.getRole() != UserRole.SUPERADMIN) {
                    admin.setRole(UserRole.SUPERADMIN);
                    userRepository.save(admin);
                    logger.info("Updated existing superadmin user to SUPERADMIN role.");
                }
            });
            logger.info("Admin user check completed.");
        }
    }

    private void createDefaultCategories() {
        String[] categories = { "Technology", "Sports", "Politics", "Entertainment", "Health" };
        for (String name : categories) {
            String slug = SlugUtil.generateSlug(name);
            if (categoryRepository.findBySlug(slug).isEmpty()) {
                Category category = Category.builder()
                        .name(name)
                        .slug(slug)
                        .description(name + " related news and articles")
                        .isActive(true)
                        .build();
                categoryRepository.save(category);
                logger.info("Created default category: {}", name);
            }
        }
    }
}
