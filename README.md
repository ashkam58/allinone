# LearnFun Apps

The LearnFun site: 127 free learning apps by grade, subject and topic, and the live classes that use them.

## Give apps to a student

- **One app:** press **Copy link** on its card.
- **A whole grade or topic:** open its page, then press **Copy this page's link**.
- **Homework or a lesson:** open a grade, press **Make a list**, tap **+ Add to list** on each app, name the list, then press **Copy link** or **WhatsApp**. The student sees only those apps, in your order.

## Change something

| To change | Edit |
|---|---|
| Apps | `apps.js`. Copy a line and change it. The notes at the top explain each field |
| An app's picture | `assets/thumbs/<id>.webp`, 480 x 300. Without one, the site draws a titled tile |
| Phone, WhatsApp, prices for every country | `site.js` |
| Courses: weekly plans, ages, length | `courses.js` |
| Words on the pages, page titles | `build.mjs` |
| Look and motion | `src/style.css` |

Push to GitHub and Vercel rebuilds the live site. If a line in `apps.js` has a mistake, the build stops with a message and the old site stays up.

Never change an app's `id` after sharing it, because shared links use it.

## See it on your computer

```
npm start
```

Then open http://localhost:5188. Nothing needs installing except Node.js.

## Put it on Hostinger

1. Build it for your address: `SITE_URL=https://apps.learnfun.in node build.mjs` (in PowerShell: `$env:SITE_URL="https://apps.learnfun.in"; node build.mjs`).
2. Zip everything inside `dist`, including `.htaccess`.
3. In hPanel, open the website's File Manager, upload the zip into `public_html` and extract it there. `index.html` must sit directly in `public_html`.

Hostinger does not rebuild by itself, so repeat this after each change.

## Search engines

Every grade, subject, topic and live course has its own page with its own title, description and structured data. `sitemap.xml` and `robots.txt` are made by the build. Addresses follow the main domain set in Vercel, so connecting your own domain updates them on the next build.
