// Match a compact form for moderation only. Display and lookup preserve Nordic letters.
// Letters may be stretched ("vittttu", "fuuuck"); the minimum spelling stays as written so
// harmless words such as "kivitupa" or "fagotti" are not caught.
const words = ['vittu', 'vitun', 'saatana', 'perkele', 'helvetti', 'paska', 'kusi', 'perse', 'pillu', 'kyrpa', 'mulkku',
  'huora', 'neekeri', 'fuck', 'shit', 'bitch', 'asshole', 'cunt', 'dick', 'nigger', 'nigga', 'faggot']
const blocked = new RegExp(words.map(w => [...w].map(c => c + '+').join('')).join('|'))
const substitutions: Record<string, string> = {
  å: 'a', ä: 'a', ö: 'o', 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 6: 'g', 7: 't', 8: 'b', 9: 'g'
}

export function validNick(nick: string): boolean {
  if (typeof nick !== 'string' || !/^[A-Za-zÅÄÖåäö0-9 _-]{3,12}$/.test(nick) || nick !== nick.trim()) return false
  const compact = nick.toLowerCase().replace(/[ _-]/g, '')
  return compact.length > 0 && !blocked.test(compact.replace(/[åäö013456789]/g, c => substitutions[c]))
}
