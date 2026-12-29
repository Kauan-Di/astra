import { useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { cn } from "@/lib/utils"

export function HabitCheck({
  checked,
  label,
  today,
  disabled,
  onToggle,
}: {
  checked: boolean
  label: string
  today?: boolean
  disabled?: boolean
  onToggle: () => void
}) {
  const reducedMotion = useReducedMotion()
  const [burst, setBurst] = useState(0)

  return (
    <motion.button
      type="button"
      aria-label={label}
      aria-pressed={checked}
      disabled={disabled}
      whileTap={reducedMotion ? undefined : { scale: 0.86 }}
      onClick={() => {
        if (!checked) setBurst((n) => n + 1)
        onToggle()
      }}
      className={cn(
        "relative flex size-10 items-center justify-center rounded-xl border outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50",
        "disabled:pointer-events-none disabled:border-dashed disabled:border-muted-foreground/30",
        !checked && "hover:border-emerald-500/50 hover:bg-emerald-500/5",
        !checked && today && "border-foreground/40",
        checked && "border-emerald-500",
      )}
    >
      <AnimatePresence initial={false}>
        {checked && (
          <motion.span
            key="fill"
            className="absolute inset-0 rounded-[11px] bg-emerald-500"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.4 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.4 }}
            transition={reducedMotion ? { duration: 0.15 } : { type: "spring", stiffness: 520, damping: 24 }}
          />
        )}
      </AnimatePresence>
      {checked && burst > 0 && !reducedMotion && (
        <motion.span
          key={burst}
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-xl border-2 border-emerald-500"
          initial={{ opacity: 0.8, scale: 1 }}
          animate={{ opacity: 0, scale: 1.7 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        />
      )}
      <svg viewBox="0 0 24 24" aria-hidden className="relative size-5 fill-none stroke-white">
        <motion.path
          d="M5 12.5l4.5 4.5L19 7.5"
          strokeWidth="2.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={false}
          animate={{ pathLength: checked ? 1 : 0, opacity: checked ? 1 : 0 }}
          transition={reducedMotion ? { duration: 0 } : { duration: 0.28, ease: "easeOut", delay: checked ? 0.08 : 0 }}
        />
      </svg>
    </motion.button>
  )
}
