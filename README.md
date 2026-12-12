# JobTrack Assistant

A responsive website for **JobTrack Assistant**, an assistant that helps students and fresh graduates track job applications and work out what their job search costs. It is available in English and Thai and includes demo accounts with a profile page.

## Features

| Area | What's there |
|---|---|
| Home | Hero, animated stats, app preview, "create an account" prompt |
| Details | Feature cards and Track / Measure / Improve tabs |
| Pros / Cons | Advantages, plus limitations you can expand |
| Review | KPI tiles, two bar charts with tooltips, an application table you can search, filter and sort, a cost-effectiveness calculator, and a reviews carousel |
| How to Use | Four steps and an FAQ |
| Contact | Contact details and a demo form with validation (pre-filled when signed in) |
| **Sign up / Sign in / Sign out** | University emails only: `@kmitl.ac.th` gets a KMITL badge. Other `.ac.th`, `.edu`, `.edu.xx` and `.ac.xx` addresses are also accepted |
| **My Profile** (`profile.html`) | Photo, full name, university email, date of birth, automatic age, education (university, faculty, major, degree, graduation year, GPA), work experience, self-introduction and PDF resume upload. Edit and save, with validation |
| **TH / EN switch** | Translates every page, including charts, the table, the calculator, reviews, form errors, dates (Thai Buddhist-era years) and the page title. The choice is remembered |

## Project structure

```
index.html          home page (all original sections)
profile.html        My Profile page
css/styles.css      all styles (design tokens at the top)
js/data.js          sample applications and reviews (English + Thai)
js/i18n.js          translation engine + Thai dictionary
js/site.js          shared navbar, language switch, toast, back-to-top
js/auth.js          demo sign up / sign in / sign out + account menu
js/main.js          home page: dashboard, calculator, carousel, contact form
js/profile.js       profile page: view/edit, photo, experience, resume
assets/favicon.svg
.nojekyll           tells GitHub Pages to serve files as-is
```

There is no build step and no dependencies apart from Google Fonts. Thai text uses IBM Plex Sans Thai.

## Run locally

Serve the folder with any static server (recommended, because the resume upload uses IndexedDB):

```bash
cd jobtrack-assistant
python -m http.server 8000
# open http://localhost:8000
```

Opening `index.html` directly also works in Chrome and Edge.

## How to test

1. **Language:** click **TH** in the navbar. Everything switches to Thai, including the KPI tiles, chart labels, table statuses, dates (e.g. 15 พ.ย. 2569) and calculator text. Reload the page: Thai is remembered. Click **EN** to switch back.
2. **Sign up:** click **Sign in → Sign up**, or *Create a free account…* under the hero.
   - Try `someone@gmail.com`: it is rejected (university email required).
   - Use `65010001@kmitl.ac.th`: you'll see "KMITL email detected ✓".
   - The password needs at least 8 characters, with a letter and a number. Confirm it and tick the demo box.
   - You are taken to **My Profile**.
3. **Profile:** click **Edit profile** and fill in your date of birth (age is calculated), faculty, major, GPA (0.00–4.00), work experience (**+ Add experience**), a self-introduction, a photo (JPG/PNG/WebP ≤ 5 MB) and a resume (PDF ≤ 5 MB). Click **Save changes**, then reload: everything is kept. Use **View** or **Download** to open the resume.
4. **Sign out:** use the avatar menu in the navbar, then **Sign out**. Sign in again with the same email. Untick *Keep me signed in* to end the session when the browser closes.
5. **Clean up:** on the profile page, **Delete demo account** removes the account, profile and resume from this browser.

## About the demo login

This is a static site with no server, so authentication is **demo only**:

- Accounts, profiles and the session are saved in the browser's `localStorage` (session-only when *Keep me signed in* is off). Resume PDFs are saved in the browser's IndexedDB.
- **Passwords are only checked for format. They are never stored, hashed or sent anywhere.** Signing in checks only that the account exists, so anyone using the same browser can open it.
- No national ID numbers are collected.
- Data doesn't sync between browsers or devices. Real authentication needs a backend, for example Firebase Auth or Supabase.

## Deploy to GitHub Pages

1. Push these files to the `main` branch of a GitHub repository, with `index.html` at the root.
2. Go to **Settings → Pages → Build and deployment**, choose **Deploy from a branch**, then `main` and `/ (root)`, and save.
3. The site will be live at `https://<your-username>.github.io/<repo-name>/`.

All paths are relative, so it works from a project subpath.

## Notes

- Company names, reviews and contact details are fictional sample content.
- The contact form only validates input. To receive messages, connect it to a form service such as Formspree.
