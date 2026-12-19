# Salipeli deployment plan (package F prep)

Status: investigation only. Nothing was rebased, merged, committed, pushed or deployed. Written 2026-12-19 after `git fetch origin`.

## 1. What `origin/main` changed

| | |
|---|---|
| Local `main` | `af97a99` Initial spec.md (+ the whole game, **untracked**) |
| `origin/main` | `af97a99` → `fd8a077` "Initial GH action to deploy to AWS" (Jan Lipponen, 2026-12-19 11:09 +0200) |
| Files | one added file: `.github/workflows/deploy.yml` (125 lines). Nothing else changed. |
| Remote tree | `.github/workflows/deploy.yml`, `LICENSE`, `spec.md` |

Because local `main` has no commits of its own, `origin/main` is a **fast-forward** of local `main`. You do not need a rebase. Running `git merge --ff-only origin/main` before committing the game is enough.

### What `deploy.yml` does

- **Triggers:** every `push` to `main`, plus `workflow_dispatch` (manual). It has no `paths` filter, so **any** push to `main` (docs included) starts a production deploy.
- **Permissions:** `id-token: write`, `contents: read`. It uses GitHub OIDC with no stored AWS keys.
- **Concurrency:** group `deploy-prod`, `cancel-in-progress: false`, so runs go one at a time in a queue.
- **Node:** `22` (`actions/setup-node@v4`, `cache: npm`, which needs `package-lock.json` at the root. We have one).
- **Environments / approvals:** none. The jobs set no `environment:`, and the repo has no environments (public API returns `total_count: 0`). There is no dev/prod split and no manual gate.
- **IaC:** **none.** The workflow does not create or update infrastructure. It assumes an S3 bucket, a CloudFront distribution and three Lambda functions already exist.
- **AWS references:** these all come from repository **variables** (not secrets). There is no hard-coded account or region.
  - `vars.AWS_ROLE_ARN`: the OIDC role for `aws-actions/configure-aws-credentials@v4`
  - `vars.AWS_REGION`
  - `vars.S3_BUCKET`
  - `vars.CF_DISTRIBUTION_ID`
  - The workflow uses no `secrets.*` at all.
- **Jobs:**
  1. `test`: `npm ci`, `npm run typecheck --if-present`, `npm test --if-present`.
  2. `deploy-frontend` (needs test):
     - Runs `npm ci`, then `npm run build --workspace game`, and expects the output in **`game/dist/`** (`test -f game/dist/index.html`).
     - Runs `aws s3 sync game/dist/assets s3://$BUCKET/assets --delete` with `immutable, max-age=31536000`.
     - Syncs the remaining files with `--delete` and `max-age=300`, excluding `assets/*` and `index.html`.
     - Uploads `index.html` last with `no-cache`.
     - Runs `cloudfront create-invalidation /*`.
  3. `deploy-backend` (needs test):
     - Runs only if **`backend/src/session.ts`, `backend/src/post-score.ts` and `backend/src/get-scores.ts`** all exist. Otherwise it prints a notice and skips, which counts as success.
     - Bundles each file with `npx esbuild --format=esm --target=node22 --external:@aws-sdk/* --minify` into `build/<f>/index.mjs`, then zips it.
     - Runs `aws lambda update-function-code` on functions named **`salipeli-session`, `salipeli-post-score`, `salipeli-get-scores`**, then `aws lambda wait function-updated`. This updates code only.
- **Run history:** the one run so far (push of `fd8a077`, 2026-12-19 09:09 UTC) **failed** in the `test` job at the `actions/checkout@v4` step, so both deploy jobs were skipped. Reading the logs needs authentication, and `gh` is not installed here, so the cause is unconfirmed. Check it before relying on the pipeline.
- **Unverified:** whether the four repo variables and the OIDC role trust policy exist. That needs `gh variable list` or the repo settings, both of which need auth.

## 2. Gap analysis vs. this game

| Pipeline expects | This game has | Effect on first push |
|---|---|---|
| npm workspace `game` with its own `package.json` (`npm run build --workspace game`) | One root `package.json`, no `workspaces`. `game/` is a source folder | **`deploy-frontend` fails** ("No workspaces found") |
| Output in `game/dist/` | Vite writes `dist/` at the root | Would fail `test -f` even if the build ran |
| `typecheck` script (optional) | None. `npm run build` already runs `tsc --noEmit` | Skipped, harmless |
| `npm test` | `vitest run` (scoring, api, crowd, floor, poses tests) | Runs. Must pass on Linux |
| `backend/src/{session,post-score,get-scores}.ts` | `backend/{startSession,postScore,getScores}.ts` (+ `db.ts`, `http.ts`), bundled by `node backend/build.mjs` into CJS `backend/dist/<name>/index.cjs` | **`deploy-backend` silently skips** (reports green but deploys nothing) |
| Lambdas named `salipeli-session` etc. | `infra/template.yaml` sets no `FunctionName`, so SAM generates names such as `salipeli-dev-StartSession-AbC123` | Even with fixed paths, `update-function-code` would hit nonexistent functions |
| Existing bucket and distribution | The SAM stack creates them (outputs `Bucket`, `DistributionId`, `SiteUrl`, `ScoreTable`) | Compatible if the vars are filled from stack outputs |
| (nothing) | Remote board needs `VITE_USE_REMOTE_LEADERBOARD=true` **at build time** (`game/board.ts:10`) | Not set, so the deployed game would use the device-only board |
| (nothing) | Same-origin `/api/*` through CloudFront to the HTTP API (in the SAM template) | Comes from the SAM stack. The workflow neither breaks nor provides it |
| `s3 sync --delete` on `assets/` | `infra/README.md` says to keep old hashed files for open tabs | Minor: open tabs may 404 on lazy chunks after a deploy |
| esbuild ESM with SDK external | Our build is CJS with the locked SDK bundled | Either works on `nodejs22.x` with `index.handler`, but two build paths will drift |

### Overlap or conflict between the workflow and `infra/`

They do not create competing stacks, because the workflow has no IaC. The two are **complementary but disconnected**:

- the SAM template owns the resources (table, secret, HTTP API, 3 Lambdas, private bucket + OAC, CloudFront with `/api/*` behaviour)
- the workflow owns code and content delivery, but assumes different names and layout

The only real conflict to avoid: someone hand-creating a bucket, distribution and `salipeli-*` functions to satisfy the workflow while also deploying the SAM stack. That would mean two buckets, two distributions and orphan Lambdas.

**Recommendation (owner decision):** keep `infra/template.yaml` as the single source of truth for infrastructure, and adapt the workflow to this repo rather than the reverse. Reasons:

- the template already encodes the security model: private bucket with OAC, scoped DynamoDB IAM, a generated signing secret, prod deletion protection, throttling and same-origin `/api`
- the workflow alone can never create the API, the table or the secret

Proposed workflow changes, committed in the same push as the game:

1. `test` job: `npm ci && npm test`. Optionally add a `"typecheck": "tsc --noEmit"` script.
2. Frontend build: `VITE_USE_REMOTE_LEADERBOARD=true npm run build`, with `DIST=dist`.
3. Backend: run `node backend/build.mjs`, then either:
   - **(a, preferred)** `sam deploy --template-file infra/template.yaml --stack-name salipeli-$STAGE --parameter-overrides Stage=$STAGE --resolve-s3 --capabilities CAPABILITY_IAM --no-confirm-changeset --no-fail-on-empty-changeset`. This keeps code and infra in one place, and you read the bucket and distribution IDs from stack outputs instead of vars. Or:
   - **(b)** keep code-only updates: add `FunctionName: !Sub '${AWS::StackName}-session'` (etc.) to the template, or look the names up from the stack, and zip `backend/dist/<name>/index.cjs`.
   (a) needs a broader OIDC role (CloudFormation, IAM PassRole, Lambda, API GW, DynamoDB, Secrets Manager, S3, CloudFront); (b) needs only `s3:*Object`/`ListBucket`, `cloudfront:CreateInvalidation`, `lambda:UpdateFunctionCode`/`GetFunction`, `cloudformation:DescribeStacks`.
4. Add `paths-ignore: ['docs/**', '**/*.md']`, or switch to deploy-on-dispatch or tags, so doc commits do not deploy prod.
5. Add `environment: dev` / `environment: prod` with a required reviewer on prod, matching README's "deploy dev before separately approving prod".
6. Assets: drop `--delete` on `assets/` (or prune old hashes after N days).

Bootstrap: do the first stack creation manually from a laptop with `sam deploy --confirm-changeset` (infra/README.md). Then set `AWS_REGION`, `S3_BUCKET`, `CF_DISTRIBUTION_ID` (or the stack name) and `AWS_ROLE_ARN` as repo or environment variables.

## 3. Rebase mechanics

### Collisions

`origin/main` adds only `.github/workflows/deploy.yml`, and no local `.github/` exists. **Nothing collides**: no untracked file would block `merge --ff-only`. `LICENSE` and `spec.md` are identical on both sides.

### Commit vs. exclude

| Path | Size | Proposal |
|---|---|---|
| `index.html`, `game/`, `shared/`, `backend/*.ts`, `backend/build.mjs`, `infra/`, `tests/`, `public/`, `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts` | ~1 MB | **commit** (production) |
| `CONTRACT.md`, `DELIVERY.md`, `HANDOFF.md`, `docs/` | small | commit (process docs) |
| `nordic-study/` | 48 KB | commit: it is the source used to bake `game/art/nordic.webp` |
| `studies/`, `comic-study/` | 80 KB | commit or ignore (owner). Small and harmless; not in the Vite build |
| `captures/` | **31 MB** PNGs | **exclude** (`captures/` in `.gitignore`). HANDOFF.md links into it; either accept broken links or later commit a curated handful via Git LFS |
| `dist/`, `backend/dist/` | build output | already ignored (`dist/` matches both) |
| `.aws-sam/`, `.env*`, `.DS_Store`, `coverage/` | — | already ignored |
| `.claude/launch.json` | small | optional commit (dev preview config) |
| `.claude/settings.local.json` | — | **ignore** (not present now, add pre-emptively) |
| `build/` (workflow's Lambda zip dir) | — | ignore |

Proposed `.gitignore` additions:

```
captures/
build/
.claude/settings.local.json
*.zip
```

### Proposed commit split (on top of `fd8a077`)

1. `chore: gitignore captures, build output, local Claude settings`
2. `feat: game client, shared rules and assets` (`index.html`, `game/`, `shared/`, `public/`, `package*.json`, `tsconfig.json`, `vite.config.ts`)
3. `feat: leaderboard Lambdas and SAM infrastructure` (`backend/`, `infra/`)
4. `test: vitest suites and capture scripts` (`tests/`)
5. `docs: contract, delivery, handoff, deploy plan` (+ optionally `nordic-study/`, `studies/`, `comic-study/`, `.claude/launch.json`)
6. `ci: adapt deploy workflow to root Vite build, backend/build.mjs and SAM stack` (section 2 changes)

Every commit pushed at once triggers **one** run on the final head, so the split costs nothing at deploy time. Commit 6 must be in the same push, otherwise the run fails at `--workspace game`.

### Dry run in a scratch clone (to execute later; nothing here touches the real checkout)

```sh
rm -rf /tmp/salipeli-dry && git clone https://github.com/jlipponen/salipeli.git /tmp/salipeli-dry
cd /tmp/salipeli-dry            # already at origin/main (fd8a077)
# copy the working tree minus excluded paths
rsync -a --exclude .git --exclude node_modules --exclude dist --exclude backend/dist \
  --exclude captures --exclude .DS_Store /Users/anton/salipeli/ /tmp/salipeli-dry/
# apply .gitignore additions + workflow edits here, then:
git status --short               # confirm no captures/, dist/, secrets
npm ci && npm test
VITE_USE_REMOTE_LEADERBOARD=true npm run build && test -f dist/index.html
node backend/build.mjs && ls backend/dist/*/index.cjs
sam validate --lint --template-file infra/template.yaml --region eu-north-1   # local lint only
# optional: run the workflow locally with `act -n` (dry, no AWS)
git add -A && git commit ...     # commits 1-6 as above
du -sh .git                      # expect a few MB, not 30+
```

Once that passes, do the real sequence in `/Users/anton/salipeli`, only when the owner asks and no agents are editing:

1. `git fetch origin`
2. `git merge --ff-only origin/main`
3. Commits 1–6.
4. `git log --stat origin/main..`
5. `git push origin main`, after the stack is bootstrapped and the vars are set. Alternatively, push to a branch first and run `workflow_dispatch` on it.

### Expected first-deploy risks

- The pipeline has never succeeded. The first run failed at checkout, cause unknown.
- OIDC role trust policy has to allow `repo:jlipponen/salipeli:ref:refs/heads/main` (and the environment claim if environments are added).
- Vars unset → `configure-aws-credentials` fails.
- Vitest differences on Linux (path case sensitivity, fonts); `npm ci` platform binaries. The lockfile already contains `@esbuild/linux-x64` and `@rollup/rollup-linux-x64-gnu`.
- `tsc --noEmit` inside `npm run build` covers `tests/`, so type errors in tests block the deploy.
- CloudFront propagation (5–15 min) and the `/api/*` 15 s cache. Expect a stale board briefly.
- `SESSION_SECRET` dynamic reference resolves only at stack deploy. A code-only update keeps the old value, which is fine.
- Deleting old hashed assets breaks already-open tabs.
- Cost: Secrets Manager (~$0.40/mo), CloudFront, Lambda, DynamoDB on-demand. Small, but set a budget alarm.
- Prod has DynamoDB deletion protection, so a mistaken `Stage` change cannot be undone silently. Never change the stage of an existing stack.

### Smoke test (dev first, then prod)

1. `curl -s $SITE/` returns the game HTML, and `curl -sI $SITE/assets/<hash>.js` shows `cache-control: ...immutable`.
2. `curl -s "$SITE/api/scores?limit=50"` returns JSON `{scores:[...]}` (≤ 50 entries).
3. On a phone, play a **real workout of at least 60 s** with at least one completed set. Submit, then check the result screen rank and that the global **top 50** shows the nick.
4. Run the scripted Savu75 check from `infra/README.md` against the dev URL (session → wait 61 s → POST → `/api/scores/me`).
5. Offline fallback: enable airplane mode (or block `/api/*` in devtools), finish a workout, and confirm the device board is shown without errors. Reconnect and confirm the remote board returns.
6. Abuse sanity: a POST without a token, or one sent before 60 s, is rejected. More than 5 req/s gets throttled (429).

## 4. Open questions for the owner

1. **AWS account:** which account and profile? Who creates the OIDC role, and with what permission scope (code-only (b) or full `sam deploy` (a))?
2. **Region:** `eu-north-1` (Stockholm, README default) or `eu-west-1` (Ireland)? This cannot change after the stack is created.
3. **Environments:** one prod stack for the "push once to test" goal, or `salipeli-dev` first and then prod? Should prod require a reviewer?
4. **Domain:** the default `*.cloudfront.net`, or a custom domain? A custom domain needs an ACM cert in `us-east-1`, a Route 53 or external DNS record, and `Aliases` on the distribution (not in the template yet).
5. **Trigger policy:** keep deploy-on-every-push-to-`main`, or add `paths-ignore`, or move to `workflow_dispatch`/tags?
6. **Workflow ownership:** the workflow was authored on the remote by a collaborator. Is it fine to rewrite it for the root layout and the SAM-based approach (section 2), or should the game be restructured into a `game` workspace with `backend/src/*` to fit the workflow as written? Recommended: adapt the workflow.
7. **Repo content:** commit `studies/`, `comic-study/`, `.claude/launch.json`? Keep `captures/` out (31 MB), or add a curated subset via LFS?
8. **Failed run:** someone with repo access should check the checkout failure in run `50469080608`.
