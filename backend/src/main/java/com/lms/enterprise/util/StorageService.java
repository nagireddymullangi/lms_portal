package com.lms.enterprise.util;

import com.lms.enterprise.entity.enums.LmsEnums.StorageProvider;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

@Slf4j
@Service
public class StorageService {

    @Value("${lms.storage.provider:LOCAL}")
    private String provider;

    @Value("${lms.storage.local-dir:./uploads}")
    private String localDir;

    @Value("${lms.storage.aws-bucket:lms-enterprise-bucket}")
    private String awsBucket;

    @Value("${lms.storage.azure-container:lms-content}")
    private String azureContainer;

    public StorageResult store(MultipartFile file, String folder) throws IOException {
        String originalName = file.getOriginalFilename() != null ? file.getOriginalFilename() : "file";
        String safeFileName = UUID.randomUUID() + "_" + originalName.replaceAll("[^a-zA-Z0-9._-]", "_");

        if ("AWS_S3".equalsIgnoreCase(provider)) {
            String s3Url = String.format("https://%s.s3.amazonaws.com/%s/%s", awsBucket, folder, safeFileName);
            log.info("S3 storage strategy selected -> {}", s3Url);
            return new StorageResult(StorageProvider.AWS_S3, s3Url, file.getSize());
        }
        if ("AZURE_BLOB".equalsIgnoreCase(provider)) {
            String azureUrl = String.format("https://lmsstorage.blob.core.windows.net/%s/%s/%s", azureContainer, folder, safeFileName);
            log.info("Azure Blob storage strategy selected -> {}", azureUrl);
            return new StorageResult(StorageProvider.AZURE_BLOB, azureUrl, file.getSize());
        }

        Path targetDir = Paths.get(localDir, folder).toAbsolutePath().normalize();
        Files.createDirectories(targetDir);
        Path targetPath = targetDir.resolve(safeFileName);
        Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);
        return new StorageResult(StorageProvider.LOCAL, "/uploads/" + folder + "/" + safeFileName, file.getSize());
    }

    public Resource loadAsResource(String storedUrl) throws MalformedURLException {
        if (storedUrl == null || !storedUrl.startsWith("/uploads/")) {
            return null;
        }
        String relativePath = storedUrl.substring("/uploads/".length());
        Path base = Paths.get(localDir).toAbsolutePath().normalize();
        Path resolved = base.resolve(relativePath).normalize();
        if (!resolved.startsWith(base) || !Files.exists(resolved)) {
            return null;
        }
        return new UrlResource(resolved.toUri());
    }

    public record StorageResult(StorageProvider provider, String url, long sizeBytes) {}
}
