import { TransactionCanceledException } from '@aws-sdk/client-dynamodb'
import { GetCommand, QueryCommand, TransactWriteCommand, type GetCommandOutput } from '@aws-sdk/lib-dynamodb'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { handler as start } from '../backend/startSession'
import { handler as submit } from '../backend/postScore'
import { handler as lookup } from '../backend/getScores'
import { validNick } from '../shared/nick'
import { scoreLimit } from '../shared/scoring'
import type { Lift, Submission } from '../shared/types'

// Keep the real SDK commands, but never send them to AWS. Simulate conditions before
// applying any writes, and force tiny count pages to catch partial rank queries.
const send = vi.hoisted(() => vi.fn())
vi.mock('@aws-sdk/lib-dynamodb', async original => ({
  ...await original<typeof import('@aws-sdk/lib-dynamodb')>(),
  DynamoDBDocumentClient: { from: () => ({ send }) }
}))

type Row = NonNullable<GetCommandOutput['Item']>
const rows = new Map<string, Row>()
function dynamo(command: GetCommand | TransactWriteCommand | QueryCommand) {
  if (command instanceof GetCommand) return { Item: rows.get(command.input.Key!.nick_lower) }
  if (command instanceof TransactWriteCommand) {
    const writes = command.input.TransactItems!.map(action => action.Put!)
    const failures = writes.map(put => {
      const before = rows.get(put.Item!.nick_lower)
      const args = put.ExpressionAttributeValues
      switch (put.ConditionExpression) {
        case 'attribute_not_exists(nick_lower)': return !!before
        case 'revision = :old': return before?.revision !== args![':old']
        case 'attribute_not_exists(nick_lower) OR #score < :new': return !!before && before.score >= args![':new']
        default: throw new Error('Missing write guard')
      }
    })
    if (failures.some(Boolean)) throw new TransactionCanceledException({
      $metadata: {}, message: 'Conflict',
      CancellationReasons: failures.map(failed => ({ Code: failed ? 'ConditionalCheckFailed' : 'None' }))
    })
    for (const { Item } of writes) rows.set(Item!.nick_lower, Item!)
    return {}
  }
  const { IndexName, ScanIndexForward, ExpressionAttributeValues, Select, ExclusiveStartKey, Limit } = command.input
  expect(IndexName).toBe('board-score')
  expect(ScanIndexForward).toBe(false)
  const board = [...rows.values()].filter(row => row.board === ExpressionAttributeValues![':b'])
    .sort((a, b) => b.score - a.score)
  if (Select !== 'COUNT') return { Items: board.slice(0, Limit) }
  const count = board.filter(row => row.score > ExpressionAttributeValues![':s']).length
  const offset = ExclusiveStartKey?.offset ?? 0
  return { Count: Math.min(1, count - offset), LastEvaluatedKey: count > offset + 1 ? { offset: offset + 1 } : undefined }
}

let now: number
beforeEach(() => {
  rows.clear()
  send.mockReset().mockImplementation(dynamo)
  vi.stubEnv('SESSION_SECRET', 'local-unit-test-only')
  now = 1_800_000_000_000
  vi.spyOn(Date, 'now').mockImplementation(() => now)
})
afterEach(() => {
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

const lift: Lift = { kind: 'lift', exercise: 'squat', at: 5000, kg: 85, reps: 8, success: true, viewers: 0 }
async function workout(wait = 60_000): Promise<Submission> {
  const session = await start({ rawPath: '/api/session', isBase64Encoded: false })
  expect(session.headers['cache-control']).toBe('no-store')
  now += wait
  return { token: JSON.parse(session.body).token, version: 1, nick: 'Äiti_75', charId: 'tuula', sets: [lift], score: 75 }
}
const post = (data: unknown) => submit({ rawPath: '/api/scores', isBase64Encoded: false, body: JSON.stringify(data) })
const get = (queryStringParameters: Record<string, string> = {}) => lookup({
  rawPath: 'nick' in queryStringParameters ? '/api/scores/me' : '/api/scores', queryStringParameters, isBase64Encoded: false
})

describe('public nickname rules', () => {
  it('accepts Nordic letters, inside spaces and 3–12 characters', () => {
    for (const name of ['Tee', 'Åke Ö', 'Äiti_75', 'Voima-123456']) expect(validNick(name)).toBe(true)
  })
  it('rejects invalid, empty and padded names and common obscenities', () => {
    for (const name of ['xx', 'a'.repeat(13), '   ', '-_-', ' Esa', 'Pena\n', 'No!', 'Ülla', 'v1t_tU', 'PeR kele', 'f-u-c-k']) {
      expect(validNick(name)).toBe(false)
    }
  })
})

describe('session and replay checks', () => {
  it('requires a signed token and 60 seconds to 30 minutes of wall time, inclusive', async () => {
    const early = await workout(59_999)
    expect((await post(early)).body).toContain('too_early')
    expect((await post({ ...early, token: early.token.replace(/^1/, '2') })).statusCode).toBe(401)
    expect((await post(await workout(1_800_001))).body).toContain('expired')
    expect(send).not.toHaveBeenCalled()
    expect((await post(await workout(1_800_000))).statusCode).toBe(200)
  })

  it('validates the body, score, character, nickname, energy and final animation before any I/O', async () => {
    const data = await workout()
    const bad = [
      { version: 2 }, { nick: 'no!' }, { charId: 'fake' }, { score: 76 }, { score: scoreLimit + 1 },
      { sets: [], score: 0 }, { sets: [null] }, { sets: [{ ...lift, kg: 85.5 }] },
      { sets: [{ ...lift, at: 56_001 }] }, { sets: [{ ...lift, success: 1 }] },
      { sets: [lift, lift] }, { sets: Array.from({ length: 15 }, (_, i) => ({ ...lift, at: i * 4000 })) }
    ]
    for (const patch of bad) expect((await post({ ...data, ...patch })).statusCode).toBe(400)
    expect((await submit({ rawPath: '/api/scores', body: '{', isBase64Encoded: false })).statusCode).toBe(400)
    expect(send).not.toHaveBeenCalled()
    const body = Buffer.from(JSON.stringify(data)).toString('base64')
    expect((await submit({ rawPath: '/api/scores', body, isBase64Encoded: true })).statusCode).toBe(200)
  })
})

describe('global scores', () => {
  it('consumes a session once and keeps a case-insensitive best, not the latest submission', async () => {
    const data = await workout()
    const expected = { best: { nick: data.nick, score: 75, charId: 'tuula', ts: now }, rank: 1 }
    expect(JSON.parse((await post(data)).body)).toEqual(expected)
    expect((await post({ ...data, nick: 'Toinen' })).statusCode).toBe(409)
    const lower = { ...await workout(), nick: 'äiti_75', sets: [{ ...lift, success: false }], score: -34 }
    expect(JSON.parse((await post(lower)).body)).toEqual(expected)
    expect(JSON.parse((await get({ nick: 'ÄITI_75' })).body)).toEqual(expected)
    expect(JSON.parse((await get({ nick: 'Toinen' })).body)).toEqual({ best: null, rank: null })
    const better = { ...await workout(), sets: [{ ...lift, reps: 10 }], score: 94 }
    expect(JSON.parse((await post(better)).body).best.score).toBe(94)
  })

  it('paginates ranks, ties on equal scores and caches only the bounded public list', async () => {
    for (const [nick, score] of [['Max', 150], ['Mid', 90], ['Tie', 75]] as const) {
      rows.set(nick.toLowerCase(), { nick, score, charId: 'make', ts: now, board: 'GLOBAL' })
    }
    expect(JSON.parse((await post(await workout())).body).rank).toBe(3)
    const list = await get({ limit: '2' })
    expect(JSON.parse(list.body).scores.map((row: Row) => row.nick)).toEqual(['Max', 'Mid'])
    expect(list.headers['cache-control']).toContain('s-maxage=15')
    expect((await get({ nick: 'Tie' })).headers['cache-control']).toBe('no-store')
    expect((await get({ limit: '51' })).statusCode).toBe(400)
    expect((await get({ nick: '!' })).statusCode).toBe(400)
  })

  it('counts ties across a rolling hour, resolving simultaneous submissions atomically', async () => {
    now += 55 * 60_000 // Cross a clock-hour boundary without resetting the rolling limit.
    const sessions = await Promise.all([workout(), workout()])
    expect((await Promise.all(sessions.map(post))).map(r => r.statusCode)).toEqual([200, 200])
    for (let i = 2; i < 10; i++) expect((await post(await workout())).statusCode).toBe(200)
    expect((await post({ ...await workout(), nick: 'äiti_75' })).statusCode).toBe(429)
    expect((await post({ ...await workout(), nick: 'Muu' })).statusCode).toBe(200)
    now += 3_600_000
    expect((await post(await workout())).statusCode).toBe(200)
  })

  it('returns a non-cacheable JSON error on storage failure', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    send.mockRejectedValueOnce(new Error('Private data'))
    const response = await get()
    expect(response.statusCode).toBe(503)
    expect(JSON.parse(response.body)).toEqual({ error: 'unavailable' })
    expect(response.headers['cache-control']).toBe('no-store')
  })
})
