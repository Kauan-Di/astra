package com.astra.habit.adapter.in.web;

import com.astra.habit.application.port.in.SaveHabitCommand;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.UUID;

record SaveHabitRequest(
        @NotBlank @Size(max = 80) String name,
        @NotNull @Min(1) @Max(7) Integer weeklyTarget
) {

    SaveHabitCommand toCommand(UUID userId) {
        return new SaveHabitCommand(userId, name.strip(), weeklyTarget);
    }
}
