package com.astra.habit.application.port.in;

import com.astra.habit.domain.Habit;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

public record HabitResponse(UUID id, String name, int weeklyTarget, OffsetDateTime createdAt,
                            List<LocalDate> checkedDays) {

    public static HabitResponse from(Habit habit, List<LocalDate> checkedDays) {
        return new HabitResponse(habit.id(), habit.name(), habit.weeklyTarget(), habit.createdAt(),
                checkedDays);
    }
}
