---
title: "Open-Source Computer Use: Grounding Is the Hard Part"
description: "What an open-source computer-use agent needs beyond screenshots: accessibility trees, OCR and icon detection, stable element refs, verified actions, login-wall detection and browser API fallbacks."
pubDate: "2026-12-16"
lang: "en"
tags: ["computer-use", "ai-agent", "browser", "grounding", "open-source"]
---

Clicking a button sounds easy. Doing it reliably in an arbitrary desktop application is the hard problem in computer use. A model capable of reasoning about a screenshot still fails if the harness cannot answer three questions: what is clickable, where is it now, and did my action work?

## 1. Perception: combine sources, don't trust one

On Linux, AT-SPI exposes real widgets — roles, names, bounds, actions — for GTK and many Qt apps. Electron and web apps often expose almost nothing, and Google web apps are the extreme case. A robust harness merges:

- **accessibility tree** (preferred: native actions, no pointer movement);
- **DOM-derived text** when the accessibility tree is empty;
- **OCR / icon detection** (Tesseract or OmniParser) for canvas-like UIs.

Sources are ranked and spatially deduplicated by IoU so the same control is not numbered twice.

## 2. Stable refs

Snapshots renumber elements. If `browser_observe` returns `e12` and the next snapshot reassigns it to `e30`, a click lands somewhere else. Keep a stable identity — role plus normalized name, hashed — and resolve it to the current ref before acting. Never click a stale index without re-checking the snapshot it came from.

## 3. Verify after every action

The most dangerous failure is the silent no-op: the model reports success, the screen never changed. Compare a page fingerprint (URL, title and accessibility-tree hash) before and after each state-changing action. If nothing changed, attach a reflection to the tool result and force a different strategy instead of retrying the same click.

## 4. Explicit waits

A page is not ready when the socket opens. Wait for three stages:
1. `document.readyState === 'complete'`;
2. network idle (resource count stable across samples);
3. SPA settled (snapshot fingerprint stable).

Without that, the agent acts on a loading skeleton.

## 5. Know when the UI is the wrong tool

A login wall is not a puzzle to solve with coordinates. Google rejects logins from browser fingerprints it does not trust, and the correct route is OAuth/API. Detect `password`, `Sign in to`, `Inicia sesión` in the snapshot, stop, and hand the model an API route: Search Console via `webmasters`, GitHub via a token, Cloudflare via a scoped key. Offer an explicit `allow_login_ui` escape hatch only for tasks that truly require the UI.

## 6. Input is a boundary, not a given

On Wayland, global input injectors write to whatever has focus — the agent's own panel can steal it. Before typing, check the active window; focus the target explicitly or reject the action. Use `wtype`/`ydotool` with real error reporting, fall back between them on crashes, and paste long text via clipboard instead of thousands of keystrokes.

## 7. Learn from the open ecosystem

You do not need to vendor another agent:

- **Stagehand**: `observe` / `act` / `extract` split;
- **Playwright MCP / Chrome DevTools MCP**: accessibility snapshots and explicit waits;
- **OpenCUA** (MIT): grounding models and evaluation sets;
- **Agent-S** (Apache-2.0): reflection after failed actions;
- **UI-TARS** (Apache-2.0): normalized action space.

The pattern to copy is the interface, not the binary. Keep the toolset narrow and integrate at the edges.

## Try it in Alice

```bash
alice computer-use doctor --native
```

See also [the tools reference](https://alice-agent.stuko.dev/docs/reference/tools-reference), [persistent memory](/en/blog/ai-agent-memory-across-sessions-en/) and [local-first agents](/en/blog/local-first-ai-agent-why-run-locally/).
