import { Pixels } from './interior/pixels'
import { loft } from './interior/loft'
import { deck } from './interior/deck'
import { corners } from './interior/corners'
import { equipment } from './interior/machines'

/** A static 960x540 plate. The director places the actors and stations. */
export function room(): HTMLCanvasElement {
  const p = new Pixels(480, 270)
  loft(p)
  deck(p)
  corners(p)
  return p.canvas()
}

/** 1:1 transparent sprite; anchor at the bottom centre. */
export function machine(station: string): HTMLCanvasElement {
  return equipment(station).canvas()
}
