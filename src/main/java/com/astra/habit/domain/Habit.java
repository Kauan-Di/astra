package com.astra.habit.domain;

import java.time.OffsetDateTime;
import java.util.Objects;
import java.util.UUID;

public record Habit(UUID id, UUID userId, String name, int weeklyTarget, OffsetDateTime createdAt) {

    public Habit {
        Objects.requireNonNull(userId);
        Objects.requireNonNull(name);
        if (weeklyTarget < 1 || weeklyTarget > 7) {
            throw new IllegalArgumentException("weeklyTarget must be between 1 and 7");
        }
    }
}
