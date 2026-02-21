package com.newsportal.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;
import lombok.Getter;
import lombok.Setter;

@Component
@ConfigurationProperties(prefix = "app")
@Getter
@Setter
public class AppProperties {
    private String name;
    private String description;
    private String version;
    private String timezone;

    private Jwt jwt = new Jwt();
    private Upload upload = new Upload();
    private Email email = new Email();
    private Search search = new Search();
    private Pagination pagination = new Pagination();
    private Trending trending = new Trending();
    private Cors cors = new Cors();

    @Getter
    @Setter
    public static class Jwt {
        private String secretKey;
        private long expirationMs;
        private long refreshTokenExpirationMs;
    }

    @Getter
    @Setter
    public static class Upload {
        private String dir;
        private long maxSize;
        private String[] allowedTypes;
    }

    @Getter
    @Setter
    public static class Email {
        private boolean enabled;
    }

    @Getter
    @Setter
    public static class Search {
        private String type;
        private int minLength;
    }

    @Getter
    @Setter
    public static class Pagination {
        private int defaultPageSize;
        private int maxPageSize;
    }

    @Getter
    @Setter
    public static class Trending {
        private int days;
        private int limit;
    }

    @Getter
    @Setter
    public static class Cors {
        private String[] allowedOrigins;
        private String[] allowedMethods;
        private String[] allowedHeaders;
        private long maxAge;
    }
}
