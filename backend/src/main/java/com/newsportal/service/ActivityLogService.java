package com.newsportal.service;

import com.newsportal.entity.ActivityLog;
import com.newsportal.repository.ActivityLogRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class ActivityLogService {

    @Autowired
    private ActivityLogRepository repository;

    public void logAction(String action, String details, String performedBy) {
        ActivityLog log = ActivityLog.builder()
                .action(action)
                .details(details)
                .performedBy(performedBy)
                .createdAt(LocalDateTime.now())
                .build();
        repository.save(log);
    }

    public Page<ActivityLog> getAllLogs(Pageable pageable) {
        return repository.findAll(pageable);
    }

    public Page<ActivityLog> getUserLogs(String username, Pageable pageable) {
        return repository.findByPerformedBy(username, pageable);
    }

    public Page<ActivityLog> getUserLogsSince(String username, LocalDateTime since, Pageable pageable) {
        return repository.findByPerformedByAndCreatedAtAfter(username, since, pageable);
    }
}
