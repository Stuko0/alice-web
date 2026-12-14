---
title: "How to Give an AI Agent Memory Across Sessions"
description: "A practical guide to persistent memory for AI agents: what to store, when to recall it, how to avoid cache-breaking, and how Alice implements it with a memory manager and skills."
pubDate: "2026-12-14"
lang: "en"
tags: ["ai-agent", "memory", "persistent-memory", "context", "local-first"]
---

Most AI assistants forget everything when a conversation ends. You explain your stack, your preferences and your project twice a week, and the agent starts cold every time. Persistent memory fixes that — but only if it is designed as a retrieval system, not as a growing blob pasted into every prompt.

## What "memory" actually means

There are three different things people call memory:

1. **Conversation history** — the messages in the current session. Useful, expensive, and bounded by the model's context window.
2. **Recall** — a small set of facts retrieved for the current query ("my staging cluster is in `eu-west`").
3. **Procedural memory** — skills: reusable instructions the agent learned or you wrote ("how this repo runs tests").

Only (2) and (3) survive across sessions without paying for the whole transcript.

## The rule: keep the cached prefix stable

Long-lived conversations depend on provider prompt caching. If you rebuild the system prompt or inject memory into the middle of the history, you invalidate the cached prefix and pay full price for every turn. The safe pattern is:

- Build the system prompt **once** per session and replay it byte-for-byte.
- Inject recalled facts into the **current turn** only, as API-call context — never into stored history.
- Store skills as files, and load them on demand with a command or tool, not by rewriting the system prompt mid-conversation.

Alice does exactly this. `agent/system_prompt.py` caches the prompt on the agent instance; `agent/turn_context.py` prefetches memory once per turn and injects it into the user message copy used for the API request; the stored conversation stays clean.

## What to store (and what not to)

Store:
- stable preferences ("reply in Spanish", "use pnpm, not npm");
- project facts ("production is a single Go binary behind Cloudflare");
- procedures you repeat ("deploy is `make release` then `alice cron run`").

Do not store:
- secrets (API keys, tokens, passwords) — keep them in `.env` or a secret manager;
- transcripts verbatim — summarize to the durable fact;
- volatile state ("today I was debugging…").

A useful test: if the fact will still be true in three months, it belongs in memory.

## How recall should work

1. **Prefetch once per turn**, with a short deadline. Slow providers must not delay the first token.
2. **Score by relevance**, not recency alone. A fact from six months ago about your database is more useful than what you had for lunch yesterday.
3. **Cap the injected text.** Memory is context, not a second system prompt. A few hundred tokens is usually enough.
4. **Degrade safely.** If the memory backend is down, the agent should continue without it, not fail the turn.

In Alice, `MemoryManager.prefetch_all` fans out to providers in parallel with a 150 ms deadline and merges labeled blocks; `queue_prefetch_all` does the writing in the background so the turn loop never blocks on network I/O.

## Skills are procedural memory

Facts answer "what is true". Skills answer "how do we do this here". Alice stores them as `SKILL.md` files with frontmatter, loads them via `skill_view`, and the curator tracks usage and archives stale ones. That makes procedures reviewable, versionable, and shareable — unlike a paragraph buried in a vector store.

## A minimal implementation path

If you are adding memory to your own agent:

1. Start with a single JSON or SQLite file of key/value facts, loaded once per process.
2. Add a `recall(query)` step before the API call, capped at ~300 tokens.
3. Keep a separate `remember(fact)` tool that writes only durable facts.
4. Only then add embeddings or an external provider. Most agents never need them.

## Common failure modes

- **Memory drift**: old facts contradict new ones. Store a timestamp and let recall prefer recent entries for the same key.
- **Prompt-cache invalidation**: injecting memory into the system prompt mid-session. Inject into the current turn instead.
- **Secret leakage**: dumping environment variables into memory files. Redact before storing.
- **Recall storms**: fetching memory on every tool iteration. Fetch once per user turn.

## Try it in Alice

```bash
alice memory status
alice skill_view <name>
```

See also [Alice skills](/en/skills/), [the local-first argument](/en/blog/local-first-ai-agent-why-run-locally/) and the [memory documentation](https://alice-agent.stuko.dev/docs/user-guide/features/memory).
