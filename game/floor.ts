import map from './gym.json'

export type Point={x:number;y:number}
export const objects=map.layers[0].objects.map(o=>({...o,x:o.x/map.tileheight,y:o.y/map.tileheight}))
export const stations=objects.filter(o=>o.type==='station')
export type Station=typeof stations[number]
export const object=(name:string)=>objects.find(o=>o.name===name)!
export const project=({x,y}:Point)=>({x:480+(x-y)*37.46261,y:86.86368+(x+y)*17.52461})
export const tile=({x,y}:Point)=>({x:Math.round((x-480)/74.92522+(y-86.86368)/35.04922),y:Math.round((y-86.86368)/35.04922-(x-480)/74.92522)})
export const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y)
export const same=(a:Point,b:Point)=>a.x===b.x&&a.y===b.y
const key=(p:Point)=>p.x+p.y*map.width
export const inRoom=(p:Point)=>p.x>=0&&p.y>=0&&p.x<map.width&&p.y<map.height
// Equipment backs are solid; the anchor is the interaction point at the front.
const solid=new Set(stations.flatMap(s=>[{x:s.x-1,y:s.y},{x:s.x,y:s.y-1}]).filter(inRoom).map(key))
export const walkable=(p:Point)=>inRoom(p)&&!solid.has(key(p))
export function route(start:Point,goal:Point):Point[]{
  const from={x:Math.round(start.x),y:Math.round(start.y)}
  if(!walkable(goal))return []
  const open=[from], cost=new Map([[key(from),0]]), came=new Map<number,Point>()
  const f=(p:Point)=>cost.get(key(p))!+distance(p,goal)
  while(open.length){
    open.sort((a,b)=>f(b)-f(a))
    const p=open.pop()!
    if(same(p,goal)){
      const path=[p]
      while(came.has(key(path[0])))path.unshift(came.get(key(path[0]))!)
      if(same(path[0],start))path.shift()
      return path
    }
    for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){
      const q={x:p.x+dx,y:p.y+dy}
      if(!walkable(q)||(!dx&&!dy))continue
      if(dx&&dy&&(!walkable({x:p.x,y:q.y})||!walkable({x:q.x,y:p.y})))continue
      if(!same(q,goal)&&stations.some(s=>same(s,q)))continue
      const next=cost.get(key(p))!+Math.hypot(dx,dy)
      if(next>=(cost.get(key(q))??Infinity))continue
      cost.set(key(q),next);came.set(key(q),p);if(!open.some(t=>same(t,q)))open.push(q)
    }
  }
  return []
}
export function move(p:Point,path:Point[],step:number){
  while(step>0&&path.length){
    const q=path[0],d=distance(p,q)
    if(d<=step){p.x=q.x;p.y=q.y;path.shift();step-=d}
    else {p.x+=(q.x-p.x)*step/d;p.y+=(q.y-p.y)*step/d;break}
  }
}
