package com.newsportal.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SubcategoryDTO {
    private Long id;
    private String name;
    private String slug;
    private String description;
    private Boolean isActive;
}
