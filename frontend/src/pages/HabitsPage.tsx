import { useState } from "react"
import { CalendarCheck, Plus } from "lucide-react"
import { useHabits } from "@/hooks/useHabits"
import { dayKey } from "@/lib/studyStats"
import type { TrackedHabit } from "@/lib/types"
import { CardGridSkeleton } from "@/components/CardGridSkeleton"
import { HabitModal } from "@/components/habits/HabitModal"
import { HabitWeek } from "@/components/habits/HabitWeek"
import type { WeekPosition } from "@/components/habits/HabitWeek"
import { WeeklyReport } from "@/components/habits/WeeklyReport"
import { PillToggleButton } from "@/components/PillToggleButton"
import { Button } from "@/components/ui/button"

export function HabitsPage() {
  const { data: habits, isPending, isError, toggle } = useHabits()
  const [view, setView] = useState<"week" | "report">("week")
  const [week, setWeek] = useState<WeekPosition>({ offset: 0, direction: 0 })
  const [modal, setModal] = useState<{ open: boolean; habit: TrackedHabit | null }>({ open: false, habit: null })

  if (isPending) return <CardGridSkeleton />
  if (isError && !habits) return <p className="text-destructive">Não foi possível carregar os hábitos.</p>

  const list = habits ?? []
  const todayKey = dayKey(new Date())
  const allDone = list.length > 0 && list.every((h) => h.checked.has(todayKey))
  const create = () => setModal({ open: true, habit: null })

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Hábitos</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {allDone ? "Tudo feito hoje." : "Um dia de cada vez."}
          </p>
        </div>
        <Button type="button" className="rounded-full" onClick={create}>
          <Plus data-icon="inline-start" />
          Novo hábito
        </Button>
      </div>

      <div className="-mt-2 flex w-fit gap-1 rounded-md border bg-muted/30 p-1">
        {(
          [
            { key: "week", label: "Semana" },
            { key: "report", label: "Relatório" },
          ] as const
        ).map((tab) => (
          <PillToggleButton
            key={tab.key}
            active={view === tab.key}
            layoutId="habits-view-pill"
            onClick={() => setView(tab.key)}
            className="h-7 px-3 max-sm:h-9"
          >
            {tab.label}
          </PillToggleButton>
        ))}
      </div>

      {view === "report" ? (
        <WeeklyReport habits={list} />
      ) : list.length === 0 ? (
        <button
          type="button"
          onClick={create}
          className="flex flex-col items-center gap-3 rounded-2xl border border-dashed px-6 py-16 text-center transition-colors hover:bg-muted/20"
        >
          <CalendarCheck className="size-6 text-muted-foreground" />
          <span className="font-medium">Crie seu primeiro hábito</span>
          <span className="max-w-xs text-sm text-muted-foreground">
            Defina quantos dias por semana e marque cada vez que fizer.
          </span>
        </button>
      ) : (
        <HabitWeek
          habits={list}
          week={week}
          onWeekChange={setWeek}
          onEdit={(habit) => setModal({ open: true, habit })}
          onToggle={(habitId, day, done) => toggle({ habitId, day, done })}
        />
      )}

      <HabitModal open={modal.open} habit={modal.habit} onClose={() => setModal((m) => ({ ...m, open: false }))} />
    </div>
  )
}
