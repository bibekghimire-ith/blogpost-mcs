package com.newsportal.service;

import com.newsportal.entity.SystemSetting;
import com.newsportal.repository.SystemSettingRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class SystemSettingService {

    @Autowired
    private SystemSettingRepository repository;

    @Autowired
    private DemoDataService demoDataService;

    private static final Map<String, String[]> DEFAULT_SETTINGS = new HashMap<>();

    static {
        // format: key -> [default_value, description]
        DEFAULT_SETTINGS.put("website_title", new String[]{"ByteFeed", "Title of the website"});
        DEFAULT_SETTINGS.put("tagline", new String[]{"Your Daily Dose of Tech News", "Website tagline"});
        DEFAULT_SETTINGS.put("contact_email", new String[]{"contact@bytefeed.com", "Contact email address"});
        DEFAULT_SETTINGS.put("footer_text", new String[]{"© 2024 ByteFeed. All rights reserved.", "Footer copyright text"});
        DEFAULT_SETTINGS.put("maintenance_mode", new String[]{"false", "Enable maintenance mode (true/false)"});
        DEFAULT_SETTINGS.put("allow_registration", new String[]{"true", "Allow new system user registrations (true/false)"});
        DEFAULT_SETTINGS.put("enable_comments", new String[]{"true", "Enable comments on posts (true/false)"});
        DEFAULT_SETTINGS.put("enable_newsletter", new String[]{"false", "Enable subscription newsletter functionality (true/false)"});
        DEFAULT_SETTINGS.put("demo_mode", new String[]{"false", "Enable demo portal with auto-populated news by demo users (true/false)"});
    }

    @PostConstruct
    public void initDefaultSettings() {
        for (Map.Entry<String, String[]> entry : DEFAULT_SETTINGS.entrySet()) {
            String key = entry.getKey();
            if (!repository.findById(key).isPresent()) {
                String[] valDesc = entry.getValue();
                repository.save(SystemSetting.builder()
                        .key(key)
                        .value(valDesc[0])
                        .description(valDesc[1])
                        .build());
            }
        }
        // Initialize demo data if demo mode is on by default at startup (or already set to true)
        if ("true".equals(getSettingValue("demo_mode").orElse("false"))) {
            demoDataService.populateDemoData();
        }
    }

    public List<SystemSetting> getAllSettings() {
        return repository.findAll();
    }

    public com.newsportal.entity.SystemSetting updateSetting(String key, String value) {
        SystemSetting setting = repository.findById(key)
                .orElse(SystemSetting.builder().key(key).build());
        setting.setValue(value);
        SystemSetting saved = repository.save(setting);
        
        if ("demo_mode".equals(key) && "true".equals(value)) {
            demoDataService.populateDemoData();
        }
        return saved;
    }

    public Optional<String> getSettingValue(String key) {
        return repository.findById(key).map(SystemSetting::getValue);
    }
    
    public Map<String, String> getPublicSettings() {
        List<SystemSetting> settings = repository.findAll();
        Map<String, String> publicSettings = new HashMap<>();
        for (SystemSetting s : settings) {
            publicSettings.put(s.getKey(), s.getValue());
        }
        return publicSettings;
    }
}
