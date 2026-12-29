package com.astra.habit.application.port.out;

import com.astra.habit.domain.Habit;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface HabitPort {

    List<Habit> loadByUser(UUID userId);

    Optional<Habit> load(UUID userId, UUID habitId);

    Habit save(Habit habit);

    void delete(UUID habitId);
}
