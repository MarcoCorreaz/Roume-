package com.roume.backend.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.util.List;

@Configuration
public class CorsConfig implements WebMvcConfigurer {

    private final RoumeProperties props;

    public CorsConfig(RoumeProperties props) {
        this.props = props;
    }

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        List<String> origins = props.getCors().getAllowedOrigins();
        String[] originArray = (origins == null || origins.isEmpty())
                ? new String[]{"http://localhost:5173", "https://roume-3611b.web.app"}
                : origins.toArray(new String[0]);

        registry.addMapping("/api/**")
                .allowedOrigins(originArray)
                .allowedMethods("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
                .allowedHeaders("*")
                .allowCredentials(false)
                .maxAge(3600);
    }
}
