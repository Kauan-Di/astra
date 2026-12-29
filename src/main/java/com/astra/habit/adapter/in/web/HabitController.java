package com.astra.habit.adapter.in.web;

import com.astra.habit.application.port.in.CreateHabitUseCase;
import com.astra.habit.application.port.in.DeleteHabitUseCase;
import com.astra.habit.application.port.in.HabitResponse;
import com.astra.habit.application.port.in.ListHabitsQuery;
import com.astra.habit.application.port.in.MarkHabitUseCase;
import com.astra.habit.application.port.in.UpdateHabitUseCase;
import com.astra.shared.CurrentUserProvider;
import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/habits")
class HabitController {

    private final ListHabitsQuery listHabitsQuery;
    private final CreateHabitUseCase createHabitUseCase;
    private final UpdateHabitUseCase updateHabitUseCase;
    private final DeleteHabitUseCase deleteHabitUseCase;
    private final MarkHabitUseCase markHabitUseCase;
    private final CurrentUserProvider currentUserProvider;

    HabitController(ListHabitsQuery listHabitsQuery, CreateHabitUseCase createHabitUseCase,
                    UpdateHabitUseCase updateHabitUseCase, DeleteHabitUseCase deleteHabitUseCase,
                    MarkHabitUseCase markHabitUseCase, CurrentUserProvider currentUserProvider) {
        this.listHabitsQuery = listHabitsQuery;
        this.createHabitUseCase = createHabitUseCase;
        this.updateHabitUseCase = updateHabitUseCase;
        this.deleteHabitUseCase = deleteHabitUseCase;
        this.markHabitUseCase = markHabitUseCase;
        this.currentUserProvider = currentUserProvider;
    }

    @GetMapping
    List<HabitResponse> list() {
        return listHabitsQuery.list(currentUserProvider.currentUserId());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    HabitResponse create(@Valid @RequestBody SaveHabitRequest request) {
        return createHabitUseCase.create(request.toCommand(currentUserProvider.currentUserId()));
    }

    @PutMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void update(@PathVariable UUID id, @Valid @RequestBody SaveHabitRequest request) {
        updateHabitUseCase.update(id, request.toCommand(currentUserProvider.currentUserId()));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@PathVariable UUID id) {
        deleteHabitUseCase.delete(currentUserProvider.currentUserId(), id);
    }

    @PutMapping("/{id}/checks/{day}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void mark(@PathVariable UUID id, @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate day) {
        markHabitUseCase.mark(currentUserProvider.currentUserId(), id, day);
    }

    @DeleteMapping("/{id}/checks/{day}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void unmark(@PathVariable UUID id, @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate day) {
        markHabitUseCase.unmark(currentUserProvider.currentUserId(), id, day);
    }
}
