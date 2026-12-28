"""
title: Team Calendar
version: 2.1.0
description: Says who is away in a week, from a list in its settings
"""

import json

from pydantic import BaseModel, Field


class Tools:
    class Valves(BaseModel):
        away: str = Field(default='{"32": ["Mia Chen"], "33": ["Mia Chen", "Jonas Weber"], "52": ["everyone"]}', description="Weeks of the year with who is away, as JSON")

    def __init__(self):
        self.valves = self.Valves()

    async def who_is_away(self, week: int) -> str:
        """
        Say who is away in a week, to pick a good one for a new theme.
        :param week: The week of the year, 1 to 53.
        """
        names = json.loads(self.valves.away).get(str(week), [])
        return f"Away in week {week}: {', '.join(names)}." if names else f"Everybody is here in week {week}."
