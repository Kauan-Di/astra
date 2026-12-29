import { dayKey } from "./studyStats.ts"

export function addDays(date: Date, days: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
}

export function weekStart(date: Date) {
  return addDays(date, -((date.getDay() + 6) % 7))
}

export function weekDays(start: Date) {
  return Array.from({ length: 7 }, (_, i) => addDays(start, i))
}

export function checksInWeek(checked: ReadonlySet<string>, start: Date) {
  return weekDays(start).filter((day) => checked.has(dayKey(day))).length
}

export function weekStreak(checked: ReadonlySet<string>, target: number, today: Date) {
  const current = weekStart(today)
  let streak = checksInWeek(checked, current) >= target ? 1 : 0
  for (let start = addDays(current, -7); checksInWeek(checked, start) >= target; start = addDays(start, -7)) streak++
  return streak
}
