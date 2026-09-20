import { z } from 'zod'
import * as versionedStorage from './versionedStorage'

const STORAGE_KEY = 'folio_paused_goals'

const PausedGoalSchema = z.object({
  goalId: z.string(),
  pausedAt: z.string(),
})

const PausedGoalsSchema = z.array(PausedGoalSchema)

type PausedGoal = z.infer<typeof PausedGoalSchema>

/** Load the IDs of goals paused on this device. */
export function loadPausedGoalIds(): string[] {
  if (typeof window === 'undefined') return []
  const stored = versionedStorage.get(STORAGE_KEY, PausedGoalsSchema)
  return (stored as PausedGoal[] | null)?.map(goal => goal.goalId) ?? []
}

/** Pause a goal without changing its financial record. */
export function pauseGoal(goalId: string): void {
  const pausedGoals = (versionedStorage.get(STORAGE_KEY, PausedGoalsSchema) as PausedGoal[] | null) ?? []
  if (pausedGoals.some(goal => goal.goalId === goalId)) return

  versionedStorage.set(
    STORAGE_KEY,
    [...pausedGoals, { goalId, pausedAt: new Date().toISOString() }],
    PausedGoalsSchema
  )
}

/** Resume a paused goal. */
export function resumeGoal(goalId: string): void {
  const pausedGoals = (versionedStorage.get(STORAGE_KEY, PausedGoalsSchema) as PausedGoal[] | null) ?? []
  versionedStorage.set(
    STORAGE_KEY,
    pausedGoals.filter(goal => goal.goalId !== goalId),
    PausedGoalsSchema
  )
}

/** Check whether a goal is paused on this device. */
export function isGoalPaused(goalId: string): boolean {
  return loadPausedGoalIds().includes(goalId)
}
