package com.melchisedeck.location.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebMvcConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // Permet d'accéder aux images via http://localhost:8080/uploads/<nom-du-fichier>
        registry.addResourceHandler("/uploads/**")
                .addResourceLocations("file:uploads/");
    }
}
