import { useState } from "react"
import type { ReactNode } from "react"
import { useQuery } from "@tanstack/react-query"
import { motion, useReducedMotion } from "motion/react"
import { ChevronLeft, ChevronRight, TrendingDown, TrendingUp } from "lucide-react"
import { useCountUp } from "@/hooks/use-count-up"
import { formatShortDay, formatWeekday } from "@/lib/format"
import { weekDays } from "@/lib/habitStats"
import { buildHabitReport, MIN_SAMPLE_DAYS, REPORT_WEEKS } from "@/lib/habitReport"
import { heatmapQuery } from "@/lib/queryClient"
import { addDays } from "@/lib/studyStats"
import type { TrackedHabit } from "@/lib/types"
import { cn, enterAt } from "@/lib/utils"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"

function weekLabel(start: Date) {
  const end = addDays(start, 6)
  return `${start.getMonth() === end.getMonth() ? start.getDate() : formatShortDay(start)} – ${formatShortDay(end)}`
}

const minutes = (value: number) => `${Math.floor(value / 60)}h ${String(value % 60).padStart(2, "0")}`

function Block({ title, hint, delay, children }: { title: string; hint: string; delay: number; children: ReactNode }) {
  const reducedMotion = useReducedMotion()
  return (
    <motion.section {...enterAt(delay, reducedMotion)} className="flex min-w-0 flex-col gap-5 rounded-2xl border p-5 sm:p-6">
      <div>
        <h2 className="text-sm font-medium">{title}</h2>
        <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>
      </div>
      {children}
    </motion.section>
  )
}

function Bar({ value, className, delay = 0 }: { value: number; className: string; delay?: number }) {
  const reducedMotion = useReducedMotion()
  return (
    <motion.div
      className={cn("w-full rounded-md", className)}
      initial={reducedMotion ? false : { height: 0 }}
      animate={{ height: `${Math.max(4, value)}%` }}
      transition={reducedMotion ? { duration: 0 } : { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    />
  )
}

function Summary({ label, total, previous, children }: { label: string; total: number | null; previous: number | null; children: ReactNode }) {
  const reducedMotion = useReducedMotion()
  const animated = Math.round(useCountUp(total ?? 0, reducedMotion ? 1 : 800, reducedMotion ? (total ?? 0) : 0))
  const delta = total !== null && previous !== null ? total - previous : null

  return (
    <motion.section {...enterAt(0, reducedMotion)} className="flex flex-col gap-4 rounded-2xl border p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium tabular-nums">{label}</p>
        {children}
      </div>
      {total === null ? (
        <p className="text-sm text-muted-foreground">Nenhum hábito acompanhado nesta semana.</p>
      ) : (
        <div className="flex flex-wrap items-end gap-x-5 gap-y-2">
          <p className="text-[3.5rem] leading-none font-semibold tracking-[-0.045em] tabular-nums sm:text-7xl">
            {animated}
            <span className="ml-0.5 text-2xl font-medium text-muted-foreground sm:text-3xl">%</span>
          </p>
          <div className="pb-1">
            <p className="text-sm">da meta da semana</p>
            {delta !== null && (
              <p className={cn("flex items-center gap-1 text-xs tabular-nums", delta > 0 ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground")}>
                {delta > 0 && <TrendingUp className="size-3.5" />}
                {delta < 0 && <TrendingDown className="size-3.5" />}
                {delta === 0 ? "igual à anterior" : `${Math.abs(delta)} ${Math.abs(delta) === 1 ? "ponto" : "pontos"} ${delta > 0 ? "acima" : "abaixo"} da anterior`}
              </p>
            )}
          </div>
        </div>
      )}
    </motion.section>
  )
}

export function WeeklyReport({ habits }: { habits: TrackedHabit[] }) {
  const reducedMotion = useReducedMotion()
  const focus = useQuery(heatmapQuery)
  const [back, setBack] = useState(0)

  if (focus.isPending) return <Skeleton className="h-64 w-full rounded-2xl" />
  if (focus.isError && !focus.data) return <p className="text-destructive">Não foi possível carregar o tempo de foco.</p>

  const report = buildHabitReport(habits, focus.data ?? [], new Date())
  const first = report.percents.findIndex((p) => p !== null)

  if (first === -1) {
    return (
      <p className="rounded-2xl border border-dashed px-6 py-16 text-center text-sm text-muted-foreground">
        O relatório aparece quando houver marcações em uma semana já fechada.
      </p>
    )
  }

  const last = REPORT_WEEKS - 1
  const week = Math.max(first, last - back)
  const rates = report.weekdays.filter((rate) => rate !== null)
  const best = Math.max(...rates)
  const worst = Math.min(...rates)
  const dayNames = weekDays(report.weekStarts[0])

  return (
    <div className="flex flex-col gap-6">
      <Summary label={weekLabel(report.weekStarts[week])} total={report.percents[week]} previous={week > 0 ? report.percents[week - 1] : null}>
        <div className="flex gap-1">
          <Button type="button" variant="ghost" size="icon-sm" aria-label="Semana anterior" disabled={week <= first} onClick={() => setBack(Math.min(last - first, last - week + 1))}>
            <ChevronLeft />
          </Button>
          <Button type="button" variant="ghost" size="icon-sm" aria-label="Próxima semana" disabled={week >= last} onClick={() => setBack(Math.max(0, last - week - 1))}>
            <ChevronRight />
          </Button>
        </div>
      </Summary>

      <Block title="Por hábito" hint="Semana selecionada e as 8 últimas" delay={0.08}>
        <div className="divide-y">
          {report.rows.map((habit) => {
            const selected = habit.weeks[week]
            const met = selected !== null && selected.done >= selected.goal
            return (
              <div key={habit.id} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{habit.name}</p>
                  <p className={cn("text-xs text-muted-foreground tabular-nums", met && "text-emerald-600 dark:text-emerald-400")}>
                    {selected === null ? "Ainda não acompanhado" : `${selected.done}/${selected.goal}`}
                    {met && " · meta batida"}
                  </p>
                </div>
                <div className="flex h-10 w-32 shrink-0 items-end gap-1 sm:w-48" aria-hidden="true">
                  {habit.weeks.map((value, i) => (
                    <div key={i} className="flex h-full flex-1 items-end">
                      <Bar
                        value={value ? (Math.min(value.done, value.goal) / value.goal) * 100 : 0}
                        delay={i * 0.03}
                        className={cn(value && value.done >= value.goal ? "bg-emerald-500" : "bg-muted-foreground/30", i !== week && "opacity-40")}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </Block>

      <div className="grid gap-6 lg:grid-cols-2">
        <Block title="Seus dias" hint="Quanto você cumpre em cada dia, nas últimas 8 semanas" delay={0.16}>
          <div className="flex h-36 items-end gap-2">
            {report.weekdays.map((rate, i) => {
              const short = formatWeekday(dayNames[i], "short")
              const color = best !== worst && rate === best ? "bg-emerald-500" : best !== worst && rate === worst ? "bg-amber-500" : "bg-muted-foreground/30"
              return (
                <div key={short} className="flex h-full flex-1 flex-col items-center gap-2" title={rate === null ? "Sem dados" : `${rate}%`}>
                  <div className="flex w-full flex-1 items-end">
                    {rate !== null && <Bar value={rate} delay={i * 0.05} className={color} />}
                  </div>
                  <span className="text-[10px] text-muted-foreground">{short}</span>
                </div>
              )
            })}
          </div>
          <p className="text-sm">
            {best === worst ? (
              "Ainda não há diferença entre os dias."
            ) : (
              <>
                Seu melhor dia é <span className="font-medium">{formatWeekday(dayNames[report.weekdays.indexOf(best)], "long")}</span> ({best}%). O mais fraco é{" "}
                <span className="font-medium">{formatWeekday(dayNames[report.weekdays.indexOf(worst)], "long")}</span> ({worst}%).
              </>
            )}
          </p>
        </Block>

        <Block title="Hábitos e foco" hint="Média de foco por dia, nas últimas 8 semanas" delay={0.24}>
          {report.focusByHabit.length === 0 && (
            <p className="text-sm text-muted-foreground">
              Aparece quando um hábito tiver pelo menos {MIN_SAMPLE_DAYS} dias feitos e {MIN_SAMPLE_DAYS} não feitos, com sessões de foco no período.
            </p>
          )}
          {report.focusByHabit.map((item) => {
            const difference = item.withHabit - item.without
            const scale = Math.max(item.withHabit, item.without)
            return (
              <div key={item.id} className="flex flex-col gap-2">
                <p className="text-sm">
                  Nos dias com <span className="font-medium">{item.name}</span>, você focou{" "}
                  {difference === 0 ? "o mesmo tempo." : `${Math.abs(difference)} min a ${difference > 0 ? "mais" : "menos"}.`}
                </p>
                {[
                  { label: "Com", value: item.withHabit, color: "bg-emerald-500" },
                  { label: "Sem", value: item.without, color: "bg-muted-foreground/30" },
                ].map((row) => (
                  <div key={row.label} className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="w-7">{row.label}</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                      <motion.div
                        className={cn("h-full rounded-full", row.color)}
                        initial={reducedMotion ? false : { width: 0 }}
                        animate={{ width: `${(row.value / scale) * 100}%` }}
                        transition={{ duration: reducedMotion ? 0 : 0.7, ease: [0.22, 1, 0.36, 1] }}
                      />
                    </div>
                    <span className="w-12 text-right tabular-nums">{minutes(row.value)}</span>
                  </div>
                ))}
                <p className="text-[11px] text-muted-foreground">
                  {item.withDays} dias com · {item.withoutDays} dias sem
                </p>
              </div>
            )
          })}
        </Block>
      </div>
    </div>
  )
}
