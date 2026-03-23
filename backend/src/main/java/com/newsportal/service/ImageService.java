package com.newsportal.service;

import lombok.extern.slf4j.Slf4j;
import org.imgscalr.Scalr;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;
import java.net.URL;
import java.net.HttpURLConnection;
import java.io.InputStream;
import java.io.ByteArrayInputStream;

@Slf4j
@Service
public class ImageService {

    @Value("${app.upload.dir:uploads}")
    private String uploadDir;

    public String saveAvatar(MultipartFile file) throws IOException {
        Path uploadPath = Paths.get(uploadDir, "avatars");
        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
        }

        String originalFilename = StringUtils.cleanPath(file.getOriginalFilename());
        String extension = "";
        if (originalFilename.contains(".")) {
            extension = originalFilename.substring(originalFilename.lastIndexOf("."));
        } else {
            extension = ".jpg";
        }

        String newFilename = "avatar_" + UUID.randomUUID().toString() + extension;
        Path targetLocation = uploadPath.resolve(newFilename);

        BufferedImage originalImage = ImageIO.read(file.getInputStream());
        if (originalImage == null) {
            throw new IllegalArgumentException("Invalid image file");
        }

        int minDimension = Math.min(originalImage.getWidth(), originalImage.getHeight());
        BufferedImage croppedImage = Scalr.crop(originalImage,
                (originalImage.getWidth() - minDimension) / 2,
                (originalImage.getHeight() - minDimension) / 2,
                minDimension, minDimension);

        BufferedImage resizedImage = Scalr.resize(croppedImage, Scalr.Method.QUALITY, Scalr.Mode.FIT_EXACT, 256, 256);

        String formatName = extension.replace(".", "").toLowerCase();
        if (formatName.equals("jpg") || formatName.isEmpty())
            formatName = "jpeg";

        File outputFile = targetLocation.toFile();
        ImageIO.write(resizedImage, formatName, outputFile);

        return "/api/uploads/avatars/" + newFilename;
    }

    public String savePostImage(MultipartFile file) throws IOException {
        Path uploadPath = Paths.get(uploadDir, "posts");
        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
        }

        String originalFilename = StringUtils.cleanPath(file.getOriginalFilename());
        String extension = "";
        if (originalFilename.contains(".")) {
            extension = originalFilename.substring(originalFilename.lastIndexOf("."));
        } else {
            extension = ".jpg";
        }

        String newFilename = "post_" + UUID.randomUUID().toString() + extension;
        Path targetLocation = uploadPath.resolve(newFilename);

        BufferedImage originalImage = ImageIO.read(file.getInputStream());
        if (originalImage == null) {
            throw new IllegalArgumentException("Invalid image file");
        }

        // Resize if width is larger than 1200px, otherwise keep original
        BufferedImage finalImage = originalImage;
        if (originalImage.getWidth() > 1200) {
            finalImage = Scalr.resize(originalImage, Scalr.Method.QUALITY, Scalr.Mode.FIT_TO_WIDTH, 1200);
        }

        String formatName = extension.replace(".", "").toLowerCase();
        if (formatName.equals("jpg") || formatName.isEmpty())
            formatName = "jpeg";

        File outputFile = targetLocation.toFile();
        ImageIO.write(finalImage, formatName, outputFile);

        return "/api/uploads/posts/" + newFilename;
    }

    public String downloadImage(String imageUrl, String type) throws IOException {
        return downloadImageWithRedirects(imageUrl, type, 0);
    }

    private String downloadImageWithRedirects(String imageUrl, String type, int redirectCount) throws IOException {
        if (redirectCount > 5) {
            throw new IOException("Too many redirects");
        }

        log.debug("[EXTERNAL] Initiating download from: {}", imageUrl);
        URL url = new URL(imageUrl);
        HttpURLConnection connection = (HttpURLConnection) url.openConnection();

        // We handle redirects manually since HttpURLConnection does not cross protocols
        // (http->https)
        connection.setInstanceFollowRedirects(false);
        connection.setRequestProperty("User-Agent",
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36");
        connection.connect();

        int responseCode = connection.getResponseCode();

        if (responseCode == HttpURLConnection.HTTP_MOVED_TEMP
                || responseCode == HttpURLConnection.HTTP_MOVED_PERM
                || responseCode == HttpURLConnection.HTTP_SEE_OTHER
                || responseCode == 307 || responseCode == 308) {

            String newUrl = connection.getHeaderField("Location");
            if (newUrl != null) {
                log.debug("[EXTERNAL] Following redirect: {} -> {}", imageUrl, newUrl);
                return downloadImageWithRedirects(newUrl, type, redirectCount + 1);
            }
        }

        if (responseCode != HttpURLConnection.HTTP_OK) {
            throw new IOException("Failed to download image. Server returned HTTP code: " + responseCode);
        }

        String contentType = connection.getContentType();
        log.info("[EXTERNAL] Response: code={}, contentType={}", responseCode, contentType);
        if (contentType == null
                || (!contentType.startsWith("image/") && !contentType.startsWith("application/octet-stream"))) {
            throw new IOException("URL does not point to a valid image format. Content-Type: " + contentType);
        }

        try (InputStream in = connection.getInputStream()) {
            String extension = ".jpg";
            if (contentType.equals("image/png"))
                extension = ".png";
            else if (contentType.equals("image/webp"))
                extension = ".webp";
            else if (contentType.equals("image/gif"))
                extension = ".gif";

            String originalFilename = "downloaded" + extension;
            byte[] content = in.readAllBytes();

            MultipartFile customFile = new CustomMultipartFile(
                    "file",
                    originalFilename,
                    contentType,
                    content);

            if ("avatar".equals(type)) {
                return saveAvatar(customFile);
            } else {
                return savePostImage(customFile);
            }
        }
    }

    private static class CustomMultipartFile implements MultipartFile {
        private final String name;
        private final String originalFilename;
        private final String contentType;
        private final byte[] content;

        public CustomMultipartFile(String name, String originalFilename, String contentType, byte[] content) {
            this.name = name;
            this.originalFilename = originalFilename;
            this.contentType = contentType;
            this.content = content;
        }

        @Override
        public String getName() {
            return name;
        }

        @Override
        public String getOriginalFilename() {
            return originalFilename;
        }

        @Override
        public String getContentType() {
            return contentType;
        }

        @Override
        public boolean isEmpty() {
            return content == null || content.length == 0;
        }

        @Override
        public long getSize() {
            return content.length;
        }

        @Override
        public byte[] getBytes() throws IOException {
            return content;
        }

        @Override
        public InputStream getInputStream() throws IOException {
            return new ByteArrayInputStream(content);
        }

        @Override
        public void transferTo(File dest) throws IOException, IllegalStateException {
            java.nio.file.Files.write(dest.toPath(), content);
        }
    }
}
