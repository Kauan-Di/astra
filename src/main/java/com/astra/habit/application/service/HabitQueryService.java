package com.astra.habit.application.service;

import com.astra.habit.application.port.in.ExportHabitsQuery;
import com.astra.habit.application.port.in.HabitResponse;
import com.astra.habit.application.port.in.ListHabitsQuery;
import com.astra.habit.application.port.out.HabitCheckPort;
import com.astra.habit.application.port.out.HabitPort;
import com.astra.shared.ExportRow;
import java.time.Clock;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
class HabitQueryService implements ListHabitsQuery, ExportHabitsQuery {

    private static final int HISTORY_WEEKS = 53;

    private final HabitPort habitPort;
    private final HabitCheckPort habitCheckPort;
    private final Clock clock;

    HabitQueryService(HabitPort habitPort, HabitCheckPort habitCheckPort, Clock clock) {
        this.habitPort = habitPort;
        this.habitCheckPort = habitCheckPort;
        this.clock = clock;
    }

    @Override
    public List<HabitResponse> list(UUID userId) {
        return withChecks(userId, LocalDate.now(clock).minusWeeks(HISTORY_WEEKS));
    }

    @Override
    public List<Map<String, Object>> exportHabits(UUID userId) {
        return withChecks(userId, LocalDate.EPOCH).stream()
                .map(habit -> ExportRow.of("name", habit.name(), "weeklyTarget", habit.weeklyTarget(),
                        "checkedDays", habit.checkedDays()))
                .toList();
    }

    private List<HabitResponse> withChecks(UUID userId, LocalDate since) {
        Map<UUID, List<LocalDate>> checks = habitCheckPort.checkedDays(userId, since);
        return habitPort.loadByUser(userId).stream()
                .map(habit -> HabitResponse.from(habit, checks.getOrDefault(habit.id(), List.of())))
                .toList();
    }
}
