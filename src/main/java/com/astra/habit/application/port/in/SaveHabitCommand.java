package com.astra.habit.application.port.in;

import java.util.UUID;

public record SaveHabitCommand(UUID userId, String name, int weeklyTarget) {
}
