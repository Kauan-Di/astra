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
