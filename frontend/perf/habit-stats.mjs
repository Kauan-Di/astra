import assert from "node:assert/strict"
import { checksInWeek, weekStart, weekStreak } from "../src/lib/habitStats.ts"
import { dayKey } from "../src/lib/studyStats.ts"

const sunday = new Date(2027, 0, 3, 23, 30)
assert.equal(dayKey(weekStart(sunday)), "2026-12-28")
assert.equal(dayKey(weekStart(new Date(2026, 11, 28))), "2026-12-28")

const lastTwoWeeks = new Set(["2026-12-14", "2026-12-16", "2026-12-21", "2026-12-27"])
assert.equal(checksInWeek(lastTwoWeeks, new Date(2026, 11, 21)), 2)
assert.equal(weekStreak(lastTwoWeeks, 2, new Date(2026, 11, 29)), 2)
assert.equal(weekStreak(new Set([...lastTwoWeeks, "2026-12-28", "2026-12-29"]), 2, new Date(2026, 11, 29)), 3)
assert.equal(weekStreak(lastTwoWeeks, 3, new Date(2026, 11, 29)), 0)
assert.equal(weekStreak(new Set(), 1, sunday), 0)

console.log("habit-stats ok")

{
  const { buildHabitReport } = await import("../src/lib/habitReport.ts")
  const today = new Date(2026, 11, 29)
  const range = (from, count) => Array.from({ length: count }, (_, i) => dayKey(new Date(2026, 11, from + i)))
  const habit = { id: "1", name: "Ler", weeklyTarget: 5, createdAt: "2026-12-14T12:00:00", checked: new Set([...range(14, 7), ...range(28, 1)]) }
  const focus = [...range(14, 7).map((day) => ({ day, minutes: 60 })), { day: "2026-12-22", minutes: 70 }]

  const report = buildHabitReport([habit], focus, today)
  assert.equal(dayKey(report.weekStarts.at(-1)), "2026-12-21")
  assert.deepEqual(report.rows[0].weeks.slice(-3), [null, { done: 7, goal: 5 }, { done: 0, goal: 5 }])
  assert.deepEqual(report.percents.slice(-3), [null, 100, 0])
  assert.deepEqual(report.weekdays, [50, 50, 50, 50, 50, 50, 50])
  assert.deepEqual(
    { ...report.focusByHabit[0] },
    { id: "1", name: "Ler", withHabit: 60, without: 10, withDays: 7, withoutDays: 7 },
  )

  const neverDone = buildHabitReport([{ ...habit, checked: new Set() }], focus, today)
  assert.deepEqual(neverDone.percents.slice(-3), [null, 0, 0])

  const midWeek = buildHabitReport(
    [{ ...habit, createdAt: "2026-12-24T12:00:00", checked: new Set(["2026-12-24", "2026-12-25"]) }],
    focus,
    today,
  )
  assert.deepEqual(midWeek.rows[0].weeks.at(-1), { done: 2, goal: 4 })
  assert.deepEqual(midWeek.weekdays, [null, null, null, 100, 100, 0, 0])

  const createdThisWeek = buildHabitReport(
    [{ ...habit, createdAt: "2026-12-29T12:00:00", checked: new Set() }],
    focus,
    today,
  )
  assert.ok(createdThisWeek.percents.every((p) => p === null))
  console.log("habit-report ok")
}
