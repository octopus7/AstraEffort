import { DefaultLoadingManager } from 'three'

// This path is only active in the single-file build.
function useEmbeddedAssets() {
  const blobs=new Map()
  for(const el of document.querySelectorAll('script[data-asset]')) {
    const data=el.textContent
    const bytes=Uint8Array.fromBase64 ? Uint8Array.fromBase64(data)
      : Uint8Array.from(atob(data),ch=>ch.charCodeAt(0))
    blobs.set(el.dataset.asset,URL.createObjectURL(new Blob([bytes],{type:el.dataset.mime})))
    el.remove()
  }
  if(blobs.size) {
    DefaultLoadingManager.setURLModifier(url=>blobs.get(url.replace(/^\.?\//,''))??url)
    addEventListener('pagehide',e=>{
      if(!e.persisted)for(const value of blobs.values())URL.revokeObjectURL(value)
    })
  }
}

// A sentinel keeps the loading queue open until the last material and HDR
// source have been registered. The car's probe needs their final colours.
export function assets(){
  useEmbeddedAssets()
  const manager=DefaultLoadingManager
  let error
  const loaded=new Promise((resolve,reject)=>{
    manager.onLoad=()=>error?reject(error):resolve()
    manager.onError=url=>{error=new Error('파일을 불러올 수 없습니다. '+url)}
  })
  manager.itemStart('street')
  return ()=>{manager.itemEnd('street');return loaded}
}
