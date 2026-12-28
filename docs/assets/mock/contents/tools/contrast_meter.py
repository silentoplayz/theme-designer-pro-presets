"""
title: Contrast Meter
version: 1.3.0
description: Measures the contrast of two colors, and finds the nearest color that passes
"""


def _channels(color: str) -> list:
    """'#2dd4bf' or '#fff' as three numbers from 0 to 1."""
    digits = color.strip().lstrip("#")
    if len(digits) == 3:
        digits = "".join(digit * 2 for digit in digits)
    if len(digits) != 6:
        raise ValueError(f"{color} is no hex color such as #2dd4bf")
    return [int(digits[i : i + 2], 16) / 255 for i in (0, 2, 4)]


def _light(channels: list) -> float:
    """The relative luminance of WCAG 2."""
    r, g, b = (v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in channels)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def _ratio(a: list, b: list) -> float:
    low, high = sorted((_light(a), _light(b)))
    return (high + 0.05) / (low + 0.05)


class Tools:
    async def contrast(self, text: str, background: str) -> str:
        """
        Measure the contrast of a text color on a background.
        :param text: The color of the text, as hex.
        :param background: The color behind it, as hex.
        """
        ratio = _ratio(_channels(text), _channels(background))
        # Rounded down: 4.499 doesn't pass
        shown = int(ratio * 100) / 100
        levels = [("normal text", 4.5), ("large text", 3), ("strict, AAA", 7)]
        return f"{shown:.2f} to 1. " + ", ".join(f"{name}: {'passes' if ratio >= least else 'fails'}" for name, least in levels)

    async def nearest_passing(self, text: str, background: str, least: float = 4.5) -> str:
        """
        Find the color nearest to the text color that can be read on the background.
        :param text: The color of the text, as hex.
        :param background: The color behind it, as hex.
        :param least: The contrast it has to reach. 4.5 is for normal text, 3 for large text.
        """
        start, behind = _channels(text), _channels(background)
        for step in range(101):
            for end in (1, 0):  # toward white, then toward black
                # Rounded as the answer is, or it could end up just under
                color = [round((v + (end - v) * step / 100) * 255) for v in start]
                if _ratio([v / 255 for v in color], behind) >= least:
                    return "#" + "".join(f"{v:02x}" for v in color)
        return "No color reaches that on this background."
