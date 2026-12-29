package com.astra.habit.application.port.in;

import java.time.LocalDate;
import java.util.UUID;

public interface MarkHabitUseCase {

    void mark(UUID userId, UUID habitId, LocalDate day);

    void unmark(UUID userId, UUID habitId, LocalDate day);
}
