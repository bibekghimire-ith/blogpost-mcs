package com.newsportal.controller;

import com.newsportal.dto.UserDTO;
import com.newsportal.entity.User;
import com.newsportal.repository.UserRepository;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/users")
public class UserController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ModelMapper modelMapper;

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
    public ResponseEntity<UserDTO> updateUserProfile(@RequestBody UserDTO request) {
        try {
            User user = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

            if (request.getFirstName() != null) {
                user.setFirstName(request.getFirstName());
            }
            if (request.getLastName() != null) {
                user.setLastName(request.getLastName());
            }
            if (request.getBio() != null) {
                user.setBio(request.getBio());
            }
            if (request.getProfileImage() != null) {
                user.setProfileImage(request.getProfileImage());
            }

            User updatedUser = userRepository.save(user);
            UserDTO userDTO = modelMapper.map(updatedUser, UserDTO.class);
            userDTO.setRole(updatedUser.getRole().name());
            userDTO.setUserType(updatedUser.getUserType().name());
            return ResponseEntity.ok(userDTO);
        } catch (Exception e) {
            return ResponseEntity.status(400).body(null);
        }
    }
}
