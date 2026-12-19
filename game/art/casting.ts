import {body} from './body'
export function portrait(id:string){
  const el=document.createElement('canvas');el.width=el.height=44
  el.getContext('2d')!.drawImage(body(id,'flex',2,0),-10,-10)
  return el
}
