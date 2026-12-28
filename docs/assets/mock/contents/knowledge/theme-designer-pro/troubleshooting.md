# Troubleshooting

**The designer answers 404.** The function was off when Open WebUI started. Turn it on. If it's on, send a chat message, which loads it.

**It answers 503.** The function is off, or a file in the theme folder can't be read right now. The page says which.

**A theme doesn't reach others.** It's a draft, or they have a theme or Colors of their own, or they're in the other mode.

**It reaches them only after a reload.** The proxy holds the stream back, or several workers run without REDIS_URL.

**Nothing on the sign-in page.** Shows on, for each part, and the valve Enable Auth Page Theming.

**The animation is slow.** Look at the badge in the Canvas FX tab. Background Worker is the best case. On Main Thread, keep it simple.

**The theme is still there after deleting the function.** Restart Open WebUI. Next time turn it off first.

**Community Themes stay empty.** A security policy or Allowed Import Domains blocks raw.githubusercontent.com.
