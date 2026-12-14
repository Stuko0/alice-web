---
title: "Cómo dar memoria a un agente de IA entre sesiones"
description: "Guía práctica de memoria persistente para agentes de IA: qué guardar, cuándo recuperarlo, cómo no romper la caché de prompt y cómo lo implementa Alice con skills y un gestor de memoria."
pubDate: "2026-12-14"
lang: "es"
tags: ["ai-agent", "memoria", "persistent-memory", "contexto", "local-first"]
---

Casi todos los asistentes de IA olvidan todo al cerrar una conversación. Explicas tu stack, tus preferencias y tu proyecto dos veces por semana, y el agente empieza de cero. La memoria persistente resuelve eso, pero solo si se diseña como un sistema de recuperación y no como un bloque enorme que se pega en cada prompt.

## Qué significa «memoria»

Conviene distinguir tres cosas:

1. **Historial de conversación**: los mensajes de la sesión actual. Útil, caro y limitado por la ventana de contexto.
2. **Recuperación (*recall*)**: unos pocos hechos relevantes para la consulta actual («mi clúster de staging está en `eu-west`»).
3. **Memoria procedural**: skills, instrucciones reutilizables que el agente aprendió o que tú escribiste («cómo correr los tests en este repo»).

Solo (2) y (3) sobreviven entre sesiones sin pagar toda la transcripción.

## La regla: estabiliza el prefijo cacheado

Las conversaciones largas dependen de la caché de prompt del proveedor. Si reconstruyes el system prompt o inyectas memoria en medio del historial, invalidas el prefijo y pagas el coste completo en cada turno. El patrón seguro:

- Construye el system prompt **una sola vez** por sesión y repítelo byte a byte.
- Inyecta los hechos recuperados **solo en el turno actual**, como contexto de la llamada a la API; nunca en el historial guardado.
- Guarda las skills como archivos y cárgalas bajo demanda, sin reescribir el system prompt a mitad de conversación.

Alice hace exactamente eso: `agent/system_prompt.py` cachea el prompt en la instancia; `agent/turn_context.py` recupera memoria una vez por turno y la inyecta en una copia del mensaje de usuario; el historial persistido queda limpio.

## Qué guardar (y qué no)

Guarda:
- preferencias estables («responde en español», «usa pnpm, no npm»);
- hechos del proyecto («producción es un binario Go detrás de Cloudflare»);
- procedimientos que repites («deploy es `make release` y luego `alice cron run`»).

No guardes:
- secretos (claves, tokens, contraseñas): van en `.env` o un gestor de secretos;
- transcripciones completas: resume el hecho duradero;
- estado volátil («hoy estuve depurando…»).

Prueba útil: si el hecho seguirá siendo cierto dentro de tres meses, pertenece a la memoria.

## Cómo debe funcionar la recuperación

1. **Prefetch una vez por turno**, con un plazo corto. Un proveedor lento no debe retrasar el primer token.
2. **Puntúa por relevancia**, no solo por recencia.
3. **Limita el texto inyectado**: memoria es contexto, no un segundo system prompt. Unos cientos de tokens suelen bastar.
4. **Degrada sin fallar**: si el backend de memoria cae, el agente continúa sin él.

En Alice, `MemoryManager.prefetch_all` consulta proveedores en paralelo con un deadline de 150 ms, y `queue_prefetch_all` escribe en segundo plano para que el bucle del turno nunca espere por red.

## Las skills son memoria procedural

Los hechos responden «qué es verdad». Las skills responden «cómo hacemos esto aquí». Alice las guarda como archivos `SKILL.md` con frontmatter, las carga con `skill_view` y el curator registra uso y archiva las obsoletas. Eso las hace revisables, versionables y compartibles, algo que un párrafo perdido en un vector store no ofrece.

## Cómo empezar

1. Un solo archivo JSON o SQLite de hechos clave/valor, cargado al iniciar el proceso.
2. Un paso `recall(query)` antes de la llamada a la API, limitado a ~300 tokens.
3. Una herramienta `remember(fact)` que escriba solo hechos duraderos.
4. Después, si hace falta, embeddings o un proveedor externo. La mayoría de agentes nunca los necesita.

## Fallos habituales

- **Deriva de memoria**: hechos viejos contradicen a los nuevos. Guarda fecha y prioriza entradas recientes para la misma clave.
- **Invalidar la caché**: inyectar memoria en el system prompt a mitad de sesión. Hazlo en el turno actual.
- **Fuga de secretos**: volcar variables de entorno en archivos de memoria. Redacta antes de guardar.
- **Tormenta de recuperación**: consultar memoria en cada iteración de herramientas. Hazlo una vez por turno de usuario.

## Pruébalo en Alice

```bash
alice memory status
alice skill_view <name>
```

Ver también [skills de Alice](/es/skills/), [el argumento local-first](/es/blog/local-first-ai-agent-why-run-locally/) y la [documentación de memoria](https://alice-agent.stuko.dev/docs/user-guide/features/memory).
