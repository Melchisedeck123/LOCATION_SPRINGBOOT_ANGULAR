package com.melchisedeck.location.api;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
public class HelloController {

    // Accessible uniquement aux ADMIN
    @GetMapping("/api/hello")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, String> hello() {
        return Map.of(
                "message", "Hello, secured world! 🚀",
                "role", "ADMIN only"
        );
    }
}
