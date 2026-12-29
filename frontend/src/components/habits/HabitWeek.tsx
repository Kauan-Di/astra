import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { ChevronLeft, ChevronRight, Flame } from "lucide-react"
import { useCountUp } from "@/hooks/use-count-up"
import { formatShortDay, formatWeekday } from "@/lib/format"
import { checksInWeek, weekDays, weekStart, weekStreak } from "@/lib/habitStats"
import { addDays, dayKey } from "@/lib/studyStats"
import type { TrackedHabit } from "@/lib/types"
import { cn, enterAt, gridItem, gridStagger } from "@/lib/utils"
import { HabitCheck } from "@/components/habits/HabitCheck"
import { Button } from "@/components/ui/button"

export type WeekPosition = { offset: number; direction: number }

const HISTORY_WEEKS = 52
const ROW = "lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-center lg:gap-6"

function Stat({
  label,
  value,
  suffix,
  progress,
  delay,
}: {
  label: string
  value: number
  suffix: string
  progress: number
  delay: number
}) {
  const reducedMotion = useReducedMotion()
  const animated = Math.round(useCountUp(value, reducedMotion ? 1 : 700, reducedMotion ? value : 0))
  return (
    <motion.div {...enterAt(delay, reducedMotion)} className="flex flex-col gap-3 rounded-2xl border p-4 sm:p-5">
      <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{label}</p>
      <p className="text-3xl font-semibold tracking-[-0.03em] tabular-nums">
        {animated}
        <span className="ml-1 text-base font-medium text-muted-foreground">{suffix}</span>
      </p>
      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
        <motion.div
          className={cn("h-full rounded-full", progress >= 1 ? "bg-emerald-500" : "bg-foreground/80")}
          initial={reducedMotion ? false : { width: 0 }}
          animate={{ width: `${Math.min(1, progress) * 100}%` }}
          transition={{ duration: reducedMotion ? 0 : 0.7, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
    </motion.div>
  )
}

function HabitRow({
  habit,
  days,
  today,
  direction,
  onEdit,
  onToggle,
}: {
  habit: TrackedHabit
  days: Date[]
  today: Date
  direction: number
  onEdit: () => void
  onToggle: (day: string, done: boolean) => void
}) {
  const reducedMotion = useReducedMotion()
  const { checked } = habit
  const todayKey = dayKey(today)
  const count = checksInWeek(checked, days[0])
  const met = count >= habit.weeklyTarget
  const streak = weekStreak(checked, habit.weeklyTarget, today)

  return (
    <div className={cn("flex flex-col gap-4 px-4 py-4 sm:px-6", ROW)}>
      <div className="flex min-w-0 flex-col gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onEdit}
            title={`Editar ${habit.name}`}
            className="truncate text-left font-medium tracking-tight underline-offset-4 hover:underline"
          >
            {habit.name}
          </button>
          {streak > 0 && (
            <span
              title={`${streak} ${streak === 1 ? "semana seguida" : "semanas seguidas"} batendo a meta`}
              className="flex shrink-0 items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-xs font-medium text-amber-600 tabular-nums dark:text-amber-400"
            >
              <Flame className="size-3" />
              {streak} sem
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <div className="h-1 w-28 overflow-hidden rounded-full bg-muted">
            <motion.div
              className={cn("h-full rounded-full", met ? "bg-emerald-500" : "bg-foreground/70")}
              initial={false}
              animate={{ width: `${Math.min(1, count / habit.weeklyTarget) * 100}%` }}
              transition={reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 180, damping: 24 }}
            />
          </div>
          <span className={cn("text-xs text-muted-foreground tabular-nums", met && "text-emerald-600 dark:text-emerald-400")}>
            {count}/{habit.weeklyTarget}
            {met && " · meta batida"}
          </span>
        </div>
      </div>

      <motion.div
        key={dayKey(days[0])}
        initial={direction === 0 || reducedMotion ? false : { opacity: 0, x: direction * 24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="grid grid-cols-7 justify-items-center"
      >
        {days.map((day) => {
          const key = dayKey(day)
          return (
            <div key={key} className="flex flex-col items-center gap-1">
              <span className="text-[10px] text-muted-foreground lg:hidden">{formatWeekday(day, "short")}</span>
              <HabitCheck
                checked={checked.has(key)}
                today={key === todayKey}
                disabled={key > todayKey}
                label={`${habit.name}, ${day.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}`}
                onToggle={() => onToggle(key, !checked.has(key))}
              />
            </div>
          )
        })}
      </motion.div>
    </div>
  )
}

export function HabitWeek({
  habits,
  week,
  onWeekChange,
  onEdit,
  onToggle,
}: {
  habits: TrackedHabit[]
  week: WeekPosition
  onWeekChange: (change: (week: WeekPosition) => WeekPosition) => void
  onEdit: (habit: TrackedHabit) => void
  onToggle: (habitId: string, day: string, done: boolean) => void
}) {
  const reducedMotion = useReducedMotion()
  const today = new Date()
  const todayKey = dayKey(today)
  const currentStart = weekStart(today)
  const days = weekDays(addDays(currentStart, week.offset * 7))

  const doneToday = habits.filter((h) => h.checked.has(todayKey)).length
  const weekGoal = habits.reduce((sum, h) => sum + h.weeklyTarget, 0)
  const weekDone = habits.reduce((sum, h) => sum + Math.min(h.weeklyTarget, checksInWeek(h.checked, currentStart)), 0)
  const weekPercent = weekGoal ? Math.round((weekDone / weekGoal) * 100) : 0
  const bestStreak = Math.max(0, ...habits.map((h) => weekStreak(h.checked, h.weeklyTarget, today)))

  const move = (step: number) => onWeekChange((w) => ({ offset: w.offset + step, direction: step }))

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Hoje" value={doneToday} suffix={`de ${habits.length}`} progress={doneToday / habits.length} delay={0} />
        <Stat label="Semana" value={weekPercent} suffix="%" progress={weekPercent / 100} delay={0.08} />
        <Stat
          label="Melhor sequência"
          value={bestStreak}
          suffix={bestStreak === 1 ? "semana" : "semanas"}
          progress={bestStreak / 4}
          delay={0.16}
        />
      </div>

      <motion.section {...enterAt(0.24, reducedMotion)} className="overflow-hidden rounded-2xl border">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3 sm:px-6">
          <p className="text-sm font-medium tabular-nums">
            {formatShortDay(days[0])} – {formatShortDay(days[6])}
          </p>
          <div className="flex items-center gap-1">
            <AnimatePresence initial={false}>
              {week.offset !== 0 && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => onWeekChange((w) => ({ offset: 0, direction: w.offset < 0 ? 1 : -1 }))}
                  >
                    Semana atual
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Semana anterior"
              disabled={week.offset <= -HISTORY_WEEKS}
              onClick={() => move(-1)}
            >
              <ChevronLeft />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Próxima semana"
              disabled={week.offset >= 0}
              onClick={() => move(1)}
            >
              <ChevronRight />
            </Button>
          </div>
        </div>

        <div className={cn("hidden border-b px-6 py-2", ROW)}>
          <span className="text-xs text-muted-foreground">Hábito</span>
          <div className="grid grid-cols-7 justify-items-center text-xs text-muted-foreground">
            {days.map((day) => (
              <span key={dayKey(day)} className={cn(dayKey(day) === todayKey && "font-semibold text-foreground")}>
                {formatWeekday(day, "short")} {day.getDate()}
              </span>
            ))}
          </div>
        </div>

        <motion.div className="divide-y" variants={gridStagger} initial="hidden" animate="show">
          {habits.map((habit) => (
            <motion.div key={habit.id} variants={gridItem}>
              <HabitRow
                habit={habit}
                days={days}
                today={today}
                direction={week.direction}
                onEdit={() => onEdit(habit)}
                onToggle={(day, done) => onToggle(habit.id, day, done)}
              />
            </motion.div>
          ))}
        </motion.div>
      </motion.section>
    </>
  )
}
