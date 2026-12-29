package com.astra.habit.adapter.out.persistence;

import com.astra.habit.application.port.out.HabitCheckPort;
import com.astra.habit.application.port.out.HabitPort;
import com.astra.habit.domain.Habit;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.stereotype.Component;

@Component
class HabitPersistenceAdapter implements HabitPort, HabitCheckPort {

    private final SpringDataHabitRepository repository;

    HabitPersistenceAdapter(SpringDataHabitRepository repository) {
        this.repository = repository;
    }

    @Override
    public List<Habit> loadByUser(UUID userId) {
        return repository.findByUserIdOrderByCreatedAtAscIdAsc(userId).stream().map(this::toDomain).toList();
    }

    @Override
    public Optional<Habit> load(UUID userId, UUID habitId) {
        return repository.findByIdAndUserId(habitId, userId).map(this::toDomain);
    }

    @Override
    public Habit save(Habit habit) {
        HabitJpaEntity entity = habit.id() == null
                ? new HabitJpaEntity(habit.userId())
                : repository.findById(habit.id()).orElseThrow();
        entity.setName(habit.name());
        entity.setWeeklyTarget(habit.weeklyTarget());
        return toDomain(repository.saveAndFlush(entity));
    }

    @Override
    public void delete(UUID habitId) {
        repository.deleteById(habitId);
    }

    @Override
    public Map<UUID, List<LocalDate>> checkedDays(UUID userId, LocalDate since) {
        return repository.findChecks(userId, since).stream()
                .collect(Collectors.groupingBy(SpringDataHabitRepository.CheckView::getHabitId,
                        Collectors.mapping(SpringDataHabitRepository.CheckView::getDay, Collectors.toList())));
    }

    @Override
    public void add(UUID habitId, LocalDate day) {
        repository.addCheck(habitId, day);
    }

    @Override
    public void remove(UUID habitId, LocalDate day) {
        repository.removeCheck(habitId, day);
    }

    private Habit toDomain(HabitJpaEntity entity) {
        return new Habit(entity.getId(), entity.getUserId(), entity.getName(), entity.getWeeklyTarget(),
                entity.getCreatedAt());
    }
}
