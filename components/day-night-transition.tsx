// Since we're removing the day/night toggle, we can simplify this component
// to just return null since it won't be used anymore

interface DayNightTransitionProps {
  timeOfDay: string
  onTransition: () => void
  onTransitionComplete: () => void
  duration?: number
}

export function DayNightTransition({
  timeOfDay,
  onTransition,
  onTransitionComplete,
  duration = 3000,
}: DayNightTransitionProps) {
  // This component is no longer needed since we're only using night mode
  return null
}
