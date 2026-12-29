import { checksInWeek, weekDays, weekStart } from "./habitStats.ts"
import { addDays, dayKey } from "./studyStats.ts"

export const REPORT_WEEKS = 8
export const MIN_SAMPLE_DAYS = 7

type ReportHabit = {
  id: string
  name: string
  weeklyTarget: number
  createdAt: string
  checked: ReadonlySet<string>
}

const average = (values: number[]) => Math.round(values.reduce((sum, v) => sum + v, 0) / values.length)

export function buildHabitReport(habits: ReportHabit[], focus: { day: string; minutes: number }[], today: Date) {
  const currentStart = weekStart(today)
  const weekStarts = Array.from({ length: REPORT_WEEKS }, (_, i) => addDays(currentStart, (i - REPORT_WEEKS) * 7))
  const days = weekStarts.flatMap(weekDays)
  const minutesByDay = new Map(focus.map((f) => [f.day, f.minutes]))

  const rows = habits.map((habit) => {
    const since = [dayKey(new Date(habit.createdAt)), ...habit.checked].sort()[0]
    const tracked = days.filter((d) => dayKey(d) >= since)
    return {
      id: habit.id,
      name: habit.name,
      target: habit.weeklyTarget,
      checked: habit.checked,
      tracked,
      weeks: weekStarts.map((start) => {
        const available = weekDays(start).filter((d) => dayKey(d) >= since).length
        if (!available) return null
        return { done: checksInWeek(habit.checked, start), goal: Math.min(habit.weeklyTarget, available) }
      }),
    }
  })

  const percents = weekStarts.map((_, week) => {
    const active = rows.flatMap((row) => row.weeks[week] ?? [])
    const goal = active.reduce((sum, w) => sum + w.goal, 0)
    if (!goal) return null
    const done = active.reduce((sum, w) => sum + Math.min(w.done, w.goal), 0)
    return Math.round((done / goal) * 100)
  })

  const weekdays = Array.from({ length: 7 }, (_, weekday) => {
    let done = 0
    let total = 0
    for (const row of rows) {
      for (const day of row.tracked) {
        if ((day.getDay() + 6) % 7 !== weekday) continue
        total++
        if (row.checked.has(dayKey(day))) done++
      }
    }
    return total ? Math.round((done / total) * 100) : null
  })

  const focusByHabit = rows
    .flatMap((row) => {
      const withHabit: number[] = []
      const without: number[] = []
      for (const day of row.tracked) {
        const key = dayKey(day)
        const sample = row.checked.has(key) ? withHabit : without
        sample.push(minutesByDay.get(key) ?? 0)
      }
      if (withHabit.length < MIN_SAMPLE_DAYS || without.length < MIN_SAMPLE_DAYS) return []
      const item = {
        id: row.id,
        name: row.name,
        withHabit: average(withHabit),
        without: average(without),
        withDays: withHabit.length,
        withoutDays: without.length,
      }
      return item.withHabit || item.without ? [item] : []
    })
    .sort((a, b) => Math.abs(b.withHabit - b.without) - Math.abs(a.withHabit - a.without))
    .slice(0, 3)

  return { weekStarts, rows, percents, weekdays, focusByHabit }
}
