package com.newsportal.controller;

import com.newsportal.entity.SystemSetting;
import com.newsportal.service.SystemSettingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/admin/settings")
@PreAuthorize("hasRole('SUPERADMIN')")
public class SystemSettingController {

    @Autowired
    private SystemSettingService service;

    @GetMapping
    public ResponseEntity<List<SystemSetting>> getAllSettings() {
        return ResponseEntity.ok(service.getAllSettings());
    }

    @PostMapping
    public ResponseEntity<SystemSetting> updateSetting(@RequestBody Map<String, String> request) {
        String key = request.get("key");
        String value = request.get("value");
        if (key == null || key.isEmpty()) {
            return ResponseEntity.badRequest().build();
        }
        return ResponseEntity.ok(service.updateSetting(key, value));
    }
}
