package com.newsportal.service;

import com.newsportal.dto.CreateUserRequest;
import com.newsportal.dto.UpdateProfileRequest;
import com.newsportal.dto.UserDTO;
import com.newsportal.entity.User;
import com.newsportal.entity.UserRole;
import com.newsportal.entity.UserType;
import com.newsportal.repository.UserRepository;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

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
                    System.err.println("Warning: Failed to download avatar image: " + e.getMessage());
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

        User savedUser = userRepository.save(user);
        return convertToDTO(savedUser);
    }

    public UserDTO updateUserRole(Long id, String roleStr) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));

        try {
            UserRole role = UserRole.valueOf(roleStr.toUpperCase());
            user.setRole(role);
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Invalid role specified");
        }

        User updatedUser = userRepository.save(user);
        return convertToDTO(updatedUser);
    }

    public void deleteUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
        userRepository.delete(user);
    }

    public UserDTO updateProfile(User user, UpdateProfileRequest request) {
        if (request.getFirstName() != null)
            user.setFirstName(request.getFirstName());
        if (request.getLastName() != null)
            user.setLastName(request.getLastName());
        if (request.getBio() != null)
            user.setBio(request.getBio());

        if (request.getProfileImage() != null) {
            if (request.getProfileImage().startsWith("http")) {
                try {
                    user.setProfileImage(imageService.downloadImage(request.getProfileImage(), "avatar"));
                } catch (Exception e) {
                    System.err.println("Warning: Failed to download avatar image: " + e.getMessage());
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
        return dto;
    }
}
