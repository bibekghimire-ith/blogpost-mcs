package com.newsportal.service;

import com.newsportal.dto.CreateUserRequest;
import com.newsportal.dto.UpdateProfileRequest;
import com.newsportal.dto.UserDTO;
import com.newsportal.entity.User;
import com.newsportal.entity.UserRole;
import com.newsportal.entity.UserType;
import com.newsportal.repository.UserRepository;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ImageService imageService;

    @Autowired
    private ModelMapper modelMapper;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private ActivityLogService activityLogService;

    public List<UserDTO> getAllUsers() {
        return userRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public UserDTO createUser(CreateUserRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email is already registered");
        }
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new RuntimeException("Username is already taken");
        }

        UserRole role;
        try {
            role = UserRole.valueOf(request.getRole().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Invalid role specified");
        }

        String avatarUrl = null;
        if (request.getProfileImage() != null) {
            if (request.getProfileImage().startsWith("http")) {
                try {
                    avatarUrl = imageService.downloadImage(request.getProfileImage(), "avatar");
                } catch (Exception e) {
                    log.warn("[EXTERNAL] Failed to download avatar image: {}. Falling back to original URL.",
                            e.getMessage());
                    avatarUrl = request.getProfileImage();
                }
            } else {
                avatarUrl = request.getProfileImage();
            }
        }

        User user = User.builder()
                .username(request.getUsername())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .profileImage(avatarUrl)
                .role(role)
                .userType(UserType.HUMAN)
                .isActive(true)
                .emailVerified(true) // Assuming admins create verified users
                .build();

        log.info("[SERVICE] Creating new user: {} with role: {}", request.getUsername(), role);
        User savedUser = userRepository.save(user);

        // Log admin action
        activityLogService.logAction(
                "CREATE_USER",
                String.format("Created user %s (%s) with role %s", user.getUsername(), user.getEmail(), user.getRole()),
                "system/admin");

        return convertToDTO(savedUser);
    }

    public UserDTO updateUserRole(User performingUser, Long id, String roleStr) {
        User targetUser = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));

        UserRole targetRole;
        try {
            targetRole = UserRole.valueOf(roleStr.toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Invalid role specified");
        }

        // Permission check: SUPERADMIN can assign ADMIN, WRITER, VIEWER
        // ADMIN can only assign WRITER, VIEWER roles
        if (performingUser.getRole() == UserRole.SUPERADMIN) {
            if (targetRole == UserRole.SUPERADMIN) {
                throw new RuntimeException("Unauthorized: SUPERADMIN cannot assign SUPERADMIN role");
            }
        } else if (performingUser.getRole() == UserRole.ADMIN) {
            if (targetRole == UserRole.SUPERADMIN || targetRole == UserRole.ADMIN) {
                throw new RuntimeException("Unauthorized: ADMIN can only assign WRITER or VIEWER roles");
            }
        } else {
            throw new RuntimeException("Unauthorized: Only ADMIN (or SUPERADMIN) can manage user roles");
        }

        // Prevent non-SUPERADMIN from modifying a SUPERADMIN user's role
        if (targetUser.getRole() == UserRole.SUPERADMIN && performingUser.getRole() != UserRole.SUPERADMIN) {
            throw new RuntimeException("Unauthorized: Cannot modify role of a SUPERADMIN user");
        }

        targetUser.setRole(targetRole);
        User updatedUser = userRepository.save(targetUser);
        log.info("[SERVICE] User {} role updated to {} by {}", targetUser.getUsername(), targetRole,
                performingUser.getUsername());

        // Log admin action
        activityLogService.logAction(
                "UPDATE_USER_ROLE",
                String.format("User %s role changed to %s by %s", targetUser.getUsername(), targetRole,
                        performingUser.getUsername()),
                performingUser.getUsername());

        return convertToDTO(updatedUser);
    }

    public void deleteUser(User performingUser, Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Prevent non-SUPERADMIN from deleting a SUPERADMIN user
        if (user.getRole() == UserRole.SUPERADMIN && performingUser.getRole() != UserRole.SUPERADMIN) {
            throw new RuntimeException("Unauthorized: Cannot delete a SUPERADMIN user");
        }

        log.info("[SERVICE] Deleting user id: {} by {}", id, performingUser.getUsername());
        userRepository.delete(user);

        // Log admin action
        activityLogService.logAction(
                "DELETE_USER",
                String.format("User %s deleted by %s", user.getUsername(), performingUser.getUsername()),
                performingUser.getUsername());
    }

    public UserDTO updateProfile(User user, UpdateProfileRequest request) {
        if (request.getFirstName() != null)
            user.setFirstName(request.getFirstName());
        if (request.getLastName() != null)
            user.setLastName(request.getLastName());
        if (request.getBio() != null)
            user.setBio(request.getBio());
        if (request.getEmail() != null) {
            // Check if email is already taken by another user
            if (!user.getEmail().equals(request.getEmail()) && userRepository.existsByEmail(request.getEmail())) {
                throw new RuntimeException("Email is already registered");
            }
            user.setEmail(request.getEmail());
        }

        if (request.getProfileImage() != null) {
            if (request.getProfileImage().startsWith("http")) {
                try {
                    user.setProfileImage(imageService.downloadImage(request.getProfileImage(), "avatar"));
                } catch (Exception e) {
                    log.warn("[EXTERNAL] Failed to download avatar image: {}. Falling back to original URL.",
                            e.getMessage());
                    user.setProfileImage(request.getProfileImage());
                }
            } else {
                user.setProfileImage(request.getProfileImage());
            }
        }

        User savedUser = userRepository.save(user);
        return convertToDTO(savedUser);
    }

    public UserDTO updateUserProfile(User performingUser, Long userId, Map<String, String> profileData) {
        User targetUser = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Permission check: ADMIN can only update non-ADMIN users
        if (performingUser.getRole() == UserRole.ADMIN &&
                (targetUser.getRole() == UserRole.ADMIN || targetUser.getRole() == UserRole.SUPERADMIN)) {
            throw new RuntimeException("ADMIN can only update VIEWER and WRITER profiles");
        }

        // Prevent non-SUPERADMIN from updating SUPERADMIN profile
        if (targetUser.getRole() == UserRole.SUPERADMIN && performingUser.getRole() != UserRole.SUPERADMIN) {
            throw new RuntimeException("Only SUPERADMIN can update SUPERADMIN profile");
        }

        // Update allowed fields
        if (profileData.containsKey("firstName") && profileData.get("firstName") != null) {
            targetUser.setFirstName(profileData.get("firstName"));
        }
        if (profileData.containsKey("lastName") && profileData.get("lastName") != null) {
            targetUser.setLastName(profileData.get("lastName"));
        }
        if (profileData.containsKey("bio") && profileData.get("bio") != null) {
            targetUser.setBio(profileData.get("bio"));
        }
        if (profileData.containsKey("email") && profileData.get("email") != null) {
            String newEmail = profileData.get("email");
            if (!targetUser.getEmail().equals(newEmail) && userRepository.existsByEmail(newEmail)) {
                throw new RuntimeException("Email is already registered");
            }
            targetUser.setEmail(newEmail);
        }

        User updatedUser = userRepository.save(targetUser);
        log.info("[SERVICE] User {} profile updated by {}", targetUser.getUsername(), performingUser.getUsername());

        activityLogService.logAction(
                "UPDATE_USER_PROFILE",
                String.format("Updated profile for %s", targetUser.getUsername()),
                performingUser.getUsername());

        return convertToDTO(updatedUser);
    }

    public void changeOwnPassword(User principalUser, String currentPassword, String newPassword) {
        User user = userRepository.findById(principalUser.getId())
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!passwordEncoder.matches(currentPassword, user.getPassword())) {
            throw new RuntimeException("Current password is incorrect");
        }

        if (passwordEncoder.matches(newPassword, user.getPassword())) {
            throw new RuntimeException("New password must be different from current password");
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        activityLogService.logAction(
                "CHANGE_PASSWORD",
                "Changed own password",
                user.getUsername());
    }

    public void resetUserPassword(User performingUser, Long userId, String newPassword) {
        if (performingUser.getRole() != UserRole.ADMIN && performingUser.getRole() != UserRole.SUPERADMIN) {
            throw new RuntimeException("Only ADMIN or SUPERADMIN can reset passwords");
        }

        User targetUser = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (performingUser.getRole() == UserRole.ADMIN &&
                (targetUser.getRole() == UserRole.ADMIN || targetUser.getRole() == UserRole.SUPERADMIN)) {
            throw new RuntimeException("ADMIN can only reset passwords for WRITER or VIEWER users");
        }

        if (targetUser.getRole() == UserRole.SUPERADMIN && performingUser.getRole() != UserRole.SUPERADMIN) {
            throw new RuntimeException("Only SUPERADMIN can reset password for SUPERADMIN user");
        }

        targetUser.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(targetUser);

        activityLogService.logAction(
                "RESET_USER_PASSWORD",
                String.format("Reset password for %s", targetUser.getUsername()),
                performingUser.getUsername());
    }

    private UserDTO convertToDTO(User user) {
        UserDTO dto = modelMapper.map(user, UserDTO.class);
        dto.setRole(user.getRole().name());
        dto.setUserType(user.getUserType().name());
        dto.setCreatedAt(user.getCreatedAt());
        return dto;
    }
}
