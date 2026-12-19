import { describe, expect, it } from 'vitest'
import { validNick } from '../shared/nick'

describe('validNick (spec §8.5: ^[A-Za-zÅÄÖåäö0-9 _-]{3,12}$ + profanity filter)', () => {
  it.each(['abc', 'Spurtti', 'Äijä Öljy', 'åke_99', 'a-b c_d 123', 'Kivitupa', 'Fagotti', 'Niger', 'Helena', 'ABCDEFGHIJKL'])('accepts %s', n =>
    expect(validNick(n)).toBe(true))
  it.each(['ab', 'ABCDEFGHIJKLM', ' abc', 'abc ', 'ab<c', '<b>x</b>', 'a"b"c', 'Zoë', 'naïve', 'abc\n', 'a\u0308bc', '   ', '😀😀😀', 'a&amp;'])('rejects format %j', n =>
    expect(validNick(n)).toBe(false))
  it.each(['vittu', 'VITTU', 'v1ttu', 'vi_ttu', 'vittttuuu', 'Saatana', 'perkele7', 'p3rk3l3', 'fuuuck', 'f u c k', 'sh1t', 'n1gg3r', 'kyrpä', 'Helvetti', 'p4sk4'])('blocks %s', n =>
    expect(validNick(n)).toBe(false))
  it('rejects non-strings', () => {
    expect(validNick(undefined as unknown as string)).toBe(false)
    expect(validNick(123 as unknown as string)).toBe(false)
  })
})
