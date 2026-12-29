package com.astra.habit.application.service;

import com.astra.habit.application.port.out.HabitPort;
import com.astra.habit.domain.Habit;
import com.astra.shared.exception.NotFoundException;
import java.util.UUID;

final class OwnedHabit {

    private OwnedHabit() {
    }

    static Habit require(HabitPort habitPort, UUID userId, UUID habitId) {
        return habitPort.load(userId, habitId)
                .orElseThrow(() -> new NotFoundException("Hábito não encontrado"));
    }
}
