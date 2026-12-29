package com.astra.habit.application.port.in;

public interface CreateHabitUseCase {

    HabitResponse create(SaveHabitCommand command);
}
