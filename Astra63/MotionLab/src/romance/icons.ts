import {
  Coffee, MessagesSquare, HeartPulse, Drama, Camera, HeartHandshake, Gift, HeartCrack,
  type LucideIcon,
} from 'lucide-react'
import type { RomanceGroup } from './groups'

export const icons = {
  romanceDaily:Coffee,romanceTalk:MessagesSquare,romanceFlutter:HeartPulse,romanceEmotion:Drama,
  romanceDate:Camera,romanceAffection:HeartHandshake,romanceEvent:Gift,romanceReconcile:HeartCrack,
} satisfies Record<RomanceGroup,LucideIcon>
