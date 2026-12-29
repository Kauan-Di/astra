package com.astra.habit.application.port.out;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

public interface HabitCheckPort {

    Map<UUID, List<LocalDate>> checkedDays(UUID userId, LocalDate since);

    void add(UUID habitId, LocalDate day);

    void remove(UUID habitId, LocalDate day);
}
