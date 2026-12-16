package com.roume.backend.domain;

public enum UrgencyLevel {
    BAIXA(1),
    MEDIA(2),
    ALTA(3),
    CRITICA(4);

    private final int weight;

    UrgencyLevel(int weight) {
        this.weight = weight;
    }

    public int getWeight() {
        return weight;
    }
}
