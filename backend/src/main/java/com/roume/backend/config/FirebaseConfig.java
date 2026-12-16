package com.roume.backend.config;

import com.google.auth.oauth2.GoogleCredentials;
import com.google.cloud.firestore.Firestore;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.cloud.FirestoreClient;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.io.ByteArrayInputStream;
import java.io.FileInputStream;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;

@Configuration
public class FirebaseConfig {

    private static final Logger log = LoggerFactory.getLogger(FirebaseConfig.class);

    @Bean
    public FirebaseContext firebaseContext(RoumeProperties props) {
        String mode = props.getStorage().getMode() != null
                ? props.getStorage().getMode().trim().toLowerCase()
                : "auto";
        String projectId = props.getFirebase().getProjectId();

        if ("memory".equals(mode)) {
            log.info("ROUME_STORAGE_MODE=memory: iniciando com repositório em memória (Firebase Admin desativado).");
            return FirebaseContext.disabled(projectId);
        }

        try {
            GoogleCredentials credentials = resolveCredentials(props);
            if (credentials == null) {
                if ("firestore".equals(mode)) {
                    throw new IllegalStateException(
                            "ROUME_STORAGE_MODE=firestore exige GOOGLE_APPLICATION_CREDENTIALS ou FIREBASE_SERVICE_ACCOUNT_JSON."
                    );
                }
                log.info(
                        "Credenciais Firebase Admin não informadas; iniciando em modo local em memória para o projeto '{}'. " +
                        "Defina GOOGLE_APPLICATION_CREDENTIALS para persistência direta no Cloud Firestore.",
                        projectId
                );
                return FirebaseContext.disabled(projectId);
            }

            FirebaseApp app;
            if (FirebaseApp.getApps().isEmpty()) {
                FirebaseOptions options = FirebaseOptions.builder()
                        .setCredentials(credentials)
                        .setProjectId(projectId)
                        .build();
                app = FirebaseApp.initializeApp(options);
            } else {
                app = FirebaseApp.getInstance();
            }

            Firestore firestore = FirestoreClient.getFirestore(app);
            FirebaseAuth auth = FirebaseAuth.getInstance(app);
            log.info("Firebase Admin SDK inicializado com sucesso para o projeto '{}'.", projectId);
            return new FirebaseContext(true, projectId, firestore, auth);
        } catch (Exception ex) {
            if ("firestore".equals(mode)) {
                throw new IllegalStateException("Falha ao inicializar Firebase Admin SDK: " + ex.getMessage(), ex);
            }
            log.warn("Falha ao carregar credenciais Firebase ({}). Usando modo local em memória.", ex.getMessage());
            return FirebaseContext.disabled(projectId);
        }
    }

    private GoogleCredentials resolveCredentials(RoumeProperties props) throws Exception {
        String rawJson = props.getFirebase().getCredentialsJson();
        if (rawJson != null && !rawJson.isBlank()) {
            try (InputStream is = new ByteArrayInputStream(rawJson.getBytes(StandardCharsets.UTF_8))) {
                return GoogleCredentials.fromStream(is);
            }
        }

        String pathStr = props.getFirebase().getCredentialsPath();
        if (pathStr != null && !pathStr.isBlank()) {
            Path p = Path.of(pathStr.trim());
            if (Files.isRegularFile(p)) {
                try (InputStream is = new FileInputStream(p.toFile())) {
                    return GoogleCredentials.fromStream(is);
                }
            }
        }
        return null;
    }
}
