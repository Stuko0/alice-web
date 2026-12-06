#!/usr/bin/env python3
"""Sync JSON catalogs from the Alice Agent website into alice-web.

Source of truth: the Docusaurus site that serves https://alice-agent.stuko.dev/docs/
This script only touches the generated JSON manifests. Images and other binary
assets are maintained separately.

Usage:
    python3 scripts/sync-from-website.py
"""
from __future__ import annotations

import json
from pathlib import Path

WEBSITE = Path.home() / "Projects/alice-agent/website"
SOURCE_API = WEBSITE / "static/api"
ROOT = Path(__file__).resolve().parent.parent
PUBLIC_API = ROOT / "public/api"

SKILLS_OUT = PUBLIC_API / "skills.json"
MODELS_OUT = PUBLIC_API / "model-catalog.json"
BLUEPRINTS_OUT = PUBLIC_API / "automation-blueprints.json"

# The marketing catalog ships the skills users can actually get from Alice:
# built-in (bundled) and optional (installable from the official hub).
CATALOG_SOURCES = {"built-in", "optional"}

SKILL_FIELDS = [
    "name",
    "slug",
    "description",
    "category",
    "categoryLabel",
    "source",
    "tags",
    "platforms",
    "docsPath",
]


def read_json(path: Path):
    if not path.exists():
        raise SystemExit(f"error: missing source file: {path}")
    return json.loads(path.read_text())


def write_json(path: Path, data) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n")


def sync_skills() -> dict:
    total = read_json(SOURCE_API / "skills.json")
    if not isinstance(total, list):
        raise SystemExit("error: skills.json must be a list")

    catalog = [s for s in total if s.get("source") in CATALOG_SOURCES]
    reduced = []
    for skill in catalog:
        item = {field: skill.get(field) for field in SKILL_FIELDS if skill.get(field) not in (None, "", [])}
        item["slug"] = skill.get("slug") or skill.get("name")
        reduced.append(item)
    reduced.sort(key=lambda s: (s.get("categoryLabel", "zzz"), s.get("name", "")))

    bundled = sum(1 for s in reduced if s.get("source") == "built-in")
    optional = sum(1 for s in reduced if s.get("source") == "optional")
    meta_source = read_json(SOURCE_API / "skills-meta.json")
    meta = {
        "version": 1,
        "extractedAt": meta_source.get("extractedAt"),
        "bundledSkills": bundled,
        "optionalSkills": optional,
        "catalogSkills": len(reduced),
        "totalSkills": len(total),
        "docsBase": "https://alice-agent.stuko.dev/docs/user-guide/skills/",
    }
    write_json(SKILLS_OUT, {"meta": meta, "skills": reduced})
    return meta


def sync_models() -> None:
    catalog = read_json(SOURCE_API / "model-catalog.json")
    write_json(MODELS_OUT, catalog)


def sync_blueprints() -> None:
    blueprints = read_json(SOURCE_API / "automation-blueprints-index.json")
    write_json(BLUEPRINTS_OUT, blueprints)


def main() -> None:
    meta = sync_skills()
    sync_models()
    sync_blueprints()

    print(f"skills: {meta['bundledSkills']} bundled + {meta['optionalSkills']} optional "
          f"= {meta['catalogSkills']} catalog ({meta['totalSkills']} total) -> {SKILLS_OUT.relative_to(ROOT)}")
    print(f"models: {MODELS_OUT.relative_to(ROOT)}")
    print(f"blueprints: {BLUEPRINTS_OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
