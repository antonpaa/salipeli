import { DynamoDBClient, TransactionCanceledException } from '@aws-sdk/client-dynamodb'
import {
  DynamoDBDocumentClient, GetCommand, QueryCommand, TransactWriteCommand,
  type GetCommandOutput, type QueryCommandOutput
} from '@aws-sdk/lib-dynamodb'
import { setTimeout as delay } from 'node:timers/promises'
import type { Entry } from '../shared/types'
import { HttpError } from './http'

export const db = DynamoDBDocumentClient.from(new DynamoDBClient({}))
const table = process.env.SCORES_TABLE
const board = { TableName: table, IndexName: 'board-score', ScanIndexForward: false }

function entry(row: NonNullable<GetCommandOutput['Item']>): Entry {
  return { nick: row.nick, charId: row.charId, score: row.score, ts: row.ts }
}

function get(nick_lower: string) {
  return db.send(new GetCommand({ TableName: table, Key: { nick_lower }, ConsistentRead: true }))
}

export async function best(nick: string) {
  const { Item } = await get(nick.toLowerCase())
  return Item ? entry(Item) : null
}

export async function top(limit: number) {
  const { Items } = await db.send(new QueryCommand({
    ...board, KeyConditionExpression: 'board = :b', ExpressionAttributeValues: { ':b': 'GLOBAL' }, Limit: limit
  }))
  return (Items ?? []).map(entry)
}

// Competition ranking: equal scores share a place. Count all pages, not just the top 50.
export async function rank(score: number) {
  let position = 1
  let cursor: QueryCommandOutput['LastEvaluatedKey']
  do {
    const page = await db.send(new QueryCommand({
      ...board, KeyConditionExpression: 'board = :b AND #score > :s',
      ExpressionAttributeNames: { '#score': 'score' },
      ExpressionAttributeValues: { ':b': 'GLOBAL', ':s': score },
      Select: 'COUNT', ExclusiveStartKey: cursor
    }))
    position += page.Count ?? 0
    cursor = page.LastEvaluatedKey
  } while (cursor)
  return position
}

// Nonce and rolling-hour metadata have no `board`, so never appear in the sparse index.
// Only change the best on improvement, but count every valid submission, even a tie.
export async function save(candidate: Entry, nonce: string): Promise<Entry> {
  const key = candidate.nick.toLowerCase()
  const attemptsKey = `#attempts#${key}`
  const now = candidate.ts
  const seconds = Math.ceil(now / 1000)
  for (let retry = 0; ; retry++) {
    const [{ Item: history }, previous] = await Promise.all([get(attemptsKey), best(key)])
    const attempts: number[] = (history?.times ?? []).filter((time: number) => time > now - 3_600_000)
    if (attempts.length >= 10) throw new HttpError(429, 'rate_limit')
    const improve = !previous || candidate.score > previous.score
    try {
      await db.send(new TransactWriteCommand({ TransactItems: [
        { Put: {
          TableName: table, Item: { nick_lower: `#spent#${nonce}`, ttl: seconds + 1800 },
          ConditionExpression: 'attribute_not_exists(nick_lower)'
        } },
        { Put: {
          TableName: table, Item: { nick_lower: attemptsKey, times: [...attempts, now], revision: nonce, ttl: seconds + 3600 },
          ConditionExpression: history ? 'revision = :old' : 'attribute_not_exists(nick_lower)',
          ExpressionAttributeValues: history ? { ':old': history.revision } : undefined
        } },
        ...(improve ? [{ Put: {
          TableName: table, Item: { nick_lower: key, board: 'GLOBAL', ...candidate, version: 1 },
          ConditionExpression: 'attribute_not_exists(nick_lower) OR #score < :new',
          ExpressionAttributeNames: { '#score': 'score' }, ExpressionAttributeValues: { ':new': candidate.score }
        } }] : [])
      ] }))
      return improve ? candidate : previous
    } catch (error) {
      if (!(error instanceof TransactionCanceledException)) throw error
      if (error.CancellationReasons?.[0]?.Code === 'ConditionalCheckFailed') throw new HttpError(409, 'already_used')
      // Another request may have changed the window or best; re-read before retrying.
      if (retry === 3) throw error
      await delay(10 * 2 ** retry + Math.random() * 10)
    }
  }
}
