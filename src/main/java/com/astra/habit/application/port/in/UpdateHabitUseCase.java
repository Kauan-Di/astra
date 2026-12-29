package com.astra.habit.application.port.in;

import java.util.UUID;

public interface UpdateHabitUseCase {

    void update(UUID habitId, SaveHabitCommand command);
}
