#!/usr/bin/env python3
"""Check repository-local Markdown, HTML, and Obsidian links.

Requires markdown-it-py 2.2.0 (see requirements-markdown-audit.txt).
Frozen E-01 artifacts and vendored node_modules documentation are excluded.
Historical `evals/bak-*` snapshots are excluded because they are retained as
immutable prior-run evidence, not active documentation or skill entry points.
"""

from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
import unicodedata
from collections import Counter, defaultdict
from html.parser import HTMLParser
from pathlib import PurePosixPath
from urllib.parse import unquote, urlsplit

try:
    from markdown_it import MarkdownIt
except ImportError as exc:
    raise SystemExit("Install the audit parser with: python -m pip install -r scripts/requirements-markdown-audit.txt") from exc


ROOT = __import__("pathlib").Path(__file__).resolve().parent.parent
EXCLUDED_PREFIXES = (
    "docs/development/skill-library-reduction/evaluations/E-01/artifacts/",
)
EXCLUDED_SEGMENTS = {"node_modules"}
MARKDOWN = MarkdownIt("commonmark", {"html": True, "linkify": False})


class HtmlCollector(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.targets: list[tuple[str, str]] = []
        self.anchors: set[str] = set()

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        values = dict(attrs)
        for name in ("href", "src", "poster"):
            if values.get(name) is not None:
                self.targets.append((values[name] or "", f"html:{name}"))
        for name in ("id", "name"):
            value = values.get(name)
            if value:
                self.anchors.add(value)

    def handle_startendtag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        self.handle_starttag(tag, attrs)


def repo_paths() -> list[str]:
    output = subprocess.check_output(
        ["git", "ls-files", "-z", "--cached", "--others", "--exclude-standard"],
        cwd=ROOT,
    )
    return [item.decode("utf-8", "surrogateescape").replace("\\", "/") for item in output.split(b"\0") if item]


def should_scan(path: str) -> bool:
    if not path.lower().endswith((".md", ".markdown", ".mdx")):
        return False
    parts = path.split("/")
    if any(part.casefold() in EXCLUDED_SEGMENTS for part in parts):
        return False
    if any(path.startswith(prefix) for prefix in EXCLUDED_PREFIXES):
        return False
    return not is_archived_evaluation(path)


def is_archived_evaluation(path: str) -> bool:
    parts = path.split("/")
    return any(
        part.casefold() == "evals"
        and index + 1 < len(parts)
        and parts[index + 1].casefold().startswith("bak-")
        for index, part in enumerate(parts)
    )


def slug(value: str) -> str:
    value = unicodedata.normalize("NFC", unquote(value)).lower()
    value = re.sub(r"<[^>]*>", "", value)
    value = re.sub(r"[`*_~]", "", value)
    chars: list[str] = []
    for char in value:
        category = unicodedata.category(char)
        if char.isspace():
            chars.append("-")
        elif category.startswith("P") and char not in "-_":
            continue
        elif category.startswith("S"):
            continue
        else:
            chars.append(char)
    return re.sub(r"-+", "-", "".join(chars)).strip("-")


def inline_text(children: list | None) -> str:
    result: list[str] = []
    for child in children or []:
        if child.type in ("text", "code_inline", "html_inline"):
            result.append(child.content)
        elif child.type == "image":
            result.append(inline_text(child.children))
        elif child.type in ("softbreak", "hardbreak"):
            result.append(" ")
    return "".join(result)


def frontmatter_aliases(source: str) -> set[str]:
    match = re.match(r"\A---\s*\r?\n([\s\S]*?)\r?\n---(?:\r?\n|\Z)", source)
    if not match:
        return set()
    lines = match.group(1).splitlines()
    aliases: set[str] = set()
    collecting = False
    for line in lines:
        if re.match(r"^aliases\s*:", line):
            collecting = True
            value = line.split(":", 1)[1].strip()
            if value.startswith("[") and value.endswith("]"):
                aliases.update(item.strip().strip("'\" ") for item in value[1:-1].split(",") if item.strip())
            elif value:
                aliases.add(value.strip("'\" "))
            continue
        if collecting and re.match(r"^\s+-\s+", line):
            aliases.add(re.sub(r"^\s+-\s+", "", line).strip("'\" "))
        elif collecting and line and not line[0].isspace():
            collecting = False
    return aliases


def parse_markdown(path: str) -> tuple[list[tuple[str, str]], set[str], set[str]]:
    source = (ROOT / path).read_text(encoding="utf-8", errors="replace")
    aliases = frontmatter_aliases(source)
    frontmatter = re.match(r"\A---\s*\r?\n[\s\S]*?\r?\n---(?:\r?\n|\Z)", source)
    markdown_source = source[frontmatter.end():] if frontmatter else source
    tokens = MARKDOWN.parse(markdown_source)
    targets: list[tuple[str, str]] = []
    anchors: set[str] = set()
    slug_counts: Counter[str] = Counter()
    expecting_heading = False

    for token in tokens:
        if token.type == "heading_open":
            expecting_heading = True
            continue
        if token.type == "inline":
            if expecting_heading:
                base = slug(inline_text(token.children))
                count = slug_counts[base]
                slug_counts[base] += 1
                anchors.add(base if count == 0 else f"{base}-{count}")
                expecting_heading = False
            for child in token.children or []:
                if child.type == "link_open":
                    href = child.attrGet("href")
                    if href is not None:
                        targets.append((href, "markdown-link"))
                elif child.type == "image":
                    source_url = child.attrGet("src")
                    if source_url is not None:
                        targets.append((source_url, "markdown-image"))
                if child.type == "text":
                    for match in re.finditer(r"!?\[\[([^\]\n]+)\]\]", child.content):
                        value = match.group(1).split("|", 1)[0].strip()
                        if value:
                            targets.append((value, "obsidian-wikilink"))
        else:
            expecting_heading = False
        if token.type in ("html_inline", "html_block"):
            collector = HtmlCollector()
            collector.feed(token.content)
            targets.extend(collector.targets)
            anchors.update(collector.anchors)
        if token.type == "inline":
            for child in token.children or []:
                if child.type in ("html_inline", "html_block"):
                    collector = HtmlCollector()
                    collector.feed(child.content)
                    targets.extend(collector.targets)
                    anchors.update(collector.anchors)

    return targets, anchors, aliases


def normalize_repo_path(value: str) -> str | None:
    parts: list[str] = []
    for part in value.replace("\\", "/").split("/"):
        if part in ("", "."):
            continue
        if part == "..":
            if not parts:
                return None
            parts.pop()
        else:
            parts.append(part)
    return "/".join(parts)


def main() -> int:
    parser = argparse.ArgumentParser(description="Check local Markdown, HTML, and Obsidian references")
    parser.add_argument("--report", help="write the full JSON report to this path")
    args = parser.parse_args()

    paths = repo_paths()
    path_set = set(paths)
    markdown_paths = sorted(path for path in paths if should_scan(path))
    archived_markdown_count = sum(
        path.lower().endswith((".md", ".markdown", ".mdx")) and is_archived_evaluation(path)
        for path in paths
    )
    casefold_map: dict[str, list[str]] = defaultdict(list)
    basename_map: dict[str, list[str]] = defaultdict(list)
    skill_directory_map: dict[str, list[str]] = defaultdict(list)
    aliases_map: dict[str, list[str]] = defaultdict(list)
    for path in paths:
        normalized = unicodedata.normalize("NFC", path)
        casefold_map[normalized.casefold()].append(path)
        basename_map[unicodedata.normalize("NFC", PurePosixPath(path).stem).casefold()].append(path)
        if path.lower().endswith("/skill.md"):
            skill_directory_map[unicodedata.normalize("NFC", PurePosixPath(path).parent.name).casefold()].append(path)

    parsed: dict[str, list[tuple[str, str]]] = {}
    headings: dict[str, set[str]] = {}
    parse_errors: list[dict[str, str]] = []
    for path in markdown_paths:
        try:
            parsed[path], headings[path], aliases = parse_markdown(path)
            for alias in aliases:
                aliases_map[unicodedata.normalize("NFC", alias).casefold()].append(path)
        except Exception as exc:  # Keep scanning; the report will fail closed.
            parse_errors.append({"source": path, "error": f"{type(exc).__name__}: {exc}"})

    external: Counter[str] = Counter()
    syntax_counts: Counter[str] = Counter()
    missing: list[dict[str, str]] = []
    ambiguous: list[dict[str, object]] = []
    case_mismatches: list[dict[str, str]] = []
    missing_anchors: list[dict[str, str]] = []
    unresolved_fragments: list[dict[str, str]] = []
    placeholders: Counter[str] = Counter()
    unresolved_examples = {
        "wikilink", "note title", "note 1", "note 2", "a file name", "b file name",
        "a 文件名", "b 文件名", "related note 1", "related note 2",
    }

    def resolve_target(source: str, raw: str, kind: str) -> tuple[str | None, str | None, str | None, list[str]]:
        value = raw.strip().strip("<>")
        if kind == "obsidian-wikilink":
            value = value.split("|", 1)[0].strip()
        if re.match(r"^[a-zA-Z]:[\\/]", value):
            external["drive-absolute-path-skipped"] += 1
            return "external", None, None, []
        url = urlsplit(value)
        if url.scheme or value.startswith("//"):
            external[url.scheme.lower() or "protocol-relative"] += 1
            return "external", None, None, []

        fragment = unquote(url.fragment)
        relative = unquote(url.path).replace("\\", "/")
        if kind == "obsidian-wikilink" and relative and relative.casefold() in unresolved_examples:
            placeholders["wikilink-placeholder"] += 1
            return "placeholder", None, None, []

        if not relative:
            candidates = [source]
        elif relative.startswith("/"):
            normalized = normalize_repo_path(relative.lstrip("/"))
            candidates = [normalized] if normalized is not None else []
        elif kind == "obsidian-wikilink" and relative.startswith(("./", "../")):
            candidates = [normalize_repo_path(f"{PurePosixPath(source).parent}/{relative}")]
        elif kind == "obsidian-wikilink" and "/" in relative:
            # Obsidian paths that name a folder are rooted at the vault root.
            candidates = [normalize_repo_path(relative)]
        elif kind == "obsidian-wikilink":
            # An unqualified wikilink resolves only when its basename/alias is
            # unique in this repository; duplicate names must be path-qualified.
            candidates = []
        else:
            candidates = [normalize_repo_path(f"{PurePosixPath(source).parent}/{relative}")]
        candidates = [candidate for candidate in candidates if candidate is not None]

        expanded: list[str] = []
        for candidate in candidates:
            expanded.append(candidate)
            if not PurePosixPath(candidate).suffix:
                expanded.extend((candidate + ".md", candidate + ".markdown", candidate + ".mdx", candidate + "/README.md", candidate + "/SKILL.md"))

        for candidate in expanded:
            if candidate in path_set or candidate in markdown_paths:
                return candidate, "exact", fragment, []
            matches = casefold_map.get(unicodedata.normalize("NFC", candidate).casefold(), [])
            if matches:
                return matches[0], "case", fragment, []
            if any(path.startswith(candidate.rstrip("/") + "/") for path in path_set):
                return candidate, "directory", fragment, []

        if kind == "obsidian-wikilink" and relative and "/" not in relative and "\\" not in relative:
            basename = unicodedata.normalize("NFC", PurePosixPath(relative).stem).casefold()
            alias_matches = aliases_map.get(basename, [])
            file_matches = basename_map.get(basename, [])
            skill_matches = skill_directory_map.get(basename, [])
            choices = list(dict.fromkeys(alias_matches + skill_matches + file_matches))
            if len(choices) == 1:
                return choices[0], "basename", fragment, []
            if choices:
                return None, "ambiguous", fragment, choices
        return None, None, fragment, []

    for source, items in parsed.items():
        for raw, kind in items:
            syntax_counts[kind] += 1
            target, state, fragment, alternatives = resolve_target(source, raw, kind)
            if state in ("external", "placeholder"):
                continue
            if state == "ambiguous":
                ambiguous.append({"source": source, "kind": kind, "target": raw, "candidates": alternatives})
                continue
            if target is None:
                missing.append({"source": source, "kind": kind, "target": raw})
                continue
            if state == "case":
                case_mismatches.append({"source": source, "kind": kind, "target": raw, "actual": target})
                continue
            if fragment:
                if target not in headings:
                    unresolved_fragments.append({"source": source, "kind": kind, "target": raw, "resolved": target, "fragment": fragment})
                elif fragment not in headings[target] and slug(fragment) not in headings[target]:
                    missing_anchors.append({"source": source, "kind": kind, "target": raw, "resolved": target, "fragment": fragment})

    report = {
        "repository_paths_enumerated": len(paths),
        "markdown_scanned": len(markdown_paths),
        "exclusions": {
            "path_prefixes": list(EXCLUDED_PREFIXES),
            "directory_segments": sorted(EXCLUDED_SEGMENTS),
            "archived_evaluation_pattern": "*/evals/bak-*/*",
            "archived_markdown_files": archived_markdown_count,
        },
        "links_by_syntax": dict(syntax_counts),
        "skipped_non_local_targets": dict(external),
        "template_placeholders": dict(placeholders),
        "missing_local_targets": missing,
        "ambiguous_wikilinks": ambiguous,
        "case_mismatches": case_mismatches,
        "missing_anchors": missing_anchors,
        "unresolved_fragment_targets": unresolved_fragments,
        "parse_errors": parse_errors,
    }
    if args.report:
        destination = (ROOT / args.report).resolve()
        destination.parent.mkdir(parents=True, exist_ok=True)
        destination.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    summary = {
        "repository_paths_enumerated": report["repository_paths_enumerated"],
        "markdown_scanned": report["markdown_scanned"],
        "links_by_syntax": report["links_by_syntax"],
        "skipped_non_local_targets": report["skipped_non_local_targets"],
        "template_placeholders": report["template_placeholders"],
        "missing_local_targets": len(missing),
        "ambiguous_wikilinks": len(ambiguous),
        "case_mismatches": len(case_mismatches),
        "missing_anchors": len(missing_anchors),
        "unresolved_fragment_targets": len(unresolved_fragments),
        "parse_errors": len(parse_errors),
    }
    print(json.dumps(summary, ensure_ascii=False, indent=2))
    failed = any((missing, ambiguous, case_mismatches, missing_anchors, unresolved_fragments, parse_errors))
    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main())
