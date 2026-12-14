---
title: "AI Agent Skills That Actually Get Reused"
description: "Why agent skills rot, and how to write SKILL.md files the agent finds, trusts and reuses: descriptions under 60 characters, scripts instead of inlined logic, and usage-aware lifecycle."
pubDate: "2026-12-15"
lang: "en"
tags: ["ai-agent", "skills", "agents", "automation", "local-first"]
---

An agent skill is a reusable procedure the model can load on demand. Done well, it turns a repeated multi-step task into one command. Done badly, it becomes another stale markdown file the agent ignores. Here is what makes the difference in practice.

## The discovery problem

The model cannot use a skill it cannot discover. Keep the frontmatter description short, specific and under 60 characters:

```yaml
name: deploy-staging
description: "Deploy the current branch to staging and verify health."
```

Long descriptions dilute attention when many skills are loaded. Avoid marketing words. State the capability, not the implementation.

## Keep logic out of the prompt

Do not ask the model to re-derive a complex parser or shell pipeline every time. Ship a script in `scripts/` and reference it from the skill:

```text
scripts/deploy.sh
scripts/verify.py
references/api-notes.md
```

The model should decide *when* to run the tool, not reimplement it token by token. This also makes the skill testable.

## Write for the next session

A skill survives context compaction and model switches. Include:
- prerequisites (credentials, binaries, config keys);
- the exact command sequence;
- how to verify success;
- the top three failure modes and what to do.

A checklist the agent can follow beats a prose essay.

## Lifecycle: usage, not just age

Skills rot when nobody tracks whether they work. Alice records `use_count`, `view_count`, `patch_count` and `last_activity_at` in a sidecar, then:
- archives stale, unused agent-created skills;
- never deletes; archives are restorable;
- exempts pinned skills from automatic transitions.

The key insight: **age alone is not a signal**. A six-month-old skill used daily is healthy; a one-week-old skill that always fails is not.

## Bundled vs optional

Not every skill belongs in the always-loaded set. Heavy or niche skills (MLOps, blockchain, creative) go into `optional-skills/` and are installed explicitly. Active skills are discovered from `~/.alice/skills/` and external dirs; platform and environment gates avoid loading irrelevant ones.

## Offering without cache-breaking

There is a subtle cost: scanning every `SKILL.md` on every keystroke or turn. Cache the skill manifest keyed by mtime and size, and inject skill commands as a user message rather than rewriting the system prompt mid-conversation. That keeps provider prompt caching valid.

## A minimal template

```markdown
---
name: my-procedure
description: "One-sentence capability, under 60 chars."
---

# My Procedure Skill

## When to Use
...

## Prerequisites
...

## How to Run
...

## Verification
...

## Pitfalls
...
```

## Related reading

[Alice skills page](/en/skills/), [persistent memory](/en/blog/ai-agent-memory-across-sessions-en/) and the [skills documentation](https://alice-agent.stuko.dev/docs/user-guide/skills).
