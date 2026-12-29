import { useEffect, useState } from "react"
import type { FormEvent } from "react"
import { Trash2 } from "lucide-react"
import { api } from "@/lib/api"
import { invalidateHabits } from "@/lib/queryClient"
import type { Habit } from "@/lib/types"
import { FormModal } from "@/components/FormModal"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Stepper } from "@/components/ui/stepper"

export function HabitModal({ open, habit, onClose }: { open: boolean; habit: Habit | null; onClose: () => void }) {
  const [name, setName] = useState("")
  const [target, setTarget] = useState(5)
  const [saving, setSaving] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    setName(habit?.name ?? "")
    setTarget(habit?.weeklyTarget ?? 5)
    setConfirming(false)
    setError(null)
  }, [open, habit])

  async function run(request: () => Promise<unknown>, failure: string) {
    setError(null)
    setSaving(true)
    try {
      await request()
      await invalidateHabits()
      onClose()
    } catch {
      setError(failure)
    } finally {
      setSaving(false)
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (saving) return
    if (!name.trim()) {
      setError("Dê um nome ao hábito.")
      return
    }
    const body = { name: name.trim(), weeklyTarget: target }
    void run(
      () => (habit ? api.put(`/habits/${habit.id}`, body) : api.post("/habits", body)),
      "Não foi possível salvar o hábito.",
    )
  }

  return (
    <FormModal
      open={open}
      title={habit ? "Editar hábito" : "Novo hábito"}
      submitLabel={habit ? "Salvar" : "Criar hábito"}
      savingLabel="Salvando..."
      saving={saving}
      error={error}
      onClose={onClose}
      onSubmit={onSubmit}
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor="habit-name">Nome</Label>
        <Input
          id="habit-name"
          autoFocus
          maxLength={80}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ler 20 páginas"
        />
      </div>
      <div className="flex items-center justify-between gap-4">
        <div>
          <Label>Meta semanal</Label>
          <p className="mt-1 text-xs text-muted-foreground">Quantos dias por semana.</p>
        </div>
        <Stepper value={target} onChange={setTarget} min={1} max={7} aria-label="Dias por semana" />
      </div>
      {habit && (
        <Button
          type="button"
          variant={confirming ? "destructive" : "ghost"}
          size="sm"
          className="w-fit"
          disabled={saving}
          onClick={() =>
            confirming
              ? void run(() => api.delete(`/habits/${habit.id}`), "Não foi possível excluir o hábito.")
              : setConfirming(true)
          }
        >
          <Trash2 data-icon="inline-start" />
          {confirming ? "Confirmar exclusão do histórico" : "Excluir hábito"}
        </Button>
      )}
    </FormModal>
  )
}
