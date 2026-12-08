#!/usr/bin/env python3
"""Import the six EF note files into the Level practice data."""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NOTES_DIR = ROOT / "ef_note"
OUTPUT = ROOT / "src" / "data" / "efNotes.json"

def strip_markdown(text: str) -> str:
    text = re.sub(r"<[^>]+>", " ", text)
    text = re.sub(r"!\[([^\]]*)\]\([^)]*\)", r"\1", text)
    text = re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", text)
    text = re.sub(r"[*_~`]", "", text)
    return re.sub(r"\s+", " ", text).strip()


def clean_unit_title(text: str) -> str:
    text = re.sub(r"[\u3400-\u9fff\uf900-\ufaff].*$", "", text)
    text = re.sub(r"\(\s*\)|\[\s*\]", "", text)
    return strip_markdown(text).strip(" ([{ -:：")


def clean_english_line(text: str) -> str:
    text = re.sub(r"^\s*(?:[-+*]\s+|\d+[.)]\s+)", "", text)
    text = re.sub(r"^\s*>\s?", "", text)
    text = re.sub(r"!\[([^\]]*)\]\([^)]*\)", r"\1", text)
    text = re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", text)
    text = re.sub(
        r"[\u3400-\u9fff\uf900-\ufaff]+(?:\s*[,;:]+)?",
        " ",
        text,
    )
    text = re.sub(r"[，。！？；：、（）【】《》“”‘’]", " ", text)
    text = re.sub(r"\(\s*\)|\[\s*\]|\{\s*\}", " ", text)
    text = re.sub(r"[*_~`#|]", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    text = re.sub(r"[,;:]{2,}", lambda match: match.group(0)[-1], text)
    text = re.sub(r"\s+([,.!?;:])", r"\1", text)
    return text.strip(" -,;:")


def extract_segments(raw_line: str) -> list[tuple[str, bool]]:
    """Separate italic narration from speakable text on the same Markdown line."""
    tokens = list(re.finditer(r"\*{1,3}", raw_line))
    stack: list[tuple[str, int]] = []
    pairs: dict[int, int] = {}

    for token_index, token in enumerate(tokens):
        marker = token.group()
        if stack and stack[-1][0] == marker:
            _, opening_index = stack.pop()
            pairs[opening_index] = token_index
            pairs[token_index] = opening_index
        else:
            stack.append((marker, token_index))

    result: list[tuple[str, bool]] = []
    style_stack: list[str] = []
    buffer: list[str] = []
    cursor = 0

    def speakable() -> bool:
        return not any(marker in ("*", "***") for marker in style_stack)

    def flush(is_speakable: bool) -> None:
        text = clean_english_line("".join(buffer))
        buffer.clear()
        if re.search(r"[A-Za-z]", text):
            result.append((text, is_speakable))

    for token_index, token in enumerate(tokens):
        buffer.append(raw_line[cursor : token.start()])
        cursor = token.end()
        if token_index not in pairs:
            buffer.append(token.group())
            continue

        was_speakable = speakable()
        paired_index = pairs[token_index]
        if paired_index > token_index:
            style_stack.append(token.group())
        else:
            if style_stack:
                style_stack.pop()
        is_speakable = speakable()
        if was_speakable != is_speakable:
            flush(was_speakable)

    buffer.append(raw_line[cursor:])
    flush(speakable())
    return result


def parse_note_file(level_number: int) -> dict:
    path = NOTES_DIR / f"level{level_number}.md"
    lines = path.read_text(encoding="utf-8-sig").splitlines()
    band = "A1" if level_number <= 3 else "A2"
    prefix = f"a1-l{level_number}" if band == "A1" else f"a2-l{level_number}"

    unit_titles = [""] * 6
    units = [
        {
            "id": f"{prefix}-u{index}",
            "unitNumber": index,
            "titleEn": title,
            "titleZh": "",
            "available": True,
            "levelId": f"level-{level_number}",
            "levelTitle": f"Level {level_number}",
            "bandCode": band,
            "summaryEn": "",
            "summaryZh": "",
            "chunks": [],
            "dialogues": [],
            "articles": [],
            "notes": [],
            "sentences": {
                "id": f"{prefix}-u{index}-sentences",
                "titleEn": title,
                "titleZh": "",
                "items": [],
            },
        }
        for index, title in enumerate(unit_titles, start=1)
    ]

    current_unit = 0
    unit_heading_count = 0
    current_section = None
    section_count = [0] * 6
    in_code_block = False

    for line_number, raw_line in enumerate(lines, start=1):
        if raw_line.strip().startswith("```"):
            in_code_block = not in_code_block
            continue

        heading = re.match(r"^(#{1,6})\s+(.+?)\s*$", raw_line)
        if heading:
            depth = len(heading.group(1))
            title = heading.group(2).strip()

            if depth == 2:
                unit_heading_count += 1
                if unit_heading_count > 6:
                    raise ValueError(f"{path.name} has more than six unit headings")
                current_unit = unit_heading_count - 1
                unit_title = title.split("·", 1)[-1].strip()
                units[current_unit]["titleEn"] = clean_unit_title(unit_title)
                current_section = None
                continue

            if depth == 3:
                category = strip_markdown(title)
                if category not in ("单词", "短语", "句子", "对话"):
                    current_section = None
                    continue
                section_count[current_unit] += 1
                section_id = f"{units[current_unit]['id']}-b{section_count[current_unit]}"
                current_section = {
                    "id": section_id,
                    "type": "notes",
                    "titleEn": category,
                    "titleZh": "",
                    "lines": [],
                }
                units[current_unit]["notes"].append(current_section)
            continue

        if not raw_line.strip() or re.match(r"^\s*(?:[-*_]\s*){3,}$", raw_line):
            continue

        if current_section is None:
            section_count[current_unit] += 1
            current_section = {
                "id": f"{units[current_unit]['id']}-b{section_count[current_unit]}",
                "type": "notes",
                "titleEn": "Notes",
                "titleZh": "",
                "lines": [],
            }
            units[current_unit]["notes"].append(current_section)

        for segment_index, (text, speakable) in enumerate(extract_segments(raw_line), 1):
            speaker = ""
            speaker_match = re.match(r"^([A-F])\s*:\s*(.+)$", text)
            if speaker_match:
                speaker, text = speaker_match.groups()

            current_section["lines"].append(
                {
                    "id": (
                        f"{units[current_unit]['id']}-n{line_number:04d}-{segment_index}"
                    ),
                    "speaker": speaker or None,
                    "textEn": text,
                    "textZh": "",
                    "speakable": speakable,
                }
            )

    if unit_heading_count != 6:
        raise ValueError(
            f"{path.name} has {unit_heading_count} unit headings; expected 6"
        )

    return {
        "id": f"level-{level_number}",
        "levelNumber": level_number,
        "bandCode": band,
        "units": units,
    }


def main() -> int:
    levels = [parse_note_file(level_number) for level_number in range(1, 7)]
    OUTPUT.write_text(
        json.dumps(levels, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    unit_count = sum(len(level["units"]) for level in levels)
    row_count = sum(
        len(section["lines"])
        for level in levels
        for unit in level["units"]
        for section in unit["notes"]
    )
    speech_count = sum(
        line["speakable"]
        for level in levels
        for unit in level["units"]
        for section in unit["notes"]
        for line in section["lines"]
    )
    print(
        f"Imported {unit_count} units and {row_count} note blocks "
        f"({speech_count} playable, {row_count - speech_count} narration) "
        f"to {OUTPUT.relative_to(ROOT)}."
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
