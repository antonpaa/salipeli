import { complexion, head, looks, type Look } from './sprites/heads'
import { chalk, gold, ice, ink, Sprite, type Point, type Ramp } from './sprites/pixels'
import { poseRig, type Chain, type Rig } from './sprites/pose'

const tights: Ramp = [0x201935,0x373162,0x575792,0x9eaddc]
const iron: Ramp = [0x282342,0x43436c,0x878eae,0xd7f6f3]
const red = 0xff465c
const offset = ([x,y]: Point, dx: number, dy: number): Point => [x+dx,y+dy]
const mid = ([x,y]: Point, [u,v]: Point): Point => [Math.round((x+u)/2), Math.round((v+y)/2)]

// One broad band of shadow on the right, a hot edge on the left. Repaint the
// joint over the seam so the two cylinders read as one bent limb.
function muscle(s: Sprite, a: Point, b: Point, r: number, hue: Ramp, far = false) {
  s.line(a,b,hue[0],r)
  s.line(offset(a,-1,0),offset(b,-1,0),hue[1],r-1)
  s.line(a,b,hue[1],r-1)
  s.line(offset(a,-1,-1),offset(b,-1,-1),hue[far ? 1 : 2],r-1)
  if (!far) s.dot(offset(a,-1,1-r),r-2,hue[3])
}

function leg(s: Sprite, id: string, pose: string, look: Look, skin: Ramp, hip: Point, [knee, ankle]: Chain, far: boolean) {
  const {bulk,top,trim} = look
  const r = bulk === 2 ? 3 : 2
  const long = ['jonna','tiina','kalle','phone','fan'].includes(id)
  const shorts = id === 'make' ? top : tights
  const shin = long ? tights : skin
  const cuff = mid(hip,knee)
  const [x,y] = ankle
  const sock: Point = [x,Math.min(31,y)]
  s.line(hip,knee,ink,r+1)
  s.line(knee,sock,ink,3)
  muscle(s,knee,sock,2,shin,far)
  muscle(s,hip,knee,r,shin,far)
  muscle(s,hip,cuff,r,shorts,far)
  if (!far) {
    s.line(offset(hip,-r,0),offset(cuff,-r,0),long ? top[2] : trim)
    s.rect(knee[0]-1,knee[1]-1,shin[3],2)
    if (long) s.line(offset(knee,-2,0),offset(sock,-2,0),shorts[2])
  }
  const left = pose === 'crunch' || pose === 'down'
  const sole = far ? iron[2] : chalk
  const c = {a:ink, b:top[1], c:top[2], w:sole, d:tights[1], t:trim}
  if (left) s.stamp(x-4,y-2,c,['..aaawa','.wccbba','wbcddca','wwwwwww'])
  else s.stamp(x-2,y-2,c,['awtwa','abwcca','acddbcw','awwwwww'])
}

function jersey(s: Sprite, id: string, rig: Rig, look: Look, skin: Ramp) {
  const [x,y] = rig.chest, [u,v] = rig.hip
  const {top:t,trim,bulk} = look
  const waist = 3 + bulk, width = 4 + 2*bulk
  const pecs: Point = [x,y+2]
  const horizontal = Math.abs(x-u) > 5
  s.line(pecs,rig.hip,ink,waist+1)
  s.line(pecs,rig.hip,t[0],waist)
  s.line(offset(pecs,0,1),[u,v],t[1],waist-1)
  s.line(offset(pecs,1,1),[u+1,v-1],t[2],waist-2)
  if (horizontal) {
    muscle(s,rig.chest,rig.hip,waist,t)
    s.line([u+1,v-3],[u-2,v+3],tights[0])
    return
  }
  // Trapezius, cutaway neckline, shoulder straps and split chest highlight.
  s.line([x-width+1,y+1],[x+width-1,y+1],ink,3)
  s.line([x-width+1,y+1],[x+width-1,y+1],t[1],2)
  s.rect(x-width+1,y-1,t[2],width*2-2,3)
  s.rect(x-1,y-1,skin[0],4,3)
  s.rect(x,y+1,skin[1],3,1)
  s.rect(x-width+2,y-1,t[3],2,2)
  s.rect(x-width+2,y+2,t[2],width-1,2)
  s.rect(x-width+2,y+4,t[0],width-2)
  s.rect(x+2,y+2,t[2],width-2,2)
  s.rect(x+3,y+4,t[0],width-2)
  if (bulk===2) {
    s.rect(x-width+2,y-1,trim,1,4)
    s.rect(x+width-2,y,trim,1,3)
    s.rect(x-width+4,y+2,t[3],3)
    s.rect(x+1,y+3,t[0],1,2)
  }
  if (id === 'jonna' || id === 'tiina' || id === 'mirror') {
    s.rect(u-2,v-2,skin[1],6,2)
    s.rect(u,v-2,skin[2],3,2)
    s.rect(u-waist+1,v-3,trim,waist*2-1)
  }
  if (id === 'kalle' || id === 'phone') {
    s.line([x+1,y+1],[u+1,v],id === 'kalle' ? trim : t[0])
    s.rect(x-3,y+2,trim,2)
    s.rect(x-2,y+1,trim)
  }
  if (id === 'fan' || id === 'pena' || id === 'tuula') {
    s.stamp(x-1,y+2,{a:t[0],w:trim},['..ww','.ww','wwww','..w','.w'])
  }
  if (id === 'mirror') {
    s.line([x-3,y],[x+1,y+4],gold)
    s.line([x+1,y+4],[x+4,y],gold)
    s.rect(x,y+4,chalk,2,2)
  }
  const shorts = id === 'make' ? t : tights
  for (let j = 1; j <= waist; j++) {
    const w = Math.floor(Math.sqrt((waist + 0.3) ** 2 - j * j))
    s.rect(u-w,v+j,shorts[0],2*w+1)
    if (j < waist) s.rect(u-w,v+j,shorts[1],w+1)
  }
  s.rect(u-waist,v,ink,waist*2+1,2)
  s.rect(u-waist,v,tights[2],waist)
  if (bulk===2) s.rect(u,v,gold,3,2)
  else s.rect(u-waist,v,trim,2)
}

function arm(s: Sprite, id: string, look: Look, skin: Ramp, start: Point, [elbow,hand]: Chain, far: boolean, flex: boolean) {
  const sleeves = id === 'kalle' || id === 'phone' || id === 'fan'
  const hue = sleeves ? look.top : skin
  const r = look.bulk === 2 ? 3 : 2
  const peak = offset(mid(start,elbow),0,flex ? -2 : 0)
  s.line(start,elbow,ink,r+1)
  s.line(elbow,hand,ink,r+1)
  if (flex) s.dot(peak,r+2,ink)
  muscle(s,start,elbow,r,hue,far)
  if (look.bulk || sleeves) {
    s.dot(start,r,hue[1])
    s.dot(offset(start,-1,-1),r-1,hue[2])
    s.rect(start[0]-1,start[1]-r,hue[3],2)
  }
  if (flex || look.bulk === 2) {
    s.dot(peak,r+(flex ? 1 : 0),hue[1])
    s.dot(offset(peak,0,-1),r-1,hue[2])
    s.rect(peak[0]-1,peak[1]-r,hue[3],2)
  }
  if (sleeves) s.line(offset(start,-1,-1),offset(elbow,-1,0),look.trim)
  const forearm = mid(elbow,hand)
  muscle(s,elbow,hand,r,hue,far)
  s.dot(mid(forearm,hand),r,look.top[0])
  s.dot(offset(mid(forearm,hand),-1,0),r-1,look.top[2])
}

function fist(s: Sprite, [x,y]: Point, skin: Ramp, big: boolean) {
  const colors = {a:ink,b:skin[0],c:skin[1],d:skin[2],e:skin[3]}
  if (big) s.stamp(x-3,y-3,colors,['..aaaa','.aeddca','aeddcca','addbbca','.bccbca','..aaaa'])
  else s.stamp(x-2,y-2,colors,['.aaa','aedca','addca','abcca','.aaa'])
}

function barbell(s: Sprite, rig: Rig) {
  const [lx,ly] = rig.arms[0][1], [rx,ry] = rig.arms[1][1]
  const x = Math.round((lx+rx)/2)
  const w = Math.min(21, Math.max(17,rx-x+5))
  const left: Point = [x-w,ly+1], right: Point = [x+w,ry-1]
  s.line(left,right,ink,2)
  s.line(left,right,iron[1],1)
  s.line(offset(left,0,-1),offset(right,0,-1),iron[3])
  for (const d of [-1,1]) {
    const [u,v] = d<0 ? left : right
    s.rect(u-5,v-1,ink,11,3)
    s.rect(u-5,v-1,iron[2],11)
    s.rect(u-5,v,iron[1],11)
    // Staggered disks, raised gold collar, and a glint on the steel sleeve.
    for (const i of [-2,1]) {
      s.stamp(u + d*i - 2,v-6,{a:ink,b:iron[0],c:iron[1],d:iron[2],e:chalk,r:red,g:gold},[
        '.aaa','adcca','aebba','acbra','acbra','abgra','abgra','abgra','abbra','abbra','abcba','abbba','.aaa',
      ])
    }
    s.rect(u+d*4,v-1,chalk)
    s.rect(u+d*4,v,iron[2])
  }
}

function dumbbell(s: Sprite, [x,y]: Point) {
  s.rect(x-6,y-1,ink,13,3)
  s.rect(x-6,y-1,iron[3],13)
  for (const dx of [-5,2]) {
    s.stamp(x+dx,y-3,{a:ink,b:iron[1],c:iron[2],w:chalk,i:ice},['.aa','awca','abba','aiba','aiba','abba','.aa'])
  }
}

function equipment(s: Sprite, pose: string) {
  if (pose === 'bench' || pose === 'extension' || pose === 'phone') {
    const x = pose === 'bench' ? -19 : -10
    s.rect(x,25,ink,11-x,4)
    s.rect(x+1,25,iron[2],9-x)
    s.rect(x+1,26,iron[1],9-x)
    for (const dx of [x+3,7]) s.rect(dx-1,29,iron[0],3,5)
  }
  if (pose === 'press') {
    s.line([-19,18],[-4,32],iron[0],2)
    s.line([-3,32],[19,10],iron[1],2)
    s.line([-3,32],[19,10],iron[3])
  }
}

function cable(s: Sprite, rig: Rig, crunch: boolean) {
  const { cable, arms } = rig
  if (!cable) return
  const [[,a],[,b]] = arms
  const p = crunch ? offset(mid(a,b),1,-10) : offset(b,3,0)
  s.line(p,cable,ink,1)
  s.line(p,cable,iron[3])
  for (const hand of [a,b]) {
    s.line(hand,p,ink,1)
    s.line(hand,p,iron[2])
  }
  s.dot(cable,3,ink)
  s.dot(cable,2,iron[1])
  s.dot(cable,0,gold)
  s.dot(p,2,ink)
  s.dot(p,1,gold)
}

function shaker(s: Sprite, [x,y]: Point, f: number, tip = false) {
  const colors = {a:ink,m:ice,n:0x0eaaa4,b:chalk,c:0xfa508c,d:0x9f2659}
  if (tip) {
    s.stamp(x-9,y-6,colors,[
      '.........aaa','......aaamna','....aammmmna','...acmmmmmna','..acdnmmmbaa',
      '.aacdnmmba','acacdaaaa','.aacda','...aa',
    ])
    return
  }
  s.stamp(x-3,y-6,colors,[
    '..aaa','..aca','acccccca','adddddda','.abbbba','.abmmna','.abmmna','.ammmna','.ammmna','.annnna','..aaaa',
  ])
  s.rect(x+1,y+1-(f%2),chalk)
}

/** Native 1x, 64x54. Draw at 2x with a (.5,1) origin. The scene owns its texture cache. */
export function body(id: string, pose: string, frame: number, fatigue: number): HTMLCanvasElement {
  const f = frame & 3
  const look = looks[id] ?? looks.tuula
  const skin = complexion(look,fatigue)
  const s = new Sprite()
  const rig = poseRig(id,pose,f,fatigue,look.bulk)
  const {hip,chest,legs,arms,bar} = rig
  const flex = pose === 'flex' || pose === 'roar'
  const exercise = !['idle','walk','phone','down','shake'].includes(pose)
  const shoulder = (near: boolean) => offset(chest,near ? -rig.span : rig.span,near ? 1 : 0)
  const carry = pose === 'shake' || (id === 'pena' && (pose === 'idle' || pose === 'walk'))
  equipment(s,pose)
  if (pose === 'crunch') cable(s,rig,true)
  if (bar === 'back') barbell(s,rig)
  leg(s,id,pose,look,skin,offset(hip,2,0),legs[1],true)
  leg(s,id,pose,look,skin,offset(hip,-2,1),legs[0],false)
  arm(s,id,look,skin,shoulder(false),arms[1],true,flex)
  // The far hand swings behind the torso when walking, but grips props in front.
  const farHand = () => {
    if (carry) shaker(s,arms[1][1],f,pose === 'shake' && f === 2)
    fist(s,arms[1][1],skin,look.bulk===2)
  }
  if (pose === 'walk') farHand()
  jersey(s,id,rig,look,skin)
  arm(s,id,look,skin,shoulder(true),arms[0],false,flex)
  head(s,id,look,skin,rig.face,pose,f,fatigue,exercise && (f===2 || flex))
  if (bar === 'front') barbell(s,rig)
  if (pose === 'curl' || pose === 'overhead' || pose === 'raise') {
    for (const [,hand] of arms) dumbbell(s,hand)
  }
  if (pose === 'extension' || pose === 'press') {
    const [a,b] = legs
    const pad = pose === 'extension'
    const p = pad ? offset(a[1],-1,-2) : offset(a[1],0,-6)
    const q = pad ? offset(b[1],0,-2) : offset(b[1],6,7)
    s.line(p,q,ink,3)
    s.line(p,q,iron[1],2)
    s.line(offset(p,0,-1),offset(q,0,-1),iron[2])
    if (!pad) {
      s.line(offset(p,0,2),offset(q,0,2),iron[3])
      s.dot(q,3,ink)
      s.dot(q,2,red)
      s.dot(q,0,chalk)
    }
    s.dot(p,1,red)
    s.dot(p,0,chalk)
  }
  if (pose === 'phone') {
    const [x,y] = arms[1][1]
    s.stamp(x-4,y-8,{a:ink,b:ice,c:chalk,d:0x388ddd},['.aaaaa','abbbba','abccba','abcdda','abbbba','abccba','abbbba','aaddaa','.aaaa'])
    s.rect(x-3,y-5+(f%2),chalk,2)
    if (f === 2) s.stamp(x-1,y-10,{w:chalk},['.w','www','.w'])
  }
  if (rig.cable && pose !== 'crunch') cable(s,rig,false)
  if (pose !== 'walk') farHand()
  fist(s,arms[0][1],skin,look.bulk===2)
  return s.finish()
}
