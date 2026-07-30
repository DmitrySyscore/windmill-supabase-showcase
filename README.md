# Windmill + Supabase — showcase prototype

A minimal but working example: the user fills in a form, Windmill validates the
input, writes it to Supabase and routes it into different branches.

The scenario is "feedback intake": form → normalization → write to Postgres →
escalation of low ratings → summary.

## What's inside

```
wmill.yaml                          wmill CLI config (sync push/pull)
docker-compose.yml                  local Windmill at http://localhost:8000
supabase/schema.sql                 public.feedback table, view, RLS
supabase/seed.sql                   test rows
f/showcase/
  create_feedback.ts                user input -> INSERT into Supabase
  list_feedback.ts                  query with filters
  update_feedback_status.ts         change status/priority
  feedback_stats.ts                 aggregates over the last N days
  feedback_intake.flow/             3-step flow with branching
  *.script.yaml                     JSON Schema — the input form is built from it
  *.example                         templates for the resource and the secret
```

**Where the "data input" happens:** Windmill generates the UI form itself from
the `main()` signature and the `schema` in `*.script.yaml` — an enum becomes a
dropdown, `format: email` becomes a validated field, `min/max` becomes a slider.
No separate frontend is needed for a prototype: the form lives on the
script/flow page and behind a public link (Details → Deploy to a public UI / App).

## Getting started in 5 steps

### 1. Supabase

Create a project on [supabase.com](https://supabase.com/), then run
`supabase/schema.sql` in the SQL Editor (and `supabase/seed.sql` if you want).

Copy from **Project Settings → API**: the `Project URL` and the `service_role` key.

> `service_role` bypassing RLS is fine for Windmill: the key is stored in a
> secret variable on the backend and is never shown to users. RLS is enabled on
> the table with no policies, so the data is unreachable with the anon key.

### 2. Windmill

Either the cloud — [app.windmill.dev](https://app.windmill.dev) — or locally:

```powershell
docker compose up -d
# http://localhost:8000, first login: admin@windmill.dev / changeme
```

### 3. The Supabase resource

In the UI: **Resources → Add resource → Supabase**, path `f/showcase/supabase`,
fields `url` and `key`. (The "as code" alternative is the `*.example` files in
`f/showcase/`.)

### 4. Push the code to the workspace

```powershell
npm install -g windmill-cli
wmill workspace add            # asks for the instance URL and a token (Settings -> Tokens)
wmill sync push
```

Or without the CLI: copy the contents of the `.ts` files into new scripts in the UI.

### 5. Try it

* `f/showcase/create_feedback` — fill in the form, hit Run → a row lands in Supabase.
* `f/showcase/feedback_intake` — the same input but through the flow: you see the
  step graph, the result of every step and which branch was taken.
* `f/showcase/list_feedback` — query with filters.
* `f/showcase/feedback_stats` — the summary.

## How the `feedback_intake` flow works

| Step | Type | What it does |
|------|------|--------------|
| `normalize` | inline script | trims strings, lowercases the email, clamps the rating to 1..5, computes a `spam_score`; throws on bad input, which stops the flow |
| `store` | call to the `create_feedback` script | reuse instead of copy-paste: the same code runs both from the form and from the flow |
| `route` | branchone | `results.store.rating <= 2` → `escalate` (status=`in_review`, priority=`high`), otherwise → `acknowledge` with the reply text |

Data travels between steps through `input_transforms`: `flow_input.*` is the user
input, `results.<step_id>.*` is the output of a previous step.

## Where to take it next

* **Schedule** — put a cron on `feedback_stats` (Schedules).
* **Webhook** — every script and flow already has an HTTP endpoint (Details →
  Webhooks), so you can post the form from any website.
* **App** — build a dashboard in the UI (Apps → New app): a table backed by
  `list_feedback`, a form backed by `create_feedback`, counters backed by
  `feedback_stats`. Apps are stored in this repository too, as
  `f/showcase/<name>.app/app.yaml`.
* **Approval step** — insert a manual approval between `store` and `escalate`.
* **Postgres directly** — instead of `@supabase/supabase-js` you can create a
  `postgresql` resource and write steps in plain SQL (`.pg.sql`); Windmill
  supports that too.
