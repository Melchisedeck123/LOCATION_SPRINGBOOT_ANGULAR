package com.melchisedeck.location.files;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Data
@Component
@ConfigurationProperties(prefix = "storage")
public class StorageProperties {
    /** Dossier de sauvegarde défini dans application.properties */
    private String uploadDir = "uploads";
}
