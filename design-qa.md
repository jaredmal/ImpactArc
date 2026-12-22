# Open Studio visual review

The browser review passed for the four primary compositions below. The source studies are external design references. The website renders live text, navigation, imagery and controls. The updated navigation includes Map and Journal. The opening gallery keeps water in the center, with a new mission line covering multiple fields.

## Campus map review

Checked the statewide map at 320, 390 and 820 CSS pixels and on desktop. At phone widths the directory follows the map, and Urbana-Champaign wraps to two lines. On desktop, the directory sits beside the map. The UIUC preview has the only filled pilot marker. Selecting Peoria opens a campus guide. Selecting Agriculture at UIUC, opening the soil project and returning to the map preserved both campus and subject.

## Comparison setup

The desktop review paired the reference and the rendered page at 1488 × 1058 CSS pixels each. Both were scaled together to 43% for the full-view comparisons. Scaling the references to this frame changes either dimension by at most three pixels. The comparisons were inspected live in Chrome. For repeatable captures, run the browser test from the README. It writes the following viewport screenshots at one image pixel per CSS pixel, 1488 × 1058 on desktop and 390 × 844 on mobile. Screenshots are generated locally and excluded from Git.

| State | Source study and pixel dimensions | Desktop capture | Mobile capture |
| --- | --- | --- | --- |
| Gallery on first visit | `generated_images/exec-346e04fe-1957-4d89-8aa7-794ea15e9887.png`, 1487 × 1058 | `test-results/1488-0.png` | `test-results/390-0.png` |
| Example search for Clean water | `generated_images/exec-23e6ba4c-1d3c-4b0b-bc7d-bf0fe33f550b.png`, 1491 × 1055 | `test-results/1488-1.png` | `test-results/390-1.png` |
| Project opened from search | `generated_images/exec-be5f0c09-4e13-47d4-a69c-ce31511f0d4f.png`, 1491 × 1055 | `test-results/1488-2.png` | `test-results/390-2.png` |
| Researcher profile | `generated_images/exec-5e5e82cd-b905-4dfa-9e30-fea652b1ef2d.png`, 1491 × 1055 | `test-results/1488-3.png` | `test-results/390-3.png` |

## Findings and revisions

- **Gallery.** The early headline was crowded and the opening project varied by date. After revising letter spacing and removing daily rotation, the headline fills one desktop line. A butterfly and neurons sit left of the flask, with fields and a robotic hand to its right. At 390 CSS pixels the heading wraps into two lines and the center image, both arrows and project link remain visible. The opening order is covered by a regression test.
- **Search.** The search field, active Projects tab and three equal image columns preserve the original reading order. The additional role labels identify openings. The example query returns three projects. The broader catalog is available by clearing the field.
- **Project.** The blue accent, researcher byline and join control sit beside the image. The title wraps differently from the study and the pilot label adds height above the tabs. At 320 CSS pixels the image moves below the introduction and the four section links and save icon fit across the page.
- **Profile.** The initial portrait pushed selected work too far down. Reducing its height brought both project thumbnails and titles into the desktop frame. The question wraps across three lines, with the follow control beneath it.

The browser walkthrough also covered switching gallery items, opening the jazz project, saving it, following its researcher and finding work from more than one discipline in the library. The visual review covers the pilot preview only.
