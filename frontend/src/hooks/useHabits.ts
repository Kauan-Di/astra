import { useMutation, useQuery } from "@tanstack/react-query"
import { toast } from "sonner"
import { api } from "@/lib/api"
import { habitsQuery, invalidateHabits, queryClient, queryKeys } from "@/lib/queryClient"
import type { Habit } from "@/lib/types"

const mutationKey = ["habit-check"]

const withChecked = (habits: Habit[]) => habits.map((habit) => ({ ...habit, checked: new Set(habit.checkedDays) }))

type Toggle = { habitId: string; day: string; done: boolean }

export function useHabits(enabled = true) {
  const result = useQuery({ ...habitsQuery, enabled, select: withChecked })
  const toggle = useMutation({
    mutationKey,
    scope: { id: "habit-check" },
    mutationFn: ({ habitId, day, done }: Toggle) => {
      const url = `/habits/${habitId}/checks/${day}`
      return done ? api.put(url) : api.delete(url)
    },
    onMutate: async ({ habitId, day, done }: Toggle) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.habits })
      queryClient.setQueryData<Habit[]>(queryKeys.habits, (habits) =>
        habits?.map((habit) => {
          if (habit.id !== habitId) return habit
          const others = habit.checkedDays.filter((d) => d !== day)
          return { ...habit, checkedDays: done ? [...others, day] : others }
        }),
      )
    },
    onError: () => {
      toast.error("Não foi possível salvar a marcação.")
    },
    onSettled: () => {
      if (queryClient.isMutating({ mutationKey }) === 1) return invalidateHabits()
    },
  })

  return { ...result, toggle: toggle.mutate }
}
