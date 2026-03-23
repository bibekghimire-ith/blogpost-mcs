package com.newsportal.service;

import com.newsportal.config.AppProperties;
import com.newsportal.dto.*;
import com.newsportal.entity.NotificationType;
import com.newsportal.entity.Post;
import com.newsportal.entity.PostStatus;
import com.newsportal.entity.User;
import com.newsportal.repository.CategoryRepository;
import com.newsportal.repository.PostRepository;
import com.newsportal.repository.SubcategoryRepository;
import com.newsportal.util.SlugUtil;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;

import jakarta.persistence.criteria.Predicate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
public class PostService {

    @Autowired
    private PostRepository postRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private SubcategoryRepository subcategoryRepository;

    @Autowired
    private ImageService imageService;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private ModelMapper modelMapper;

    @Autowired
    private AppProperties appProperties;

    @Autowired
    private ActivityLogService activityLogService;

    public PostDTO createPost(CreatePostRequest request, User author) {
        Post post = new Post();
        post.setTitle(request.getTitle());
        post.setSlug(SlugUtil.generateSlug(request.getTitle()));
        post.setContent(request.getContent());
        post.setExcerpt(request.getExcerpt());

        log.info("[SERVICE] Creating new post: '{}' by user: {}", request.getTitle(), author.getUsername());

        if (request.getFeaturedImage() != null && !request.getFeaturedImage().trim().isEmpty()) {
            if (request.getFeaturedImage().startsWith("http")) {
                try {
                    post.setFeaturedImage(imageService.downloadImage(request.getFeaturedImage(), "post"));
                } catch (Exception e) {
                    log.warn("[EXTERNAL] Failed to download featured image: {}. Falling back to original URL.",
                            e.getMessage());
                    post.setFeaturedImage(request.getFeaturedImage());
                }
            } else {
                post.setFeaturedImage(request.getFeaturedImage());
            }
        }

        if (request.getAdditionalImages() != null) {
            List<String> processedImages = request.getAdditionalImages().stream().map(img -> {
                if (img != null && img.startsWith("http")) {
                    try {
                        return imageService.downloadImage(img, "post");
                    } catch (Exception e) {
                        log.warn("[EXTERNAL] Failed to download additional image: {}. Falling back to original URL.",
                                e.getMessage());
                        return img;
                    }
                }
                return img;
            }).collect(Collectors.toList());
            post.setAdditionalImages(processedImages);
        }

        post.setStatus(PostStatus.valueOf(request.getStatus()));
        post.setAuthor(author);

        post.setCategory(categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Category not found")));

        if (request.getSubcategoryId() != null) {
            post.setSubcategory(subcategoryRepository.findById(request.getSubcategoryId())
                    .orElseThrow(() -> new RuntimeException("Subcategory not found")));
        }

        Post savedPost = postRepository.save(post);

        activityLogService.logAction(
                "CREATE_POST",
                String.format("Created post '%s'", savedPost.getTitle()),
                author.getUsername());

        // Notify all users when a new post is PUBLISHED
        if (savedPost.getStatus() == PostStatus.PUBLISHED) {
            notificationService.createNotificationForAllUsers(author, NotificationType.NEW_POST, savedPost);
        }

        return convertToDTO(savedPost);
    }

    public PostDTO updatePost(Long postId, CreatePostRequest request, User author) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found"));

        if (!post.getAuthor().getId().equals(author.getId()) &&
                !author.getRole().name().equals("ADMIN") &&
                !author.getRole().name().equals("SUPERADMIN")) {
            throw new RuntimeException("You do not have permission to update this post");
        }

        post.setTitle(request.getTitle());
        post.setSlug(SlugUtil.generateSlug(request.getTitle()));
        post.setContent(request.getContent());
        post.setExcerpt(request.getExcerpt());

        log.info("[SERVICE] Updating post id: {} by user: {}", postId, author.getUsername());

        if (request.getFeaturedImage() != null && !request.getFeaturedImage().trim().isEmpty()) {
            if (request.getFeaturedImage().startsWith("http")) {
                try {
                    post.setFeaturedImage(imageService.downloadImage(request.getFeaturedImage(), "post"));
                } catch (Exception e) {
                    log.warn("[EXTERNAL] Failed to download featured image: {}. Falling back to original URL.",
                            e.getMessage());
                    post.setFeaturedImage(request.getFeaturedImage());
                }
            } else {
                post.setFeaturedImage(request.getFeaturedImage());
            }
        }

        if (request.getAdditionalImages() != null) {
            List<String> processedImages = request.getAdditionalImages().stream().map(img -> {
                if (img != null && img.startsWith("http")) {
                    try {
                        return imageService.downloadImage(img, "post");
                    } catch (Exception e) {
                        log.warn("[EXTERNAL] Failed to download additional image: {}. Falling back to original URL.",
                                e.getMessage());
                        return img;
                    }
                }
                return img;
            }).collect(Collectors.toList());
            post.setAdditionalImages(processedImages);
        }

        log.info("[SERVICE] Updating post id: {} by user: {}", postId, author.getUsername());

        PostStatus oldStatus = post.getStatus();
        post.setStatus(PostStatus.valueOf(request.getStatus()));

        Post updatedPost = postRepository.save(post);

        activityLogService.logAction(
                "UPDATE_POST",
                String.format("Updated post '%s'", updatedPost.getTitle()),
                author.getUsername());

        // Notify ALL users if post status transitioned to PUBLISHED
        if (oldStatus != PostStatus.PUBLISHED && updatedPost.getStatus() == PostStatus.PUBLISHED) {
            notificationService.createNotificationForAllUsers(author, NotificationType.NEW_POST, updatedPost);
        }

        return convertToDTO(updatedPost);
    }

    public PostDTO getPostBySlug(String slug) {
        Post post = postRepository.findBySlug(slug)
                .orElseThrow(() -> new RuntimeException("Post not found"));

        post.setViewCount(post.getViewCount() + 1);
        postRepository.save(post);

        return convertToDTO(post);
    }

    public Page<PostDTO> getAllPublishedPosts(int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("publishedAt").descending());
        return postRepository.findByStatus(PostStatus.PUBLISHED, pageable)
                .map(this::convertToDTO);
    }

    public Page<PostDTO> getAllPostsAdmin(int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        User user = (User) org.springframework.security.core.context.SecurityContextHolder.getContext()
                .getAuthentication().getPrincipal();
        if (user.getRole() == com.newsportal.entity.UserRole.WRITER) {
            return postRepository.findByAuthor(user, pageable).map(this::convertToDTO);
        }
        return postRepository.findAll(pageable).map(this::convertToDTO);
    }

    public Page<PostDTO> searchPosts(String keyword, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("publishedAt").descending());

        Specification<Post> spec = (root, query, cb) -> {
            Predicate statusPredicate = cb.equal(root.get("status"), PostStatus.PUBLISHED);

            if (keyword == null || keyword.trim().isEmpty()) {
                return statusPredicate;
            }

            String[] tokens = keyword.trim().toLowerCase().split("\\s+");
            Predicate finalPredicate = cb.conjunction();

            for (String token : tokens) {
                String likePattern = "%" + token + "%";
                Predicate titleMatch = cb.like(cb.lower(root.get("title")), likePattern);
                Predicate contentMatch = cb.like(cb.lower(root.get("content")), likePattern);
                Predicate excerptMatch = cb.like(cb.lower(root.get("excerpt")), likePattern);

                Predicate tokenMatch = cb.or(titleMatch, contentMatch, excerptMatch);
                finalPredicate = cb.and(finalPredicate, tokenMatch);
            }

            return cb.and(statusPredicate, finalPredicate);
        };

        return postRepository.findAll(spec, pageable)
                .map(this::convertToDTO);
    }

    public List<PostDTO> getTrendingPosts() {
        LocalDateTime startDate = LocalDateTime.now().minusDays(appProperties.getTrending().getDays());
        Pageable pageable = PageRequest.of(0, appProperties.getTrending().getLimit());
        List<Post> trendingPosts = postRepository.findTrendingPosts(startDate, pageable);
        // Filter out archived posts
        trendingPosts = trendingPosts.stream()
                .filter(p -> p.getStatus() != PostStatus.ARCHIVED)
                .collect(Collectors.toList());

        if (trendingPosts.isEmpty()) {
            pageable = PageRequest.of(0, appProperties.getTrending().getLimit(), Sort.by("viewCount").descending());
            trendingPosts = postRepository.findByStatus(PostStatus.PUBLISHED, pageable)
                    .getContent()
                    .stream()
                    .filter(p -> p.getStatus() != PostStatus.ARCHIVED)
                    .collect(Collectors.toList());
        }

        return trendingPosts.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public Page<PostDTO> getPostsByCategory(Long categoryId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return postRepository.findByCategoryIdAndStatus(categoryId, PostStatus.PUBLISHED, pageable)
                .map(this::convertToDTO);
    }

    public void deletePost(Long postId, User author) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found"));

        if (!post.getAuthor().getId().equals(author.getId()) &&
                !author.getRole().name().equals("ADMIN") &&
                !author.getRole().name().equals("SUPERADMIN")) {
            throw new RuntimeException("You do not have permission to delete this post");
        }

        log.info("[SERVICE] Deleting post id: {} by user: {}", postId, author.getUsername());
        activityLogService.logAction(
                "DELETE_POST",
                String.format("Deleted post '%s'", post.getTitle()),
                author.getUsername());
        postRepository.delete(post);
    }

    public void archivePost(Long postId, User author) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found"));

        if (!author.getRole().name().equals("ADMIN") && !author.getRole().name().equals("SUPERADMIN")) {
            throw new RuntimeException("Only admins can archive posts");
        }

        post.setStatus(PostStatus.ARCHIVED);
        postRepository.save(post);
        activityLogService.logAction(
                "ARCHIVE_POST",
                String.format("Archived post '%s'", post.getTitle()),
                author.getUsername());
    }

    public void unarchivePost(Long postId, User author) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found"));

        if (!author.getRole().name().equals("ADMIN") && !author.getRole().name().equals("SUPERADMIN")) {
            throw new RuntimeException("Only admins can unarchive posts");
        }

        if (post.getStatus() != PostStatus.ARCHIVED) {
            throw new RuntimeException("Post is not archived");
        }

        post.setStatus(PostStatus.PUBLISHED);
        postRepository.save(post);
        activityLogService.logAction(
                "UNARCHIVE_POST",
                String.format("Unarchived post '%s'", post.getTitle()),
                author.getUsername());
    }

    @Transactional
    public void incrementViewCount(Long postId) {
        postRepository.findById(postId).ifPresent(post -> {
            post.setViewCount(post.getViewCount() + 1);
            postRepository.save(post);
        });
    }

    private PostDTO convertToDTO(Post post) {
        PostDTO dto = modelMapper.map(post, PostDTO.class);
        dto.setStatus(post.getStatus().name());
        dto.setLikeCount(post.getLikeCount());
        dto.setCommentCount(post.getCommentCount());
        return dto;
    }
}
