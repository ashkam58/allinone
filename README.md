# LearnFun Apps

The LearnFun site: 157 free learning apps by grade, subject and topic, and the live classes that use them.

## Give apps to a student

- **One app:** press **Copy link** on its card.
- **A whole grade or topic:** open its page, then press **Copy this page's link**.
- **Homework or a lesson:** open a grade, press **Make a list**, tap **+ Add to list** on each app, name the list, then press **Copy link** or **WhatsApp**. The student sees only those apps, in your order.

## Change something

| To change | Edit |
|---|---|
| Apps | `apps.js`. Copy a line and change it. The notes at the top explain each field |
| Put the site live without the Hostinger tool | `node build.mjs`, then `node publish.mjs` puts the built site on the `live` branch. In hPanel > Advanced > Git, press Deploy |
| CodeQuest Kids (HTML, CSS and JavaScript) | Change it in its own folder, then run `node sync-codequest.mjs`. The question and short answer on each lesson page are in `codequest/search.js` |
| Apps made in your own folders (Logic Quest, Number Nights, Logic Lagoon and others) | Change them there, then run `node sync-apps.mjs` to copy them into `play/` |
| An app's picture | `assets/thumbs/<id>.webp`, 480 x 300. Without one, the site draws a titled tile |
| Phone, WhatsApp, prices for every country | `site.js` |
| Courses: weekly plans, ages, length | `courses.js` |
| Answers for parents | `guides.js` |
| Maths check questions | `src/skills.js`, then run `node test-skills.mjs` |
| Words on the pages, page titles | `build.mjs` |
| Look and motion | `src/style.css` |

If a line in `apps.js` or `courses.js` has a mistake, the build stops with a message and the live site stays as it was.

Never change an app's `id` after sharing it, because shared links use it.

## See it on your computer

```
npm start
```

Then open http://localhost:5188. Nothing needs installing except Node.js.

## Put it online

The site lives at https://learnfunlive.com on Hostinger. After a change, run this in the project folder:

```
node build.mjs
hostinger up ./dist --domain learnfunlive.com --type static
```

Pushing to GitHub saves your work, but it does not update the live site.

## Upload by hand instead

1. Run `node build.mjs`. The address comes from `site.js`.
2. Zip everything inside `dist`, including `.htaccess`.
3. In hPanel, open the website's File Manager, upload the zip into `public_html` and extract it there. `index.html` must sit directly in `public_html`.

Hostinger does not rebuild by itself, so repeat this after each change.

## Search engines

Every grade, subject, topic and live course has its own page with its own title, description and structured data. `sitemap.xml` and `robots.txt` are made by the build. Addresses come from `address` in `site.js`.
