package com.newsportal.controller;

import com.newsportal.entity.ActivityLog;
import com.newsportal.service.ActivityLogService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;

@RestController
@RequestMapping("/admin/activity-logs")
public class ActivityLogController {

    @Autowired
    private ActivityLogService service;

    /**
     * Only SUPERADMIN can view all logs.
     */
    @GetMapping
    @PreAuthorize("hasRole('SUPERADMIN')")
    public ResponseEntity<Page<ActivityLog>> getAllLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return ResponseEntity.ok(service.getAllLogs(pageable));
    }

    /**
     * Writer/admin/superadmin can view their own logs.
     */
    @GetMapping("/me")
    @PreAuthorize("hasAnyRole('WRITER', 'ADMIN', 'SUPERADMIN')")
    public ResponseEntity<Page<ActivityLog>> getMyLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "25") int size,
            @RequestParam(defaultValue = "30") int days) {
        UserDetails userDetails = (UserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        int boundedDays = Math.min(Math.max(days, 1), 365);
        LocalDateTime since = LocalDateTime.now().minusDays(boundedDays);
        return ResponseEntity.ok(service.getUserLogsSince(userDetails.getUsername(), since, pageable));
    }
}
