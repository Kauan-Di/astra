import { ArrowUpRight, Check } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import { Link } from "react-router-dom"
import { useAuth } from "@/context/AuthContext"
import { useHabits } from "@/hooks/useHabits"
import { dayKey } from "@/lib/studyStats"
import { cn, enterAt } from "@/lib/utils"

export function HabitsToday() {
  const { user } = useAuth()
  const reducedMotion = useReducedMotion()
  const { data: habits = [], toggle } = useHabits(user?.plan === "PRO")
  const today = dayKey(new Date())

  if (habits.length === 0) return null

  const done = habits.filter((h) => h.checkedDays.includes(today)).length

  return (
    <motion.section {...enterAt(0.26, reducedMotion)} className="flex flex-col gap-4 rounded-2xl border p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-medium">Hábitos de hoje</h2>
          <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
            {done} de {habits.length} feitos
          </p>
        </div>
        <Link to="/habits" className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
          Ver semana
          <ArrowUpRight className="size-3.5" />
        </Link>
      </div>
      <div className="flex flex-wrap gap-2">
        {habits.map((habit) => {
          const checked = habit.checkedDays.includes(today)
          return (
            <motion.button
              key={habit.id}
              type="button"
              aria-pressed={checked}
              whileTap={reducedMotion ? undefined : { scale: 0.94 }}
              onClick={() => toggle({ habitId: habit.id, day: today, done: !checked })}
              className={cn(
                "flex min-h-10 max-w-full items-center gap-2 rounded-full border py-1.5 pr-3.5 pl-2 text-sm transition-colors",
                checked ? "border-emerald-500/40 bg-emerald-500/10" : "hover:bg-muted/40",
              )}
            >
              <span
                className={cn(
                  "flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors",
                  checked && "border-emerald-500 bg-emerald-500 text-white",
                )}
              >
                {checked && <Check className="size-3 animate-in zoom-in-50 motion-reduce:animate-none" />}
              </span>
              <span className="truncate">{habit.name}</span>
            </motion.button>
          )
        })}
      </div>
    </motion.section>
  )
}
