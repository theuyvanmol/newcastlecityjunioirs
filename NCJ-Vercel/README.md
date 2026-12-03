# Newcastle City Juniors — Version 7 (Vercel preview)

This is the complete exported website from the approved V7 private preview, adapted for Vercel. The existing club website is not changed. All imagery, fonts, club crest, original football footage, jersey artwork and HTML/CSS/JavaScript are included locally.

## Deploy to Vercel
1. Extract the ZIP and upload the **contents** of the extracted folder to a new GitHub repository.
2. In Vercel, choose Add New > Project, import that repository, and select the root directory containing package.json and vercel.json.
3. Framework preset: Other. Build command: npm run build. Output directory: dist. The included vercel.json sets these automatically. Deploy.
4. Open the deployment URL. The holiday camps and event URLs are configured in vercel.json.

Alternatively, from the extracted folder use the Vercel CLI: `npx vercel` (log into your Vercel account and follow the prompts). 
For local preview use Node.js 22, run `npm run dev`, open http://localhost:3000.

## Preview booking mode
The website works without database credentials. In browser-demo mode, fictional requests and admin status changes are persisted in your current browser's local storage; they are not shared with other browsers. Submit a fictional request with an @example.com address and use Menu > Admin Demo to see the record, approve/waitlist/cancel it, or export a CSV.

## Optional persistent server-side demo
Create an Upstash Redis database, then set the following environment variables in Vercel Project Settings > Environment Variables (Preview environment):
- UPSTASH_REDIS_REST_URL
- UPSTASH_REDIS_REST_TOKEN
- NCJ_ADMIN_KEY (choose a strong unique secret)

Redeploy to activate mode detection. Requests are stored in Redis and admin read/update operations require the administrator key, entered in the browser prompt. Keep the token and key server-side. Never commit credentials. The Vercel Functions live under api/bookings.

This is a demonstration, not a production child registration system. Do not enter real applicant or child information. Production launch requires proper role-based authentication, data protection review, verified club capacity and schedule management, payment and notification integration if required. Camp registration directs users to the official club website.

## Files
- public/index.html: full website, CSS, and interactive UI.
- public/: real club imagery, campaign graphics, locally hosted fonts and video.
- api/bookings/: booking endpoints.
- lib/bookings.mjs: server-side validation, admin protection, and Redis persistence.
- vercel.json: static build and event routes.
- scripts/: build and local preview CLI.


## New in this version: Club Hub, Training Planner and Parent Portal
All three are built into the same site, in the V7 black, cream and gold branding, and work on iPad (touch), phone and desktop.

- **Club Hub** (`/#admin`, menu > Club Hub): sign-in screen (preview details pre-filled), sidebar dashboard with Overview, Bookings (the existing booking requests, CSV export and status changes), Players & progress, Training Planner, Drill library, Parent updates, Certificates and Match stats.
- **Training Planner / pitch board**: full-screen interactive board. 16 pitch sizes (FA youth formats 5v5 to 11v11, half pitches, futsal and grids 10×10m to 40×30m), grass/3G/indoor/whiteboard surfaces, rotate for portrait, 5m grid. Tools: cones (9 colours), discs, poles, players (4 team colours with auto numbers), goalkeeper, coach, ball, mini and full goals, mannequins, ladders, hurdles, rings, pass/run/dribble/shot arrows (curvable), zones and labels. Tap to place, drag to move, pinch or buttons to zoom, rotate/copy/delete, undo/redo, multi-step drills with animated Play, drill details and automatic kit list, PNG export.
- **Drill library**: folders (add your own), search, 12 starter drills, open/copy/delete, add to a session.
- **Session planner**: build timed sessions per team from the library, FA four-corner balance, kit checklist, auto-build, share to parents.
- **Parent Portal** (`/#parent`): child switcher, four-corner progress radar vs last term, coach notes, attendance, appearances/goals/assists/player of the match, league table and results, certificates (view and download as PNG), club updates feed including shared session plans with pitch diagrams, and contact/medical details.

Files: `public/board.js` (pitch board), `public/hub.js` (hub, library, planner, portal), `public/hub.css`.

Storage: these preview features save to the browser's local storage (key `ncj-hub-demo-v1`) with fictional players, so each device has its own copy. To reset the demo, run `NCJHub.reset()` in the browser console. Going live needs real accounts (coach/admin/parent roles), a database for players, drills and sessions, and a data protection review before any real child data is entered.


## New: Email and Events (Club Hub)
- **Email** (Club Hub > Email): compose branded emails with the club crest and colours, send to the whole club, chosen teams, an age group, a single parent or a list of addresses. Content blocks (banner, heading, text, button, photo, event card, session plan, divider, sign-off), personalisation fields ({{parent_first}}, {{child_first}}, {{team}}, {{parent_name}}, {{month}}), desktop and phone preview, send a test, save and edit reusable templates (6 included), sent history, optional post to the Parent Portal. For one parent there is also "Open in my email app".
- **Events** (Club Hub > Events): create and plan any event (camps, tournaments, trials, presentations, fundraisers, socials) with dates, times, venue, price, capacity, photo (club photos or upload), highlights, planning checklist, registrations with CSV download, month calendar alongside fixtures and training. **Publish** puts it straight onto the website's new "Club events" section (with a featured event and online registration), adds an Events link to the menu, posts it in the Parent Portal, and can email parents about it.

### Turning on real sending and live publishing (Vercel environment variables)
- Live events for every visitor: set `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` and `NCJ_ADMIN_KEY` (same as bookings). Published events and registrations are then stored centrally by `api/events.js`; the hub asks once for the admin key.
- Real email: create a free account at resend.com, verify the club's domain, then set `RESEND_API_KEY` and `EMAIL_FROM` (for example `Newcastle City Juniors <hello@newcastlecityjuniors.co.uk>`) plus `NCJ_ADMIN_KEY`. `api/email.js` then sends each parent their own personalised copy. Without these the hub runs in preview mode and logs emails without delivering them.
- Email images are served from `public/email/` (PNG and JPG, which all email apps support).
- Before sending to real families: get consent for email contact, keep an unsubscribe route, and complete a data protection review.
