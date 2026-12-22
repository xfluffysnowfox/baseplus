# Quest alerts queue

Written each night by the Base+ forecast run: encrypted push requests for that day's emergency quests. Sent by the Quest alerts workflow on main. Not served by GitHub Pages.

Pushing a queue here starts "Quest alerts on time" (`.github/workflows/quest-alerts-wait.yml`), which waits and sends each alert at its drop time. Keep that file on this branch.
