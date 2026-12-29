package com.astra.habit.application.service;

import com.astra.habit.application.port.in.SaveHabitCommand;
import com.astra.habit.application.port.in.UpdateHabitUseCase;
import com.astra.habit.application.port.out.HabitPort;
import com.astra.habit.domain.Habit;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class UpdateHabitService implements UpdateHabitUseCase {

    private final HabitPort habitPort;

    UpdateHabitService(HabitPort habitPort) {
        this.habitPort = habitPort;
    }

    @Override
    @Transactional
    public void update(UUID habitId, SaveHabitCommand command) {
        OwnedHabit.require(habitPort, command.userId(), habitId);
        habitPort.save(new Habit(habitId, command.userId(), command.name(), command.weeklyTarget(), null));
    }
}
