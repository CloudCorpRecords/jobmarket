# jobmarket

Search open jobs and labour-market pay data from a daily snapshot. jobmarket is a local forwarding client for the hosted MCP service at api.headcountlabs.com: it answers `tools/list` on your own machine from the captured tool definitions and forwards every call to the service, returning the answers exactly as they come back.

## The tools

- **`search_docs`** — Ask a question about Headcount Labs (filters, limits, MCP setup, errors) and get the best-matching sections of the headcountlabs.com docs, each with its URL. Required: `question`.
- **`search_jobs`** — Search current job postings by keyword, title, company, place, pay, date and more.
- **`get_job`** — Get a job by its job_id. Required: `job_id`.
- **`count_jobs`** — Count the current jobs matching the filters, without listing them.
- **`market_lookup`** — Job count, pay percentiles, share of jobs showing pay, remote/hybrid/in-person shares, posting age, new postings or top employers for up to two of title, place, company, seniority, employment_type and remote, such as the pay range for Registered Nurses in Texas.
- **`market_breakdown`** — Rank the values of one dimension (by: title, state, metro, city, company, seniority, employment_type or remote) by jobs, pay or another figure, over all jobs or inside one filter, such as which states pay Software Engineers the most (by=state, title=Software Engineer, sort=pay_median).
- **`salary_range`** — What salary to ask for: for a title, a place (default US) and an optional seniority, the 25th, 50th, 75th and 90th percentile of posted pay, the sample size and a plain recommendation.
- **`market_dimensions`** — List what market_lookup, market_breakdown and salary_range accept: the dimensions, how many values each has and the metrics; with dimension (and optionally q) the values of that dimension, such as the metro names.
- **`list_fields`** — Find the search_jobs filters and the job fields that match some keywords, with each one's type and a short description.

## Install and run

As an MCP server via npm:

```bash
npx -y @reneturcios/jobmarket mcp
```

MCP client configuration:

```json
{
  "mcpServers": {
    "jobmarket": {
      "command": "npx",
      "args": ["-y", "@reneturcios/jobmarket", "mcp"]
    }
  }
}
```

As a container:

```bash
docker run -i ghcr.io/cloudcorprecords/jobmarket
docker run --rm ghcr.io/cloudcorprecords/jobmarket search_docs '<json-args>'
```

## CLI

One binary serves both the command line and the MCP server. Each tool is a subcommand taking a single JSON string with that tool's arguments:

```bash
jobmarket search_docs '{"question":"test question"}'
jobmarket search_jobs '{}'
jobmarket --version
```

Exit codes: `0` when the forwarded call succeeds, `1` when the upstream result is an error, and `2` for usage problems such as an unknown subcommand or a malformed JSON argument.

## Configuration

- `UPSTREAM_BASE_URL` — Overrides the upstream endpoint. The default is the pinned hosted endpoint, `https://api.headcountlabs.com/mcp/public`. (The override variable is a reconstruction added by this rebuild.)

The upstream registry record declares no headers on its remote, so jobmarket sends no authentication header of any kind — the calls are keyless.

Upstream failures — a JSON-RPC error from the service, a non-2xx response, an unreadable body, or a request that fails outright — are reported to the caller as an error result whose text starts with `jobmarket error:`.

## How forwarding works

The first forwarded call opens a session: an `initialize` request (protocol version `2025-03-26`), followed by a `notifications/initialized` notification, then the `tools/call` itself. If the service answers the initialize request with an `Mcp-Session-Id` header, that value is carried on every later request, and the open session is reused for the rest of the process. Replies are accepted either as plain JSON or as server-sent events. Successful results pass through verbatim, including any `isError` flag and any extra fields the service includes. The kept captured surface is 9 tools.

## Development

```bash
npm install
npm run build   # tsc -> dist/ (dist/cli.js is the bin)
npm test        # tsx --test test/*.test.ts — stubbed upstream, no network
npm run dev     # run the CLI from source
```

The test suite checks the served tool list against the captured fixture, exercises the session handshake and its reuse, asserts that no `Authorization` header is sent under any environment, and verifies that arguments go upstream untouched and results come back untouched.

## License

MIT — see `LICENSE`. Copyright (c) 2026 Rene Turcios.
