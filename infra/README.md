# Publish Salipeli

Run these commands **from the repository root**. No AWS account is needed for local play or tests. Publishing creates billable resources and a public URL: confirm the account, region and release first. Deploy and smoke-test **dev** before separately approving **prod**.

## Build and validate locally

Use Node.js 22.12+ (22 or 24), npm, and for deployment a recent SAM CLI and AWS CLI v2. Use an approved AWS profile, not keys in the repo. `npm run dev` uses the device board by default. `VITE_USE_REMOTE_LEADERBOARD=true` is a **build-time** switch; a remote build needs the same-origin `/api/*` routes and falls back to the device board if disconnected.

```sh
npm ci
npm test
VITE_USE_REMOTE_LEADERBOARD=true npm run build
node backend/build.mjs
sam validate --lint --template-file infra/template.yaml --region eu-north-1
```

The Vite site is `dist/`. The separate esbuild step bundles the shared rules and locked AWS SDK into `backend/dist/{startSession,getScores,postScore}/index.cjs`. These three folders are the template's `CodeUri` inputs; `index.handler` is the exported function in each. Deploy the template directly, **not** a stale `.aws-sam` build. Rebuild both targets when changing scoring or balance. The Vitest API tests use an in-memory SDK mock; SAM local is not needed and would otherwise need a table and explicit environment settings.

## Deploy an isolated stack

The example uses Stockholm (`eu-north-1`); Ireland (`eu-west-1`) also works. Keep the same region on updates. CloudFront is global. For production repeat the build and deploy in the approved profile with `STAGE=prod`, which creates a different stack, bucket, secret, distribution and table. **Do not change the stage of an existing stack.** Production enables DynamoDB deletion protection. Review the change set before confirming it.

```sh
export AWS_PROFILE=your-approved-profile
export AWS_REGION=eu-north-1
STAGE=dev
STACK="salipeli-$STAGE"
aws sts get-caller-identity
sam deploy --template-file infra/template.yaml --region "$AWS_REGION" \
  --stack-name "$STACK" --parameter-overrides "Stage=$STAGE" \
  --resolve-s3 --capabilities CAPABILITY_IAM --confirm-changeset --no-fail-on-empty-changeset
```

CloudFormation generates a Secrets Manager value and supplies `SESSION_SECRET` to the two POST Lambdas at deployment. The read/write Lambdas receive `SCORES_TABLE` and scoped DynamoDB access. Never set these in Vite. Restrict access to Lambda configuration. If rotating the secret, update both POST functions together to re-resolve it (rotation alone does not refresh dynamic references); outstanding sessions will expire. Allow for Secrets Manager, logs, requests, bandwidth and storage in the deployment budget.

## Upload the game

The private bucket only grants object reads to its CloudFront distribution via OAC. CloudFront sends `/api/*` to the HTTP API's `$default` stage, preserving `/api` and forwarding `limit` and `nick`. No browser-side origin configuration or CORS setup is needed. Upload assets before replacing the entry page; leave older hashed files available for open tabs.

```sh
output() {
  aws cloudformation describe-stacks --stack-name "$STACK" \
    --query "Stacks[0].Outputs[?OutputKey=='$1'].OutputValue | [0]" --output text
}
BUCKET=$(output Bucket)
DISTRIBUTION=$(output DistributionId)
export SITE=$(output SiteUrl)
printf '%s\n' "$BUCKET" "$DISTRIBUTION" "$SITE"
aws s3 sync dist/ "s3://$BUCKET/" --exclude 'index.html'
aws s3 cp dist/index.html "s3://$BUCKET/index.html" --content-type 'text/html; charset=utf-8' --cache-control no-cache
aws cloudfront create-invalidation --distribution-id "$DISTRIBUTION" --paths '/*'
```

## Dev smoke test

Wait for distribution propagation and invalidation. Verify the printed URL is **dev**. Open it on a phone, play a workout with at least one completed set for 60+ seconds and check the result and global board. Then run the following against the same CloudFront URL. It writes one `Savu75` dev score after a real minute; use a fresh dev nickname if this one already has a higher score. The fixture is Tuula's 85 kg × 8 squat: 68 × 1.10 rounded to 75.

```sh
[ "$STAGE" = dev ] && node --input-type=module <<'JS'
import assert from 'node:assert/strict'
import { setTimeout as wait } from 'node:timers/promises'
async function api(path, body) {
  const res = await fetch(process.env.SITE + '/api/' + path, body && {
    method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify(body)
  })
  if (!res.ok) throw Error(`${path}: ${res.status}`)
  return res.json()
}
assert.ok(Array.isArray((await api('scores?limit=50')).scores))
const {token} = await api('session', {})
assert.ok(token)
await wait(61_000)
const nick = 'Savu75'
const sets = [{kind:'lift', exercise:'squat', at:5000, kg:85, reps:8, success:true, viewers:0}]
const saved = await api('scores', {token, nick, charId:'tuula', score:75, sets, version:1})
assert.equal(saved.best.score, 75)
assert.ok(saved.rank >= 1)
assert.deepEqual((await api('scores/me?nick=' + nick)).best, saved.best)
console.log('Dev score saved:', saved)
JS
```

## Operating notes

- Top lists accept `limit=1..50` and may lag up to 15 seconds in CloudFront, plus DynamoDB index propagation. Personal bests use consistent reads. Rank is one plus the count of strictly higher scores; ties share rank. Rank queries paginate the index and are intended for game-scale traffic.
- A signed session is single-use, valid 60–1,800 seconds after issuance. The server replays the log and checks set completion, score ceiling, weights and energy; outcomes and spectators remain self-reported. Nicknames are public, case-insensitive and not proof of identity. No IPs or workout logs go to DynamoDB. Only the best score persists; spent nonces and rolling-hour timestamps expire by TTL.
- API Gateway limits each route to 5 requests/s, burst 10. Each nickname can submit 10 valid results in a rolling hour, including non-improvements. A timeout after a write may mean the result was saved; use `/api/scores/me?nick=...` to check. The API endpoint itself is public; these are lightweight game checks, not account authentication.
