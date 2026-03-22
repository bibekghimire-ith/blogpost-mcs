package com.newsportal.service;

import com.newsportal.entity.User;
import com.newsportal.entity.UserRole;
import com.newsportal.repository.UserRepository;
import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
public class RoleMigrationService {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Autowired
    private UserRepository userRepository;

    @PostConstruct
    @Transactional
    public void migrateRoles() {
        log.info("[MIGRATION] Checking for legacy SUPERUSER roles in database...");
        try {
            // Use native SQL to bypass JPA enum mapping issues
            int updatedCount = jdbcTemplate.update("UPDATE users SET role = 'ADMIN' WHERE role = 'SUPERUSER'");
            if (updatedCount > 0) {
                log.info("[MIGRATION] Successfully migrated {} users from SUPERUSER to ADMIN", updatedCount);
            } else {
                log.info("[MIGRATION] No SUPERUSER roles found to migrate.");
            }
        } catch (Exception e) {
            log.error("[MIGRATION] Failed to migrate legacy roles: {}", e.getMessage());
        }
    }
}
