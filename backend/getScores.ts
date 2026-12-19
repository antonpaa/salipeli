import { validNick } from '../shared/nick'
import { best, rank, top } from './db'
import { endpoint, HttpError, json } from './http'

export const handler = endpoint(async ({ rawPath, queryStringParameters: query }) => {
  if (rawPath === '/api/scores/me') {
    const nick = query?.nick
    if (!nick || !validNick(nick)) throw new HttpError(400, 'invalid_nick')
    const record = await best(nick)
    return json({ best: record, rank: record ? await rank(record.score) : null })
  }
  const limit = query?.limit ?? '50'
  if (!/^(?:[1-9]|[1-4]\d|50)$/.test(limit)) throw new HttpError(400, 'invalid_limit')
  return json({ scores: await top(Number(limit)) }, 200, 'public, max-age=0, s-maxage=15')
})
