package com.newsportal.config;

import java.io.File;
import java.nio.file.Path;
import java.nio.file.Paths;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Value("${app.cors.allowed-origins}")
    private String allowedOriginsStr;

    @Value("${app.upload.dir:uploads}")
    private String uploadDir;

    @Value("${app.cors.allowed-methods}")
    private String allowedMethodsStr;

    @Value("${app.cors.allowed-headers}")
    private String allowedHeadersStr;

    @Value("${app.cors.max-age}")
    private long maxAge;

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        // Parse comma-separated strings into arrays
        String[] origins = allowedOriginsStr.split(",");
        String[] methods = allowedMethodsStr.split(",");
        String[] headers = allowedHeadersStr.equals("*") ? new String[] { "*" } : allowedHeadersStr.split(",");

        // Trim whitespace from each origin and method
        for (int i = 0; i < origins.length; i++) {
            origins[i] = origins[i].trim();
        }
        for (int i = 0; i < methods.length; i++) {
            methods[i] = methods[i].trim();
        }

        registry.addMapping("/**")
                .allowedOrigins(origins)
                .allowedMethods(methods)
                .allowedHeaders(headers)
                .maxAge(maxAge)
                .allowCredentials(true);
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        Path uploadPath = Paths.get(uploadDir).toAbsolutePath().normalize();
        String location = uploadPath.toUri().toString();
        if (!location.endsWith("/"))
            location += "/";

        registry.addResourceHandler("/uploads/**")
                .addResourceLocations(location);
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();

        // Origins
        String[] origins = allowedOriginsStr.split(",");
        for (String o : origins) {
            configuration.addAllowedOrigin(o.trim());
        }

        // Methods
        String[] methods = allowedMethodsStr.split(",");
        for (String m : methods) {
            configuration.addAllowedMethod(m.trim());
        }

        // Headers
        if ("*".equals(allowedHeadersStr)) {
            configuration.addAllowedHeader(CorsConfiguration.ALL);
        } else {
            String[] headers = allowedHeadersStr.split(",");
            for (String h : headers) {
                configuration.addAllowedHeader(h.trim());
            }
        }

        configuration.setAllowCredentials(true);
        configuration.setMaxAge(maxAge);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
}
