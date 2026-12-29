package com.astra.habit.application.service;

import com.astra.habit.application.port.in.MarkHabitUseCase;
import com.astra.habit.application.port.out.HabitCheckPort;
import com.astra.habit.application.port.out.HabitPort;
import com.astra.shared.exception.ConflictException;
import java.time.Clock;
import java.time.LocalDate;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class MarkHabitService implements MarkHabitUseCase {

    private final HabitPort habitPort;
    private final HabitCheckPort habitCheckPort;
    private final Clock clock;

    MarkHabitService(HabitPort habitPort, HabitCheckPort habitCheckPort, Clock clock) {
        this.habitPort = habitPort;
        this.habitCheckPort = habitCheckPort;
        this.clock = clock;
    }

    @Override
    @Transactional
    public void mark(UUID userId, UUID habitId, LocalDate day) {
        OwnedHabit.require(habitPort, userId, habitId);
        if (day.isAfter(LocalDate.now(clock).plusDays(1))) {
            throw new ConflictException("Não dá para marcar um dia no futuro");
        }
        habitCheckPort.add(habitId, day);
    }

    @Override
    @Transactional
    public void unmark(UUID userId, UUID habitId, LocalDate day) {
        OwnedHabit.require(habitPort, userId, habitId);
        habitCheckPort.remove(habitId, day);
    }
}
