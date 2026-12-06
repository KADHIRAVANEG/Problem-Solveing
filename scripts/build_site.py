#!/usr/bin/env python3
"""
Builds docs/data/problems.json from the LeetCode problem directories and root README.md.
Run locally or in CI before deploying to GitHub Pages.
"""

from __future__ import annotations

import json
import os
import re
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DOCS_DATA_DIR = ROOT / "docs" / "data"
OUTPUT_FILE = DOCS_DATA_DIR / "problems.json"

REPO_OWNER = "KADHIRAVANEG"
REPO_NAME = "Problem-Solveing"
REPO_BRANCH = "main"
REPO_URL = f"https://github.com/{REPO_OWNER}/{REPO_NAME}"

EXT_LANG_MAP = {
    ".py": ("Python", "python"),
    ".c": ("C", "c"),
    ".cpp": ("C++", "cpp"),
    ".cc": ("C++", "cpp"),
    ".java": ("Java", "java"),
    ".js": ("JavaScript", "javascript"),
    ".ts": ("TypeScript", "typescript"),
    ".go": ("Go", "go"),
    ".rs": ("Rust", "rust"),
    ".sql": ("SQL", "sql"),
    ".sh": ("Bash", "bash"),
}

PROBLEM_DIR_RE = re.compile(r"^(\d+)-(.+)$")
H2_LINK_RE = re.compile(r'<h2[^>]*>\s*<a[^>]*href="([^"]+)"[^>]*>(.*?)</a>\s*</h2>', re.S | re.I)
H3_DIFF_RE = re.compile(r"<h3[^>]*>(.*?)</h3>", re.S | re.I)
TAG_STRIP_RE = re.compile(r"<[^>]+>")


def parse_root_topics(readme_path: Path) -> dict[str, list[str]]:
    """Parse topic -> problem slugs from root README.md."""
    topics_by_slug: dict[str, list[str]] = {}
    if not readme_path.exists():
        return topics_by_slug

    current_topic: str | None = None
    link_re = re.compile(r"\[([0-9]+-[a-z0-9-]+)\]\(", re.I)

    for raw_line in readme_path.read_text(encoding="utf-8", errors="ignore").splitlines():
        line = raw_line.strip()
        if line.startswith("## "):
            current_topic = line[3:].strip()
        elif current_topic and line.startswith("|"):
            for match in link_re.finditer(line):
                slug = match.group(1)
                topics_by_slug.setdefault(slug, [])
                if current_topic not in topics_by_slug[slug]:
                    topics_by_slug[slug].append(current_topic)

    return topics_by_slug


def slug_to_title(slug: str) -> str:
    parts = slug.split("-")[1:]
    return " ".join(w.capitalize() for w in parts)


def parse_problem_readme(readme_path: Path, slug: str, number: int) -> dict[str, str]:
    """Extract title, difficulty, leetcodeUrl, and statementHtml from problem README.md."""
    if not readme_path.exists():
        return {
            "title": slug_to_title(slug),
            "difficulty": "Unknown",
            "leetcodeUrl": f"https://leetcode.com/problems/{'-'.join(slug.split('-')[1:])}/",
            "statementHtml": "<p>No problem statement available.</p>",
        }

    raw = readme_path.read_text(encoding="utf-8", errors="ignore")

    leetcode_url = f"https://leetcode.com/problems/{'-'.join(slug.split('-')[1:])}/"
    title = slug_to_title(slug)
    h2_match = H2_LINK_RE.search(raw)
    if h2_match:
        leetcode_url = h2_match.group(1).strip()
        raw_title = TAG_STRIP_RE.sub("", h2_match.group(2)).strip()
        # Strip leading "<num>. " if present
        title = re.sub(r"^\d+\.\s*", "", raw_title).strip() or title

    difficulty = "Unknown"
    diff_match = H3_DIFF_RE.search(raw)
    if diff_match:
        diff_text = TAG_STRIP_RE.sub("", diff_match.group(1)).strip().capitalize()
        if diff_text in {"Easy", "Medium", "Hard"}:
            difficulty = diff_text

    # Statement body after first <hr>
    hr_parts = re.split(r"<hr\s*/?>", raw, maxsplit=1, flags=re.I)
    statement_html = hr_parts[1].strip() if len(hr_parts) > 1 else raw.strip()

    return {
        "title": title,
        "difficulty": difficulty,
        "leetcodeUrl": leetcode_url,
        "statementHtml": statement_html,
    }


def collect_solutions(problem_dir: Path) -> list[dict[str, object]]:
    """Collect all code solution files inside a problem directory."""
    solutions: list[dict[str, object]] = []
    for entry in sorted(problem_dir.iterdir()):
        if not entry.is_file() or entry.name.lower() == "readme.md":
            continue
        ext = entry.suffix.lower()
        lang_name, hl_lang = EXT_LANG_MAP.get(ext, (ext.lstrip(".").upper() or "Text", "plaintext"))
        code = entry.read_text(encoding="utf-8", errors="ignore").rstrip()
        lines = len(code.splitlines()) if code else 0
        solutions.append(
            {
                "filename": entry.name,
                "language": lang_name,
                "highlightLang": hl_lang,
                "code": code,
                "lines": lines,
                "githubUrl": f"{REPO_URL}/blob/{REPO_BRANCH}/{problem_dir.name}/{entry.name}",
            }
        )
    return solutions


def build() -> dict[str, object]:
    topics_by_slug = parse_root_topics(ROOT / "README.md")
    problems: list[dict[str, object]] = []

    difficulties_count = {"Easy": 0, "Medium": 0, "Hard": 0}
    languages_count: dict[str, int] = {}
    topics_count: dict[str, int] = {}

    for entry in sorted(ROOT.iterdir()):
        if not entry.is_dir() or entry.name.startswith("."):
            continue
        match = PROBLEM_DIR_RE.match(entry.name)
        if not match:
            continue

        number = int(match.group(1))
        slug = entry.name
        readme_info = parse_problem_readme(entry / "README.md", slug, number)
        solutions = collect_solutions(entry)
        topics = topics_by_slug.get(slug, [])

        diff = readme_info["difficulty"]
        if diff in difficulties_count:
            difficulties_count[diff] += 1

        seen_langs = set()
        for sol in solutions:
            lang = str(sol["language"])
            if lang not in seen_langs:
                languages_count[lang] = languages_count.get(lang, 0) + 1
                seen_langs.add(lang)

        for topic in topics:
            topics_count[topic] = topics_count.get(topic, 0) + 1

        problems.append(
            {
                "id": number,
                "paddedId": f"{number:04d}",
                "slug": slug,
                "title": readme_info["title"],
                "difficulty": diff,
                "topics": topics,
                "leetcodeUrl": readme_info["leetcodeUrl"],
                "githubUrl": f"{REPO_URL}/tree/{REPO_BRANCH}/{slug}",
                "statementHtml": readme_info["statementHtml"],
                "solutions": solutions,
                "languages": sorted(seen_langs),
            }
        )

    problems.sort(key=lambda p: int(p["id"]))

    sorted_topics = dict(sorted(topics_count.items(), key=lambda kv: (-kv[1], kv[0])))
    sorted_languages = dict(sorted(languages_count.items(), key=lambda kv: (-kv[1], kv[0])))

    payload = {
        "meta": {
            "repoOwner": REPO_OWNER,
            "repoName": REPO_NAME,
            "repoUrl": REPO_URL,
            "total": len(problems),
            "difficulties": difficulties_count,
            "languages": sorted_languages,
            "topics": sorted_topics,
            "generatedAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        },
        "problems": problems,
    }

    DOCS_DATA_DIR.mkdir(parents=True, exist_ok=True)
    OUTPUT_FILE.write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")
    (ROOT / "docs" / ".nojekyll").write_text("", encoding="utf-8")

    print(
        f"Generated {OUTPUT_FILE.relative_to(ROOT)}: "
        f"{len(problems)} problems "
        f"(Easy: {difficulties_count['Easy']}, Medium: {difficulties_count['Medium']}, Hard: {difficulties_count['Hard']})"
    )
    return payload


if __name__ == "__main__":
    build()
