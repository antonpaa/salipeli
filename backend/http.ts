import type { APIGatewayProxyEventV2 } from 'aws-lambda'

export class HttpError extends Error {
  constructor(readonly status: number, code: string) {
    super(code)
  }
}

type Request = Pick<APIGatewayProxyEventV2, 'body' | 'isBase64Encoded' | 'rawPath' | 'queryStringParameters'>

export function json(data: unknown, statusCode = 200, cache = 'no-store') {
  return {
    statusCode,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': cache },
    body: JSON.stringify(data)
  }
}

type Response = ReturnType<typeof json>

export function endpoint(fn: (event: Request) => Response | Promise<Response>) {
  return async (event: Request) => {
    try {
      return await fn(event)
    } catch (error) {
      if (error instanceof HttpError) return json({ error: error.message }, error.status)
      // No event bodies, tokens, names or IPs in application logs.
      console.error('Leaderboard unavailable:', error instanceof Error ? error.name : 'unknown error')
      return json({ error: 'unavailable' }, 503)
    }
  }
}
