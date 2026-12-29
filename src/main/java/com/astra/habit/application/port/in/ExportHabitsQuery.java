package com.astra.habit.application.port.in;

import java.util.List;
import java.util.Map;
import java.util.UUID;

public interface ExportHabitsQuery {

    List<Map<String, Object>> exportHabits(UUID userId);
}
