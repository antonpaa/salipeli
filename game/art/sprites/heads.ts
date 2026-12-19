import { chalk, gold, ice, ink, type Point, type Ramp, type Sprite } from './pixels'

const fair: Ramp = [0x984055, 0xed815d, 0xffbc82, 0xffe5aa]
const honey: Ramp = [0x842f46, 0xd76049, 0xf9995a, 0xffce83]
const cocoa: Ramp = [0x5e243f, 0x983940, 0xca6549, 0xffac69]
const blond: Ramp = [0xa0453b, 0xfa862d, 0xffcd43, 0xfff6ae]
const red: Ramp = [0x8e1938, 0xde2b37, 0xff5142, 0xff9871]
const pink: Ramp = [0x871550, 0xce176b, 0xff4397, 0xff9dcc]
const blue: Ramp = [0x211f78, 0x2849c9, 0x347dff, 0x7de1ff]
const violet: Ramp = [0x331647, 0x642071, 0x9936b4, 0xfb6ed3]
const mint: Ramp = [0x135058, 0x0b9996, 0x28e6c3, 0xabffdd]
const lime: Ramp = [0x286648, 0x5dc341, 0xb2f458, 0xf2ff9b]
const navy: Ramp = [0x1d173c, 0x27295a, 0x485395, 0x799cce]
const orange: Ramp = [0x882238, 0xc54629, 0xf97027, 0xffbc44]

export type Look = { skin: Ramp; hair: Ramp; top: Ramp; trim: number; bulk: number }
export const looks: Record<string, Look> = {
  make:   { skin: fair,  hair: [0x351831,0x622434,0x8b3940,0xbf654c], top: red, trim: gold, bulk: 2 },
  jonna:  { skin: honey, hair: blond,  top: mint,   trim: ice, bulk: 0 },
  tuula:  { skin: fair,  hair: [0x731837,0xb82b27,0xeb4826,0xff9552], top: blond, trim: chalk, bulk: 1 },
  tiina:  { skin: cocoa, hair: violet, top: pink,   trim: gold, bulk: 1 },
  kalle:  { skin: fair,  hair: navy,   top: blue,   trim: chalk, bulk: 0 },
  lifter: { skin: honey, hair: [0x493752,0x94829a,0xe3dbe0,0xfff9da], top: orange, trim: chalk, bulk: 2 },
  fan:    { skin: fair,  hair: pink,   top: lime,   trim: gold, bulk: 0 },
  phone:  { skin: cocoa, hair: navy,   top: violet, trim: ice, bulk: 0 },
  mirror: { skin: honey, hair: blond,  top: violet, trim: gold, bulk: 1 },
  pena:   { skin: fair,  hair: orange, top: mint,   trim: lime[2], bulk: 1 },
}

export function complexion(look: Look, fatigue: number): Ramp {
  if (fatigue < 2) return look.skin
  return look.skin === cocoa ? [0x571535,0xa52943,0xe64f4c,0xff9b6d] : [0x9e2545,0xe9464e,0xff8967,0xffcb8a]
}

// Head pivot at eye level. The pony, puff and buns lag one beat behind the head bob.
export function head(s: Sprite, id: string, look: Look, skin: Ramp, [x,y]: Point,
  pose: string, f: number, fatigue: number, effort: boolean) {
  const h = look.hair, t = look.top
  const colors = {
    '#':ink, a:h[0], b:h[1], c:h[2], d:h[3], e:skin[0], f:skin[1], g:skin[2], h:skin[3],
    A:t[0], B:t[1], C:t[2], D:t[3], w:chalk, y:gold, i:ice, p:0xff547c,
  }
  const draw = (dx: number, dy: number, ...rows: string[]) => s.stamp(x + dx, y + dy, colors, rows)
  const bob = [0, -1, 0, 1][f]
  const tossed = pose === 'walk' || effort
  const swing = tossed ? bob * 2 : bob
  const out = pose === 'down' || fatigue === 3
  const yell = pose === 'roar' || (id === 'fan' && pose === 'flex')
  const blink = pose === 'idle' && f === 3 && id !== 'make' && id !== 'kalle'
  if (id === 'jonna') {
    draw(-12, -10 + bob, '..ccccc', '.cdddccc', 'cdcccbCDA', 'cccbbaCCA', 'ccbaaaACA', 'cca....Ab')
    draw(-13 - (tossed ? 2 : 0), -5 + bob, '...cccbb', '..cdccbb', '..cccbb', '.dcccb', '.cccb', 'ccbb', 'cbb')
    draw(-15 + swing, bob, '..ccb', '.ccbb', 'ccbb', 'cbba', '.ba')
  } else if (id === 'tiina') {
    draw(-11, -12 + bob,
      '....ccc.cc', '..ccddcccccb', '.cdccbcbbcccc', 'cccbccccbbcbb', 'cbbcccbbcbbbb', '.bcbbbbbabbba', '.abbbbaabbba', '..abbbbaab', '.....yppp')
  } else if (id === 'tuula') {
    draw(-9, -12 + bob, '..c..ccc..d', '...cdcdccc', '..cdccbcdbb', '..bcbbcbbba', '.b.babbaaab', '....CyyC')
  } else if (id === 'fan') {
    for (const px of [-10, 3]) draw(px,-8 + bob, '.cccc', 'cddccc', 'ccbcbb', 'cbbbb', '.aaay')
  } else if (id === 'phone') {
    draw(-8,-8,'...CCCCCCC','..CDBBBBBBC','.CDBBAAAAABC','CDBBAAAAAAABC')
    s.rect(x-8,y-4,t[1],15,9)
    s.rect(x-7,y+5,t[0],11,2)
  }

  draw(-7,-7,
    '....ggggggg', '...ghhhggggf', '..ghhwggggggf', '.fghgggggggggf', '.fgggggggggggf',
    '.fgggggggggggf', 'gfgggggggggggf', 'hfgfgggggggggf', 'fefggggggggggf',
    '.efgghgggfgghg', '...fgggggggggf', '...efgggggggf', '....effggggf', '......eeeee')

  if (id === 'jonna' || id === 'tuula') {
    draw(-7,-7,
      '...cccccccc', '..cddccddccb', '.cdcccbbccccb', 'ccccbbccbbbbb', 'cbbbbaaaabbbba',
      'bbaa.........a', 'bba', '..b', '..a')
    draw(-7,-4, '...DDDDDDCCCCC', 'DDCCCCCCCCCCCB', 'CBBA')
    if (id === 'tuula') draw(-8,-2,'.bcbcc', '.b.bb', 'b..b', '...a', 'bbb', '.b')
    else draw(-4,-3,'bcb', 'cb', 'b')
  } else if (id === 'tiina' || id === 'fan') {
    draw(-7,-7,'...ccc.ccc','..cddcccccc','.ccbccbbcccb','ccccbbccbbbbc','bcbbbbbbbbbaab','bbaa.......a','aba','..b')
    if (id === 'tiina') draw(-7,-6,'..CC', '.CC', 'CC', 'C')
    else draw(1,-5,'ccbb', '.cb','..b')
  } else if (id === 'kalle') {
    draw(-8,-9 + Math.min(0,bob),
      '....b....ccc..c', '..b.bbcccdccccc', '...bcdcdcccccbc', '.bcccbbcbbbbbba',
      'bbbcbbbbbbbbaa', '.bbaaabaaaaaa', 'bbaa..a', 'aba', '..a')
    draw(-7,-4,'bbaaa','aba', '.aa', '..a')
  } else if (id === 'lifter') {
    draw(-6,-8,'.....c..d..c','..ccddccdccdc','.cddccccccccc','bbbccccbbcbb','bbaaabbbbaa','aba','aa')
    draw(-4,1,'a........a','bb......bb','bcccccccbb','acddccccba','.bccccbba','..bbbbba','....aa')
  } else if (id === 'mirror') {
    draw(-7,-9 + Math.min(0,bob), '......cccccccc','....ccddwddcccb','..ccddcccccccbb', '.cdccccbbbbbbb',
      'ccbcbbaaaaaaa','cbbb','bba','aba','..a')
  } else if (id === 'pena') {
    draw(-7,-8, '...CCCCCCCC', '..CDDDDCCCCB', '.CDCCCCCCCCC', 'CDCCCCCAAAACB', 'CBCBBBAcccbAB', 'BBAAAAAggggg', 'bba','..b')
    draw(-11,-4,'....CCA','..CCCB','BBBBAA')
    draw(-4,1,'b........b','bc......cb','bccbbbbccb','acccccccba','.bcdcccba','..bbbbba','...aba')
  } else if (id === 'phone') {
    draw(-6,-6,'..ibbbbbbbb','..iccbcbcbcc','..iccbbbbbbb','..ibbbbbbbab','..iaa..a')
    draw(-8,-2,'.iiii', 'iiwwiA', 'iwiiBA', 'iiiBBA', '.iBBA')
  }

  // A big near eye and a shorter far eye keep the gaze directional even at 1x.
  if (id === 'kalle') {
    draw(-5,-2,'..#####.#####','###iw####iw##','..#w#########','..#iww#.#iww#','..#####.#####')
    if (out) {
      for (const dx of [-2,4]) draw(dx,-1,'#w#','w#w','#w#')
    } else if (f === 2) draw(-2,-1,'ww','w')
  } else if (out) {
    for (const dx of [-2,3]) draw(dx,-1,'#g#','g#g','#g#')
  } else if (id === 'mirror') {
    draw(-5,-2,'############','..#cd##.##c#','..#d########','...###...##')
    if (f === 2) draw(-2,-2,'.w', 'www', '.w')
  } else if (blink || id === 'phone' || (effort && f === 2)) {
    draw(-2,-1,'##....##','..#..#','##....##')
  } else {
    draw(-2,-1,'ww#..ww#','w##..w##','ww#..ww#')
    if (id === 'make' || id === 'lifter' || effort || yell) {
      draw(-3,-3,'##......##','.###..###','...#..#')
    } else if (id === 'fan') {
      draw(-3,-2,'###...###','..w....w')
    } else {
      draw(-3,-2,'###...###', '#')
    }
  }
  if (id === 'make') {
    draw(-5,2,'...aaaafaaaa', '..abbbaabbbba','#aaa######aaa#','.aa........aa')
  } else if (id === 'lifter' || id === 'pena') {
    draw(-2,2,'.bbbgbbb','bcbbabbcb')
  } else if (id !== 'phone' && id !== 'kalle') {
    draw(-6,2,'y.ff')
  }
  if (out) draw(0,3,'####','.pp','.p')
  else if (yell) draw(-1,2,'#####','#www#','#####','#ppp#','.###')
  else if (fatigue === 2 || id === 'phone') draw(1,3,'##','##')
  else if (pose === 'flex' || effort || id === 'fan') draw(-1,3,'#####','.www#','..##')
  else if (id !== 'make') draw(0,3,'...#','###')
}
