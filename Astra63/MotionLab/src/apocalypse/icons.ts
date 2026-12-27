import { Radiation, Crosshair, CircleDot, ScanLine, PackageOpen, Hammer, Droplets, Tent, Flashlight, type LucideIcon } from 'lucide-react'
import type {SurvivorGroup} from './groups'

export const themeIcon=Radiation
export const icons:Record<SurvivorGroup,LucideIcon>={
  shotgun:Crosshair,revolver:CircleDot,hunting:ScanLine,salvage:PackageOpen,
  workshop:Hammer,water:Droplets,camp:Tent,roaming:Flashlight,
}
