import type { Motion } from './types'

// Stable storage keys stay independent of localized titles and card numbers.
export const generatorModels = {
  ast63: 'Astra 6.3',
} as const

export type ModelKey = keyof typeof generatorModels
export type CatalogMotion = Motion & { readonly modelKey: ModelKey }

function modelName(key:ModelKey) {
  if (!Object.hasOwn(generatorModels,key)) throw new Error('Unknown model key: '+key)
  return generatorModels[key]
}

// Attribute an explicit source batch, never everything in a theme or ID range.
export function fromModel(key:ModelKey, motions:readonly Motion[]):CatalogMotion[] {
  modelName(key)
  return motions.map(m=>{
    if (m.modelKey!==undefined && m.modelKey!==key) throw new Error('Conflicting model for '+m.id)
    return {...m,modelKey:key}
  })
}

// For standalone GLBs include only the models used by the exported clips.
export function modelsIn(motions:readonly Motion[]) {
  const names:Partial<Record<ModelKey,string>>={}
  for(const {modelKey} of motions) {
    if(modelKey!==undefined) names[modelKey]=modelName(modelKey)
  }
  return names
}
