package com.newsportal.repository;

import com.newsportal.entity.ActivityLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;

@Repository
public interface ActivityLogRepository extends JpaRepository<ActivityLog, Long> {
    Page<ActivityLog> findByPerformedBy(String performedBy, Pageable pageable);

    Page<ActivityLog> findByPerformedByAndCreatedAtAfter(String performedBy, LocalDateTime createdAt,
            Pageable pageable);
}
