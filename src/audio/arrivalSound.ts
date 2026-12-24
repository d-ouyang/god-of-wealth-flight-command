import type { DeliveryKind } from '../store/missionStats'

export type ArrivalSound = 'bells' | 'collect'

/** China deliveries ring the New Year bells; collections clink like coins. */
export function arrivalSound(kind: DeliveryKind): ArrivalSound {
  return kind === 'collect' ? 'collect' : 'bells'
}
