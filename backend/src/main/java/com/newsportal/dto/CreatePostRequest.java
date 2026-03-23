package com.newsportal.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CreatePostRequest {
    private String title;
    private String content;
    private String excerpt;
    private String featuredImage;
    private String status;
    private Long categoryId;
    private Long subcategoryId;
    private java.util.List<String> additionalImages;
}
