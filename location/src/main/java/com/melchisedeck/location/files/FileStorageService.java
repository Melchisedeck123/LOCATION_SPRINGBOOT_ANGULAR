package com.melchisedeck.location.files;

import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.UUID;

@Service
public class FileStorageService {

    private final Path root;

    public FileStorageService(StorageProperties props) throws IOException {
        this.root = Path.of(props.getUploadDir());
        Files.createDirectories(this.root); // crée le dossier s’il n’existe pas
    }

    public String save(MultipartFile file) throws IOException {
        if (file == null || file.isEmpty()) {
            return null;
        }

        String ext = StringUtils.getFilenameExtension(file.getOriginalFilename());
        String name = UUID.randomUUID() + (ext != null ? "." + ext.toLowerCase() : "");
        Path dest = root.resolve(name).normalize();

        Files.copy(file.getInputStream(), dest, StandardCopyOption.REPLACE_EXISTING);

        // retourne le chemin public (utilisé pour afficher la photo dans le front)
        return "/uploads/" + name;
    }
}
