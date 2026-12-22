# ImpactArc

Open Studio is a working preview of a multidisciplinary research discovery site for the Illinois pilot. The gallery, search index, project stories, profiles, private libraries, journal and review inbox run together on a Node server. All featured people, quotes, photos, opportunities and project descriptions are illustrative. The Illinois map distinguishes the UIUC pilot from campus guides.

## Run locally

Use Node.js 24 or newer. No runtime packages, API keys or external services are needed.

```sh
npm start
```

Open [the local website](http://127.0.0.1:4173). The default database is `data/impactarc.sqlite`. Change `DB_PATH` to use a different file or `:memory:` for a disposable demo. The server accepts `HOST` and `PORT`, or `--host` and `--port`. Keep it on loopback for local testing. GitHub Pages cannot run the Node server.

## Walk through the preview

- Turn the gallery with the arrows, a swipe, or a side photograph. Switch to List for comparison. The opening composition is fixed until a visitor selects a print. Change `openingFeature` to select a different cover. Share a specific gallery selection with `/?feature=music`.
- Search for jazz, oral history, urban mobility, stars, robotics, or a person's name. Try the project, student and researcher tabs. Filter by subject, topic, department, participation format or open roles.
- Open [the map](http://127.0.0.1:4173/map) and select a pin or a directory entry. Try grouping UIUC projects by department or subject. Open a project and use Back to map to resume browsing. The four guides link to university resources and accept private campus requests.
- Open a project, visit its team, follow a researcher and bookmark work. The library icon leads to Following, Saved, Requests and Account. Guest activity is linked to a private 30-day browser session. Optional accounts allow access on another device. Following a campus adds its project updates to the library. Campus affiliations require an account. They are self-reported and private by default. Publishing a tag requires both a listed profile and consent for that tag. Unlisting resets all public tags to private.
- Review a sample join request, project submission or support inquiry. Pending requests can be withdrawn. The server stores these locally and never transfers money or forwards messages. Newsletter opt-ins are stored separately. Use test details only.
- Visit Journal to read the issue and try a visual challenge. The challenge and a text clue lead to the project behind it.

## Content

Edit `src/catalog.js` to change the sample catalog. Keep IDs unique and stable. Use a matching square WebP file at `public/assets/<id>.webp`. Include the subject, accessible description, team IDs, plain-language search terms, current question, method, needs, update and related work. Omit the role for a closed project. The gallery is the editorial order. The issue configuration selects a story, an opening and a separate challenge. Update these data entries instead of changing page templates. Only trusted editors should modify the catalog. Submitted projects never publish automatically.

## Campus coverage

The UIUC pilot has sample projects. Chicago, Peoria, Rockford and Springfield are reference guides. A guide does not imply a partnership. Use `src/campuses.js` to maintain locations and official links. Assign projects and people to sites by ID. Each project's first subject is the default grouping label. All subjects remain searchable.

The map uses a simplified [Illinois boundary from PublicaMundi](https://github.com/PublicaMundi/MappingAPI/blob/master/data/geojson/us-states.json) and approximate [GeoNames city positions](https://www.geonames.org/US/IL/largest-cities-in-illinois.html) adapted to the illustration under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The contours are decorative. Pins identify cities, never individual people or laboratories.

## Review in a trusted terminal

The following commands access the same local database as the server. Keep output private.

```sh
npm run inbox
npm run inbox -- 1 Reviewed
npm run inbox -- newsletter
npm run inbox -- remove-email example@example.org
```

Review statuses include Reviewed, Accepted, Declined and Closed. Changes appear on the next visit to Requests. These commands do not send emails.

## Checks

```sh
npm test
```

The Node suite uses ephemeral databases. To run the optional browser suite install Playwright for testing, then point `CHROME_PATH` to an installed Chrome executable or install the matching Playwright Chromium build.

```sh
npm install --no-save --ignore-scripts playwright@1.56.1
npx playwright install chromium
node test/browser.js
```

Browser evidence goes to `test-results/`. The six configured viewport widths range from 320 to 1488 pixels.

## Before a public pilot

Replace generated imagery and sample records with consented, reviewed content. Confirm campus and Foundation wording, verified gift destinations and data-handling requirements. Configure HTTPS and `COOKIE_SECURE=1`. Review identity verification, account recovery, moderation and reporting, retention, deletion, subscription confirmation, unsubscribe handling and rate limits before collecting real data. Use persistent storage, access controls and backups for a hosted database. Search engines are asked to skip the preview. No production deployment is configured.

DM Sans and Lucide license files are included under `public/assets`. The logo and illustrations derive from the Open Studio design studies.
