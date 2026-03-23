package com.newsportal.controller;

import com.newsportal.dto.UserDTO;
import com.newsportal.entity.User;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import com.newsportal.dto.CreateUserRequest;
import com.newsportal.dto.ChangePasswordRequest;
import com.newsportal.dto.ResetPasswordRequest;
import com.newsportal.dto.UpdateProfileRequest;
import com.newsportal.service.UserService;
import jakarta.validation.Valid;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/users")
public class UserController {

    @Autowired
    private ModelMapper modelMapper;

    @Autowired
    private UserService userService;

    @Autowired
    private com.newsportal.service.ImageService imageService;

    @GetMapping("/profile")
    public ResponseEntity<UserDTO> getCurrentUserProfile() {
        try {
            User user = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
            UserDTO userDTO = modelMapper.map(user, UserDTO.class);
            userDTO.setRole(user.getRole().name());
            userDTO.setUserType(user.getUserType().name());
            return ResponseEntity.ok(userDTO);
        } catch (Exception e) {
            return ResponseEntity.status(401).body(null);
        }
    }

    @PutMapping("/profile")
    public ResponseEntity<UserDTO> updateUserProfile(@RequestBody UpdateProfileRequest request) {
        try {
            User user = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
            UserDTO updatedUser = userService.updateProfile(user, request);
            return ResponseEntity.ok(updatedUser);
        } catch (Exception e) {
            return ResponseEntity.status(400).body(null);
        }
    }

    @PostMapping("/profile/avatar")
    public ResponseEntity<UserDTO> uploadAvatar(
            @RequestParam("file") org.springframework.web.multipart.MultipartFile file) {
        try {
            User user = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
            String avatarUrl = imageService.saveAvatar(file);

            UpdateProfileRequest updateRequest = new UpdateProfileRequest();
            updateRequest.setProfileImage(avatarUrl);

            UserDTO updatedUser = userService.updateProfile(user, updateRequest);
            return ResponseEntity.ok(updatedUser);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(400).body(null);
        }
    }

    @PutMapping("/profile/password")
    public ResponseEntity<?> changeOwnPassword(@Valid @RequestBody ChangePasswordRequest request) {
        try {
            User user = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
            userService.changeOwnPassword(user, request.getCurrentPassword(), request.getNewPassword());
            return ResponseEntity.ok("Password changed successfully");
        } catch (RuntimeException e) {
            return ResponseEntity.status(400).body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(500).body("An unexpected error occurred");
        }
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPERADMIN')")
    public ResponseEntity<List<UserDTO>> getAllUsers() {
        try {
            return ResponseEntity.ok(userService.getAllUsers());
        } catch (Exception e) {
            return ResponseEntity.status(400).body(null);
        }
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPERADMIN')")
    public ResponseEntity<?> createUser(@Valid @RequestBody CreateUserRequest request) {
        try {
            UserDTO user = userService.createUser(request);
            return ResponseEntity.status(201).body(user);
        } catch (RuntimeException e) {
            return ResponseEntity.status(400).body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(500).body("An unexpected error occurred");
        }
    }

    @PutMapping("/{id}/role")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPERADMIN')")
    public ResponseEntity<?> updateUserRole(@PathVariable Long id, @RequestParam String role) {
        try {
            User performingUser = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
            UserDTO user = userService.updateUserRole(performingUser, id, role);
            return ResponseEntity.ok(user);
        } catch (RuntimeException e) {
            return ResponseEntity.status(400).body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(500).body("An unexpected error occurred");
        }
    }

    @PutMapping("/{id}/password/reset")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPERADMIN')")
    public ResponseEntity<?> resetUserPassword(@PathVariable Long id,
            @Valid @RequestBody ResetPasswordRequest request) {
        try {
            User performingUser = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
            userService.resetUserPassword(performingUser, id, request.getNewPassword());
            return ResponseEntity.ok("Password reset successfully");
        } catch (RuntimeException e) {
            return ResponseEntity.status(400).body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(500).body("An unexpected error occurred");
        }
    }

    @PutMapping("/{id}/profile")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPERADMIN')")
    public ResponseEntity<?> updateUserProfile(@PathVariable Long id,
            @Valid @RequestBody Map<String, String> profileData) {
        try {
            User performingUser = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
            UserDTO user = userService.updateUserProfile(performingUser, id, profileData);
            return ResponseEntity.ok(user);
        } catch (RuntimeException e) {
            return ResponseEntity.status(400).body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(500).body("An unexpected error occurred");
        }
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPERADMIN')")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        try {
            User performingUser = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
            userService.deleteUser(performingUser, id);
            return ResponseEntity.ok("User deleted successfully");
        } catch (RuntimeException e) {
            return ResponseEntity.status(400).body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(500).body("An unexpected error occurred");
        }
    }
}
