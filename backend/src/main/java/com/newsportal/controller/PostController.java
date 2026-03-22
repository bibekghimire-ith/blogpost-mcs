package com.newsportal.controller;

import com.newsportal.dto.CreatePostRequest;
import com.newsportal.dto.PostDTO;
import com.newsportal.entity.User;
import com.newsportal.service.EmailService;
import com.newsportal.service.LikeService;
import com.newsportal.service.PostService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.io.File;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;

@RestController
@RequestMapping("/posts")
public class PostController {

    @Autowired
    private PostService postService;

    @Value("${app.upload.dir:uploads}")
    private String uploadDir;

    @Autowired
    private LikeService likeService;

    @Autowired
    private EmailService emailService;

    @Autowired
    private com.newsportal.service.ImageService imageService;

    @PostMapping("/upload-image")
    public ResponseEntity<java.util.Map<String, String>> uploadPostImage(
            @RequestParam("file") org.springframework.web.multipart.MultipartFile file) {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            if (auth == null || !(auth.getPrincipal() instanceof User)) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
            }
            String imageUrl = imageService.savePostImage(file);
            return ResponseEntity.ok(java.util.Collections.singletonMap("url", imageUrl));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    @PostMapping
    public ResponseEntity<PostDTO> createPost(@RequestBody CreatePostRequest request) {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            if (auth == null || !(auth.getPrincipal() instanceof User)) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
            }
            User author = (User) auth.getPrincipal();
            PostDTO post = postService.createPost(request, author);
            return ResponseEntity.status(HttpStatus.CREATED).body(post);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(null);
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<PostDTO> updatePost(@PathVariable Long id, @RequestBody CreatePostRequest request) {
        try {
            User author = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
            PostDTO post = postService.updatePost(id, request, author);
            return ResponseEntity.ok(post);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(null);
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deletePost(@PathVariable Long id) {
        try {
            User author = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
            postService.deletePost(id, author);
            return ResponseEntity.ok("Post deleted successfully");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    @PutMapping("/{id}/archive")
    public ResponseEntity<String> archivePost(@PathVariable Long id) {
        try {
            User author = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
            postService.archivePost(id, author);
            return ResponseEntity.ok("Post archived successfully");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    @PutMapping("/{id}/unarchive")
    public ResponseEntity<String> unarchivePost(@PathVariable Long id) {
        try {
            User author = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
            postService.unarchivePost(id, author);
            return ResponseEntity.ok("Post unarchived successfully");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    @GetMapping("/slug/{slug}")
    public ResponseEntity<PostDTO> getPostBySlug(@PathVariable String slug) {
        try {
            PostDTO post = postService.getPostBySlug(slug);
            postService.incrementViewCount(post.getId());
            return ResponseEntity.ok(post);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(null);
        }
    }

    @GetMapping
    public ResponseEntity<Page<PostDTO>> getAllPosts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            Page<PostDTO> posts = postService.getAllPublishedPosts(page, size);
            return ResponseEntity.ok(posts);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(null);
        }
    }

    @GetMapping("/admin")
    public ResponseEntity<Page<PostDTO>> getAllPostsAdmin(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            if (auth == null || !(auth.getPrincipal() instanceof User)) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
            }
            User user = (User) auth.getPrincipal();
            if (!user.getRole().name().equals("ADMIN") && !user.getRole().name().equals("SUPERADMIN") &&
                    !user.getRole().name().equals("WRITER")) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
            }
            Page<PostDTO> posts = postService.getAllPostsAdmin(page, size);
            return ResponseEntity.ok(posts);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(null);
        }
    }

    @GetMapping("/search")
    public ResponseEntity<Page<PostDTO>> searchPosts(
            @RequestParam String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            Page<PostDTO> posts = postService.searchPosts(keyword, page, size);
            return ResponseEntity.ok(posts);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(null);
        }
    }

    @GetMapping("/trending")
    public ResponseEntity<List<PostDTO>> getTrendingPosts() {
        try {
            List<PostDTO> posts = postService.getTrendingPosts();
            return ResponseEntity.ok(posts);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(null);
        }
    }

    @GetMapping("/category/{categoryId}")
    public ResponseEntity<Page<PostDTO>> getPostsByCategory(
            @PathVariable Long categoryId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            Page<PostDTO> posts = postService.getPostsByCategory(categoryId, page, size);
            return ResponseEntity.ok(posts);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(null);
        }
    }

    @PostMapping("/{postId}/like")
    public ResponseEntity<String> likePost(@PathVariable Long postId) {
        try {
            User user = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
            likeService.likePost(postId, user);
            return ResponseEntity.ok("Post liked successfully");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    @PostMapping("/{postId}/unlike")
    public ResponseEntity<String> unlikePost(@PathVariable Long postId) {
        try {
            User user = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
            likeService.unlikePost(postId, user);
            return ResponseEntity.ok("Post unliked successfully");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    @GetMapping("/debug/uploads")
    public ResponseEntity<List<String>> listUploads() {
        File dir = new File(uploadDir);
        if (dir.exists() && dir.isDirectory()) {
            String[] files = dir.list();
            return ResponseEntity.ok(files != null ? Arrays.asList(files) : Collections.emptyList());
        }
        return ResponseEntity.ok(Collections
                .singletonList("Directory not found: " + uploadDir + " (Absolute: " + dir.getAbsolutePath() + ")"));
    }
}
