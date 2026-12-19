import balance from '../shared/balance.json'
import { validNick } from '../shared/nick'
import { replay, scoreLimit } from '../shared/scoring'
import { characters, type Submission } from '../shared/types'
import { rank, save } from './db'
import { endpoint, HttpError, json } from './http'
import { checkSession } from './startSession'

export const handler = endpoint(async ({ body, isBase64Encoded }) => {
  if (!body || body.length > 1_000_000) throw new HttpError(400, 'invalid_body')
  let request: Submission
  try {
    request = JSON.parse(isBase64Encoded ? Buffer.from(body, 'base64').toString('utf8') : body)
  } catch {
    throw new HttpError(400, 'invalid_body')
  }
  if (request?.version !== 1) throw new HttpError(400, 'invalid_version')
  const { token, nick, charId, score, sets } = request
  const ts = Date.now()
  const { elapsed, nonce } = checkSession(token, ts)
  if (!validNick(nick)) throw new HttpError(400, 'invalid_nick')
  const character = characters.find(c => c.id === charId)
  if (!character) throw new HttpError(400, 'invalid_character')
  if (!Number.isSafeInteger(score) || score > scoreLimit) throw new HttpError(400, 'invalid_score')
  let computed: number
  try {
    computed = replay(character, sets, elapsed).score
  } catch {
    throw new HttpError(400, 'invalid_sets')
  }
  // replay also supports previews at set start. Only completed workouts belong here.
  if (!sets.some(a => a.kind === 'lift') || sets.some(a => a.kind === 'lift' && a.at + a.reps * balance.repMs > elapsed)) {
    throw new HttpError(400, 'invalid_sets')
  }
  if (computed !== score) throw new HttpError(400, 'invalid_score')
  const best = await save({ nick, charId, score, ts }, nonce)
  return json({ best, rank: await rank(best.score) })
})
