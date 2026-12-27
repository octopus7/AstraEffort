import {
  BrushCleaning, ChefHat, Fence, Palette, PawPrint, Sprout, Store, Wrench, type LucideIcon,
} from 'lucide-react'
import type { LifeGroup } from './groups'

export const icons={
  lifecook:ChefHat, lifeclean:BrushCleaning, lifefarm:Sprout, lifefix:Wrench,
  lifeshop:Store, lifehobby:Palette, lifepets:PawPrint, lifevisit:Fence,
} satisfies Record<LifeGroup,LucideIcon>
