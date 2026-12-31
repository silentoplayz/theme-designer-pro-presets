---
title: Is teal on black readable?
by: Omar Haddad
days: 37.5
grade: 4
reason: too_verbose
tag: color
---
## Omar Haddad
Is teal on black readable?

## Reasoning Model
To answer that we need to look at how contrast is defined.

WCAG compares the relative luminance of two colors. For that, each channel is made linear, weighted by how sensitive the eye is to it, and added up. Then 0.05 is added to both sides, for the light that falls on a screen, and the larger number is divided by the smaller one.

For our teal `#2dd4bf` on black that gives 11.28. The minimum for small text is 4.5, so the answer is yes.

## Color Coach
Yes: **11.28** for `#2dd4bf`, and it needs 4.5.
