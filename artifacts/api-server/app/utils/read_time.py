from __future__ import annotations

import re

_WORD_RE = re.compile(r"\w+")
WORDS_PER_MINUTE = 220


def estimate_read_time_minutes(content: str) -> int:
    if not content:
        return 1
    words = len(_WORD_RE.findall(content))
    return max(1, round(words / WORDS_PER_MINUTE))
