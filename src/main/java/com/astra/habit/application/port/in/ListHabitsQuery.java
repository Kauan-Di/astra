package com.astra.habit.application.port.in;

import java.util.List;
import java.util.UUID;

public interface ListHabitsQuery {

    List<HabitResponse> list(UUID userId);
}
