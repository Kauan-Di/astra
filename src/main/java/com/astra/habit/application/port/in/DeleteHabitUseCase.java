package com.astra.habit.application.port.in;

import java.util.UUID;

public interface DeleteHabitUseCase {

    void delete(UUID userId, UUID habitId);
}
