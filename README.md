# LearnFun App Library

One page that holds every LearnFun teaching app, sorted by grade, subject and topic.

## Give apps to a student

- **One app:** press **Copy link** on its card.
- **A whole grade or subject:** open it, then press **Copy this page's link**.
- **Homework or a lesson:** press **Make a list**, tap **+ Add to list** on each app, name the list, then press **Copy link** or **WhatsApp**. The student sees only those apps, in your order.

## Add a new app

1. Put the app online as usual (GitHub, then Vercel).
2. Open `apps.js`, copy any line and change the details. The notes at the top explain each field.
3. Optional: save a 480 x 300 picture as `thumbs/<id>.webp`. Without one, the hub draws a coloured tile.

Never change an app's `id` after sharing it, because shared links use it.

## Put the hub online

It is plain HTML, CSS and JavaScript, with no build step. Push this folder to a GitHub repository and import it in Vercel with the "Other" preset.

## Files

| File | What it is |
|---|---|
| `apps.js` | The app list. The only file you need to edit |
| `index.html`, `style.css`, `app.js` | The page, its look and its behaviour |
| `thumbs/` | App pictures |
