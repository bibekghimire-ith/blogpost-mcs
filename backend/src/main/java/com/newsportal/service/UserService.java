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

        // Logic: Only SUPERADMIN can promote/demote to ADMIN or SUPERUSER/SUPERADMIN
        if (targetRole == UserRole.ADMIN || targetRole == UserRole.SUPERUSER || targetRole == UserRole.SUPERADMIN) {
            if (performingUser.getRole() != UserRole.SUPERADMIN) {
                throw new RuntimeException("Unauthorized: Only SUPERADMIN can assign administrative roles");
            }
        }

        // Prevent non-SUPERADMIN from modifying a SUPERADMIN user's role
        if (targetUser.getRole() == UserRole.SUPERADMIN && performingUser.getRole() != UserRole.SUPERADMIN) {
            throw new RuntimeException("Unauthorized: Cannot modify role of a SUPERADMIN user");
        }

        targetUser.setRole(targetRole);
        User updatedUser = userRepository.save(targetUser);
        log.info("[SERVICE] User {} role updated to {} by {}", targetUser.getUsername(), targetRole,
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

    private UserDTO convertToDTO(User user) {
        UserDTO dto = modelMapper.map(user, UserDTO.class);
        dto.setRole(user.getRole().name());
        dto.setUserType(user.getUserType().name());
        dto.setCreatedAt(user.getCreatedAt());
        return dto;
    }
}
