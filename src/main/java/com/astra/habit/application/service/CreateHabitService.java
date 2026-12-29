package com.astra.habit.application.service;

import com.astra.habit.application.port.in.CreateHabitUseCase;
import com.astra.habit.application.port.in.HabitResponse;
import com.astra.habit.application.port.in.SaveHabitCommand;
import com.astra.habit.application.port.out.HabitPort;
import com.astra.habit.domain.Habit;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class CreateHabitService implements CreateHabitUseCase {

    private final HabitPort habitPort;

    CreateHabitService(HabitPort habitPort) {
        this.habitPort = habitPort;
    }

    @Override
    @Transactional
    public HabitResponse create(SaveHabitCommand command) {
        Habit habit = habitPort.save(new Habit(null, command.userId(), command.name(), command.weeklyTarget(), null));
        return HabitResponse.from(habit, List.of());
    }
}
