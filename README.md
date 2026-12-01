# Київська нота: сакральна монодія · Kyivan Note: Sacred Monody

A web app for Ukrainian sacred monody (chant from the Kyivan-notation heirmologia)
in modern staff notation: play a chant, start from any note, transpose, change
tempo and instrument, search by melody, read the lyrics in Cyrillic and Latin
transliteration, compare with photos of the original manuscript, and read a
historical background on Kyivan notation.

Live site: https://yuriy-ihor.github.io/Monotes/

## Adding songs to the library

Each song is one [ABC notation](https://abcnotation.com/learn) file in
`src/songs/`. Every `.abc` file there is built into the app automatically.

Useful header fields:

| Field | Meaning |
|-------|---------|
| `T:`  | Title (a second `T:` is a subtitle) |
| `C:`  | Composer / author |
| `G:`  | Category shown as a filter chip in the library |
| `M:`, `L:`, `Q:`, `K:` | Meter, unit note length, tempo, key |
| `M:(C)` | Chant: shows the bracketed common-time sign "(C)" from the chant books; bars `[|]` between words stay invisible (`M:none` shows no sign) |
| `w:`  | Lyrics under the preceding music line. A second `w:` line written in Latin script is shown as the transliteration (smaller, in italics) under the Cyrillic. Songs with Cyrillic only need just one `w:` line. |

### Photos of the original manuscript

Put page images in `src/originals/<song file name>/`, for example
`src/originals/stykhyra-01-symeon-stovpnyk/01.jpg`, `02.jpg`. The song page then
shows a **Show original** button that opens them full screen, in file-name order.

Ways to get a song in:

1. **Editor** (only under `npm run dev`): enter notes with the on-screen piano or type ABC,
   with the original PDF/photo shown alongside. Then *Export .abc* and put the
   file into `src/songs/`.
2. **MusicXML import**: run the PDF through an OMR program such as
   [Audiveris](https://github.com/Audiveris/audiveris), then open the `.mxl` /
   `.musicxml` file in the editor. Proofread against the original.
3. **Claude**: drop PDFs into `incoming/` and ask Claude to transcribe them.

Songs created in the app without exporting are stored only in that browser
(localStorage).

## Public site vs. development

The editor, the help page, *+ New song*, *Copy to my songs* and *My songs* exist
only under `npm run dev`. The built site (`npm run build`, GitHub Pages) is for
listening, searching and reading.

## Development

```bash
npm install
npm run dev
```

`npm run build` writes the static site to `dist/`. Pushing to `main` deploys to
GitHub Pages through `.github/workflows/deploy.yml`.

Built with React, Vite and [abcjs](https://www.abcjs.net/).
