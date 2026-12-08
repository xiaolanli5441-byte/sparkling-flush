After each save point, push it to GitHub.
The AI connects through getKey().
OpenAI model: gpt-5.6-luna

## How to run

Run `node server.js`, then open http://localhost:3000.

## How to put it online with Vercel

Import this GitHub repository into Vercel. Vercel serves the `public` page and automatically runs `api/ask.js` as the server function. Add these two Vercel environment variables for the Production environment:

- `KEYGEN_URL`
- `KEYGEN_TOKEN`

No other Vercel setting is required for this setup. The online server reads those values only from Vercel environment variables and gets the AI key through `getKey()`. The browser still saves reports and suggestions locally.

Production URL: https://i-m-a-student-working-on.vercel.app
Vercel gets KEYGEN_URL and KEYGEN_TOKEN from its environment variables.

## What’s done

- Built Version 1 with restroom reports, emergency information, improvement suggestions, and a server-only AI question form.
- Reports and suggestions save in the browser using localStorage. Saves on this computer only for now.
- The server reads AI instructions from BRIEF.md, gets the key only through getKey(), and never sends the key to the page.

## What’s next

- Test the app with students and a teacher.
- Replace browser-only storage with a school-approved database later.
- Consider privacy-safe sensor alerts after the core reporting flow is tested.

## Maybe Later

- The user can receive instant alerts about restroom conditions.
- The user can see which restroom needs cleaning on a display.
- The user can describe the type of mess being reported.
- The user can receive confirmation that their report was sent.
- The user can view a history of reported restroom issues.
- The user can learn how to properly report issues safely.
- The user can receive tips on maintaining restroom hygiene.
- The user can provide feedback on the cleanliness after a report is resolved.
- The user can view restroom cleanliness status without personal identification.
- The user can view safety guidelines for using restrooms.
- The user can understand the importance of reporting issues promptly.
- The user can receive reminders to check restrooms before use.
