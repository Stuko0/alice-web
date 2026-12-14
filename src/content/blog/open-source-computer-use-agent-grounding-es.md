---
title: "Computer use open source: la parte difícil es el grounding"
description: "Qué necesita un agente de computer use open source más allá de capturas: árbol de accesibilidad, OCR y detección de iconos, refs estables, acciones verificadas, detección de login y alternativas API."
pubDate: "2026-12-16"
lang: "es"
tags: ["computer-use", "ai-agent", "navegador", "grounding", "open-source"]
---

Hacer clic en un botón suena fácil. Hacerlo de forma fiable en una aplicación de escritorio arbitraria es el problema difícil del computer use. Un modelo capaz de razonar sobre una captura sigue fallando si el harness no responde tres preguntas: qué se puede clicar, dónde está ahora y si mi acción funcionó.

## 1. Percepción: combina fuentes, no confíes en una sola

En Linux, AT-SPI expone widgets reales —roles, nombres, límites, acciones— para GTK y parte de Qt. Electron y las apps web suelen exponer casi nada, y las apps web de Google son el caso extremo. Un harness robusto fusiona:

- **árbol de accesibilidad** (preferido: acciones nativas, sin mover el puntero);
- **texto derivado del DOM** cuando el árbol está vacío;
- **OCR / detección de iconos** (Tesseract u OmniParser) para UIs tipo canvas.

Las fuentes se ordenan por prioridad y se deduplican espacialmente por IoU para que el mismo control no aparezca numerado dos veces.

## 2. Refs estables

Los snapshots renumeran elementos. Si `browser_observe` devuelve `e12` y el siguiente snapshot lo reasigna a `e30`, el clic cae en otro sitio. Mantén una identidad estable —rol más nombre normalizado, hasheado— y resuélvela al ref actual antes de actuar. Nunca hagas clic con un índice obsoleto sin verificar el snapshot del que viene.

## 3. Verifica después de cada acción

El fallo más peligroso es el *no-op* silencioso: el modelo informa de éxito, la pantalla nunca cambió. Compara una huella de página (URL, título y hash del árbol de accesibilidad) antes y después de cada acción que cambia estado. Si no cambió nada, adjunta una reflexión al resultado de la herramienta y obliga a cambiar de estrategia en vez de repetir el mismo clic.

## 4. Esperas explícitas

Una página no está lista cuando se abre el socket. Espera tres etapas:
1. `document.readyState === 'complete'`;
2. red inactiva (número de recursos estable entre muestras);
3. SPA asentada (huella del snapshot estable).

Sin eso, el agente actúa sobre un esqueleto de carga.

## 5. Saber cuándo la UI es la herramienta equivocada

Un muro de login no es un acertijo de coordenadas. Google rechaza logins de huellas de navegador que no confía, y la ruta correcta es OAuth/API. Detecta `password`, `Sign in to`, `Inicia sesión` en el snapshot, detente y entrega al modelo una ruta API: Search Console vía `webmasters`, GitHub vía token, Cloudflare vía token con scope. Ofrece un `allow_login_ui` explícito solo para tareas que realmente exigen la UI.

## 6. La entrada es un límite, no un dato

En Wayland, los inyectadores globales escriben en lo que tenga el foco: el propio panel del agente puede robárselo. Antes de escribir, comprueba la ventana activa; enfoca el destino o rechaza la acción. Usa `wtype`/`ydotool` con errores reales, conmuta entre ellos si uno falla, y pega texto largo por portapapeles en vez de miles de pulsaciones.

## 7. Aprende del ecosistema abierto

No hace falta vendorizar otro agente:

- **Stagehand**: separación `observe` / `act` / `extract`;
- **Playwright MCP / Chrome DevTools MCP**: snapshots de accesibilidad y esperas explícitas;
- **OpenCUA** (MIT): modelos de grounding y benchmarks;
- **Agent-S** (Apache-2.0): reflexión tras acciones fallidas;
- **UI-TARS** (Apache-2.0): espacio de acciones normalizado.

La interfaz es lo que vale copiar, no el binario. Mantén el toolset estrecho e integra en los bordes.

## Pruébalo en Alice

```bash
alice computer-use doctor --native
```

Ver también [referencia de herramientas](https://alice-agent.stuko.dev/docs/reference/tools-reference), [memoria persistente](/es/blog/ai-agent-memory-across-sessions-es/) y [agentes local-first](/es/blog/local-first-ai-agent-why-run-locally/).
