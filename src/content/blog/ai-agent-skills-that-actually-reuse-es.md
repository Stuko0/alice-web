---
title: "Skills de agentes de IA que sí se reutilizan"
description: "Por qué las skills de agentes se vuelven obsoletas y cómo escribir SKILL.md que el agente encuentra, confía y reutiliza: descripciones cortas, scripts en vez de lógica inline y ciclo de vida basado en uso."
pubDate: "2026-12-15"
lang: "es"
tags: ["ai-agent", "skills", "agentes", "automatizacion", "local-first"]
---

Una skill es un procedimiento reutilizable que el modelo carga bajo demanda. Bien hecha, convierte una tarea repetida de varios pasos en un solo comando. Mal hecha, es otro markdown obsoleto que el agente ignora. Esto es lo que marca la diferencia en la práctica.

## El problema del descubrimiento

El modelo no puede usar una skill que no descubre. Mantén el frontmatter corto, específico y por debajo de 60 caracteres:

```yaml
name: deploy-staging
description: "Despliega la rama actual a staging y verifica health."
```

Las descripciones largas diluyen la atención cuando se cargan muchas skills. Evita palabras de marketing. Di la capacidad, no la implementación.

## Sacar la lógica del prompt

No pidas al modelo que rederive un parser o un pipeline de shell complejo en cada ejecución. Envía un script en `scripts/` y referéncialo desde la skill:

```text
scripts/deploy.sh
scripts/verify.py
references/api-notes.md
```

El modelo decide **cuándo** usar la herramienta, no la reimplementa token a token. Además, la skill pasa a ser testeable.

## Escribe para la siguiente sesión

Una skill sobrevive a la compactación de contexto y al cambio de modelo. Incluye:
- prerrequisitos (credenciales, binarios, claves de config);
- la secuencia exacta de comandos;
- cómo verificar el éxito;
- los tres fallos más habituales y qué hacer.

Un checklist que el agente pueda seguir funciona mejor que un ensayo.

## Ciclo de vida: uso, no solo antigüedad

Las skills se pudren cuando nadie comprueba si funcionan. Alice registra `use_count`, `view_count`, `patch_count` y `last_activity_at` en un sidecar, y luego:
- archiva skills obsoletas creadas por el agente;
- nunca borra: los archivos son restaurables;
- exime del archivado automático a las skills fijadas (*pinned*).

La clave: **la edad por sí sola no es señal**. Una skill de seis meses usada a diario está sana; una de una semana que siempre falla, no.

## Bundled vs opcional

No toda skill debe cargarse siempre. Las pesadas o de nicho (MLOps, blockchain, creativas) van en `optional-skills/` y se instalan explícitamente. Las activas se descubren desde `~/.alice/skills/` y directorios externos; los filtros de plataforma y entorno evitan cargar las irrelevantes.

## Ofrecer sin romper la caché

Hay un coste sutil: escanear cada `SKILL.md` en cada pulsación de tecla o turno. Cachea el manifiesto por mtime y tamaño, e inyecta los comandos de skills como mensaje de usuario en vez de reescribir el system prompt a mitad de conversación. Así la caché de prompt del proveedor sigue válida.

## Plantilla mínima

```markdown
---
name: mi-procedimiento
description: "Capacidad en una frase, menos de 60 caracteres."
---

# Mi Procedure Skill

## Cuándo usar
...

## Prerrequisitos
...

## Cómo ejecutar
...

## Verificación
...

## Fallos habituales
...
```

## Lecturas relacionadas

[Página de skills de Alice](/es/skills/), [memoria persistente](/es/blog/ai-agent-memory-across-sessions-es/) y la [documentación de skills](https://alice-agent.stuko.dev/docs/user-guide/skills).
