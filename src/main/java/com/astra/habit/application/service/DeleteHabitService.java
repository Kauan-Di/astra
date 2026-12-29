package com.astra.habit.application.service;

import com.astra.habit.application.port.in.DeleteHabitUseCase;
import com.astra.habit.application.port.out.HabitPort;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class DeleteHabitService implements DeleteHabitUseCase {

    private final HabitPort habitPort;

    DeleteHabitService(HabitPort habitPort) {
        this.habitPort = habitPort;
    }

    @Override
    @Transactional
    public void delete(UUID userId, UUID habitId) {
        OwnedHabit.require(habitPort, userId, habitId);
        habitPort.delete(habitId);
    }
}
