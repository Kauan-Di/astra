package com.astra.habit.adapter.in.privacy;

import com.astra.habit.application.port.in.ExportHabitsQuery;
import com.astra.privacy.application.port.out.ExportUserDataPort;
import com.astra.shared.ExportRow;
import java.util.Map;
import java.util.UUID;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

@Component
@Order(9)
class HabitDataExportAdapter implements ExportUserDataPort {

    private final ExportHabitsQuery exportHabitsQuery;

    HabitDataExportAdapter(ExportHabitsQuery exportHabitsQuery) {
        this.exportHabitsQuery = exportHabitsQuery;
    }

    @Override
    public Map<String, Object> export(UUID userId) {
        return ExportRow.of("habits", exportHabitsQuery.exportHabits(userId));
    }
}
