package com.newsportal.service;

import org.imgscalr.Scalr;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;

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

        String fileDownloadUri = ServletUriComponentsBuilder.fromCurrentContextPath()
                .path("/uploads/avatars/")
                .path(newFilename)
                .toUriString();

        return fileDownloadUri;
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

        String fileDownloadUri = ServletUriComponentsBuilder.fromCurrentContextPath()
                .path("/uploads/posts/")
                .path(newFilename)
                .toUriString();

        return fileDownloadUri;
    }
}
