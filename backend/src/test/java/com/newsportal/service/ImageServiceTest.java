package com.newsportal.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.nio.file.Path;

import javax.imageio.ImageIO;

import static org.junit.jupiter.api.Assertions.*;

public class ImageServiceTest {

    private ImageService imageService;

    @TempDir
    Path tempDir;

    @BeforeEach
    void setUp() {
        imageService = new ImageService();
        ReflectionTestUtils.setField(imageService, "uploadDir", tempDir.toAbsolutePath().toString());
    }

    @Test
    void testSaveAvatar() throws Exception {
        // Create a dummy image
        BufferedImage img = new BufferedImage(300, 300, BufferedImage.TYPE_INT_RGB);
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        ImageIO.write(img, "jpg", baos);

        MockMultipartFile file = new MockMultipartFile(
                "file",
                "test.jpg",
                "image/jpeg",
                baos.toByteArray());

        String result = "";
        try {
            MockHttpServletRequest request = new MockHttpServletRequest();
            RequestContextHolder.setRequestAttributes(new ServletRequestAttributes(request));

            result = imageService.saveAvatar(file);
        } finally {
            RequestContextHolder.resetRequestAttributes();
        }

        assertNotNull(result);
        assertTrue(result.contains("/uploads/avatars/avatar_"));
        assertTrue(result.endsWith(".jpg"));

        File dir = tempDir.resolve("avatars").toFile();
        assertTrue(dir.exists());
        assertTrue(dir.listFiles().length > 0);
    }

    @Test
    void testSavePostImage() throws Exception {
        // Create a dummy image wide enough to trigger resize
        BufferedImage img = new BufferedImage(1500, 800, BufferedImage.TYPE_INT_RGB);
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        ImageIO.write(img, "png", baos);

        MockMultipartFile file = new MockMultipartFile(
                "file",
                "test-post.png",
                "image/png",
                baos.toByteArray());

        String result = "";
        try {
            MockHttpServletRequest request = new MockHttpServletRequest();
            RequestContextHolder.setRequestAttributes(new ServletRequestAttributes(request));

            result = imageService.savePostImage(file);
        } finally {
            RequestContextHolder.resetRequestAttributes();
        }

        assertNotNull(result);
        assertTrue(result.contains("/uploads/posts/post_"));
        assertTrue(result.endsWith(".png"));

        File dir = tempDir.resolve("posts").toFile();
        assertTrue(dir.exists());
        File[] files = dir.listFiles();
        assertNotNull(files);
        assertTrue(files.length > 0);
    }
}
