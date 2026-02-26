package com.newsportal.dto;

import lombok.*;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PostDTO {
    private Long id;
    private String title;
    private String slug;
    private String content;
    private String excerpt;
    private String featuredImage;
    private String status;
    private Long viewCount;
    private Long likeCount;
    private Long commentCount;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime publishedAt;
    private UserDTO author;
    private CategoryDTO category;
    private SubcategoryDTO subcategory;
    private Set<TagDTO> tags;
    private List<CommentDTO> comments;
    private List<String> additionalImages;
}
