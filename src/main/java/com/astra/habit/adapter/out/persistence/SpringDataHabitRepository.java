package com.astra.habit.adapter.out.persistence;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

interface SpringDataHabitRepository extends JpaRepository<HabitJpaEntity, UUID> {

    List<HabitJpaEntity> findByUserIdOrderByCreatedAtAscIdAsc(UUID userId);

    Optional<HabitJpaEntity> findByIdAndUserId(UUID id, UUID userId);

    @Query(value = "select c.habit_id as habitId, c.check_date as day from habit_check c "
            + "join habit h on h.id = c.habit_id where h.user_id = :userId and c.check_date >= :since "
            + "order by c.check_date", nativeQuery = true)
    List<CheckView> findChecks(@Param("userId") UUID userId, @Param("since") LocalDate since);

    @Modifying
    @Query(value = "insert into habit_check (habit_id, check_date) values (:habitId, :day) on conflict do nothing",
            nativeQuery = true)
    void addCheck(@Param("habitId") UUID habitId, @Param("day") LocalDate day);

    @Modifying
    @Query(value = "delete from habit_check where habit_id = :habitId and check_date = :day", nativeQuery = true)
    void removeCheck(@Param("habitId") UUID habitId, @Param("day") LocalDate day);

    interface CheckView {
        UUID getHabitId();

        LocalDate getDay();
    }
}
