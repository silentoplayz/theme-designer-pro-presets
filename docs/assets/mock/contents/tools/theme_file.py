"""
title: Theme File
version: 1.1.0
description: Writes a theme file that Theme Designer Pro can import, and says what is wrong with one
"""

import json
import re

RANGES = {"h": (0, 360), "c": (0, 150), "l": (0, 100)}


class Tools:
    async def make_theme(self, name: str, hue: float, chroma: float, lightness: float = 16, accent: str = "", description: str = "") -> str:
        """
        Write a complete theme file for Theme Designer Pro. Save it as .json and drop it on the designer.
        :param name: The name the gallery shows.
        :param hue: 0 to 360.
        :param chroma: 0 to 150. 8 to 30 suits most themes.
        :param lightness: How light Dark is, 0 to 100. 20 is where the designer starts.
        :param accent: A color such as #2dd4bf for custom CSS and animations, or empty to have it made from the hue.
        :param description: One sentence on how it looks.
        """
        mode = {"h": hue, "accent": accent.lower()}
        theme = {
            "name": name,
            "description": description,
            "version": "1.0.0",
            "dark": {**mode, "c": chroma, "l": lightness},
            # Light wants less color, and its page turns gray below 20. An accent
            # that glows on black is too pale here, so the designer makes one
            "light": {**mode, "c": round(chroma * 0.6), "l": 20, "accent": ""},
        }
        problems = self._problems(theme)
        return "Not written: " + "; ".join(problems) if problems else json.dumps(theme, indent=2, ensure_ascii=False)

    async def check_theme(self, theme: str) -> str:
        """
        Check a theme file for what would keep Theme Designer Pro from reading it as meant.
        :param theme: The text of the file.
        """
        try:
            data = json.loads(theme)
        except ValueError as error:
            return f"This isn't JSON: {error}"
        problems = self._problems(data)
        return "Problems: " + "; ".join(problems) if problems else "Nothing wrong with it."

    def _problems(self, theme) -> list:
        if not isinstance(theme, dict):
            return ["a theme is one object in { }"]
        found = [] if isinstance(theme.get("name"), str) and theme["name"].strip() else ["it has no name"]
        for mode in ("dark", "light"):
            data = theme.get(mode)
            if not isinstance(data, dict):
                found.append(f"{mode} is missing")
                continue
            for key, (low, high) in RANGES.items():
                value = data.get(key)
                if isinstance(value, bool) or not isinstance(value, (int, float)) or not low <= value <= high:
                    found.append(f"{mode}.{key} has to be a number from {low} to {high}")
            for key in ("accent", "accent2", "accent3"):
                if data.get(key) and not re.fullmatch(r"#[0-9a-fA-F]{6}", str(data[key])):
                    found.append(f"{mode}.{key} has to look like #2dd4bf")
        return found
