package com.roume.backend.config;

import com.google.cloud.firestore.Firestore;
import com.google.firebase.auth.FirebaseAuth;

public class FirebaseContext {

    private final boolean enabled;
    private final String projectId;
    private final Firestore firestore;
    private final FirebaseAuth firebaseAuth;

    public FirebaseContext(boolean enabled, String projectId, Firestore firestore, FirebaseAuth firebaseAuth) {
        this.enabled = enabled;
        this.projectId = projectId;
        this.firestore = firestore;
        this.firebaseAuth = firebaseAuth;
    }

    public static FirebaseContext disabled(String projectId) {
        return new FirebaseContext(false, projectId, null, null);
    }

    public boolean isEnabled() {
        return enabled;
    }

    public String getProjectId() {
        return projectId;
    }

    public Firestore getFirestore() {
        return firestore;
    }

    public FirebaseAuth getFirebaseAuth() {
        return firebaseAuth;
    }
}
