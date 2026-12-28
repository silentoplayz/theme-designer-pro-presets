# Install

Needs Open WebUI 0.14.0 or later, and an admin.

1. Settings > Functions, then +
2. Replace the starter code with the contents of theme_designer_pro_event.py
3. Save & Create, and confirm the warning about running code
4. Turn the function on in the list. New functions start off
5. The designer is in Settings > Themes, and at /api/v1/theme-designer

## Behind a proxy

- Let live streams through, or others see a change only after a reload
- Allow uploads of 64 MB. nginx stops at 1 MB: client_max_body_size 64M;
- Over plain HTTP, set WEBUI_URL to the address people open

## With Docker

Keep /app/backend/data on a volume. Themes live there, and so do your chats and accounts.
