package com.newsportal.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserDTO {
    private Long id;
    private String username;
    private String email;
    private String firstName;
    private String lastName;
    private String bio;
    private String profileImage;
    private String role;
    private String userType;
    private Boolean isActive;
    private java.time.LocalDateTime createdAt;
}
