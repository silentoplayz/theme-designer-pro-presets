"""
title: Palette Export
version: 1.0.0
description: Turns a hue, chroma and lightness into the twelve grays of Theme Designer Pro, as CSS variables
"""

import math

STEPS = {50: 0.98, 100: 0.94, 200: 0.92, 300: 0.85, 400: 0.77, 500: 0.69, 600: 0.51, 700: 0.42, 800: 0.32, 850: 0.27, 900: 0.18, 950: 0.14}


def _lightness(base: float, lightness: float) -> float:
    """Up to 20% the whole ramp slides. Above it step 50 stays, and the rest closes in on it."""
    if lightness <= 0.2:
        return base + lightness - 0.2
    part = min(1, (lightness - 0.2) / 0.8)
    rise = 0.25 * (1 - (1 - part) ** 2)
    return 0.98 - (0.98 - base) / 0.78 * (0.78 - rise)


def _hex(l: float, c: float, h: float) -> str:
    a, b = c * math.cos(math.radians(h)), c * math.sin(math.radians(h))
    x, y, z = ((l + 0.3963377774 * a + 0.2158037573 * b) ** 3, (l - 0.1055613458 * a - 0.0638541728 * b) ** 3, (l - 0.0894841775 * a - 1.291485548 * b) ** 3)
    rgb = (
        4.0767416621 * x - 3.3077115913 * y + 0.2309699292 * z,
        -1.2684380046 * x + 2.6097574011 * y - 0.3413193965 * z,
        -0.0041960863 * x - 0.7034186147 * y + 1.707614701 * z,
    )
    rgb = [min(1, max(0, v)) for v in rgb]
    return "#" + "".join(f"{round(255 * (12.92 * v if v <= 0.0031308 else 1.055 * v ** (1 / 2.4) - 0.055)):02x}" for v in rgb)


class Tools:
    async def export(self, hue: float, chroma: float, lightness: float = 20) -> str:
        """
        Write a palette as CSS variables, the way Theme Designer Pro builds it.
        :param hue: 0 to 360. 25 is red, 145 green, 250 blue, 310 purple.
        :param chroma: 0 to 150, in thousandths. 0 is gray, 20 a clear tint, 40 strong.
        :param lightness: 0 to 100. 20 is where the designer starts.
        """
        lines = []
        for step, base in STEPS.items():
            l = min(0.98, max(0, _lightness(base, lightness / 100)))
            lines.append(f"  --app-base-{step}: {_hex(l, chroma / 1000, hue)};")
        return ":root {\n" + "\n".join(lines) + "\n}"
