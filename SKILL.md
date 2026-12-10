---
name: tsinghua-promo-prompts
description: >-
  Use this skill when the user asks to make or remake a fast-cut university promo video
  (高校快剪宣传片), e.g. "按清华第四版复刻【学校全称】" or "为某某大学做一支宣传片". It replicates the
  finished 38.83 s Tsinghua v4 master film (1920x1080, 30 fps, 1165 frames, 17 shots) for a new
  school, reusing its music, beat-synced keyframes and HTML Canvas + FFmpeg render pipeline.
---

# 高校快剪宣传片复刻（清华第四版母版）

Source: https://github.com/HaoYuanxinn/tsinghua-promo-prompts

## Files

- [references/manual.md](./references/manual.md) — **复刻手册（必读）**: rhythm rules, the 17-shot timeline
  with exact frame numbers, content selection rules per shot, workflow and acceptance checks.
- [resources/film-v4/](./resources/film-v4/) — editable Tsinghua v4 project (master template):
  - `content.js`: shot boundaries, 16-flash frame numbers, 8 history cards.
  - `film.js`: all drawing, copy and animation (`flashCards` etc.).
  - `assets/`: photos, logos, `music.m4a` (master audio), `credits.json` (sources).
  - `render.cjs`: frame-by-frame render to MP4 via FFmpeg; `分镜与卡点.md`: shot/beat sheet.
  - `README.md`: preview and export instructions.
- [resources/清华大学宣传片_v4.mp4](./resources/) — finished reference film.
- `resources/清华大学宣传片_v4工程包.zip` — original project package (pristine copy).
- `references/清华大学宣传片分镜说明.docx` — storyboard document.

## Workflow

1. Read `references/manual.md` fully. Ask only for the target school's full name if not given.
2. Copy `resources/film-v4` into a new project folder (never edit the skill copy in place),
   e.g. `<scratch>/<school-abbr>-promo/film-v4`, plus an `output/` folder beside it.
3. Research the school (official site, history museum, departments, primary sources of
   achievements). Record for each fact: source text, the school's role, year, image source and
   original image size. Collect official transparent logo/wordmark, standard colour, president
   & ceremony photos, 4 landmarks, closing campus shot, research images.
4. Write the school's storyboard (fill the manual's shot tables row by row, deciding each cut's
   hand-off object first), then replace content in `content.js`, `film.js`, `assets/` and
   `credits.json`. Search for and remove every leftover Tsinghua name / abbreviation / colour.
5. Keep the master music and keyframes (frame numbers listed in the manual) unless the user asks
   for new music.
6. Preview: in `film-v4` run `python -m http.server 8000` and open http://localhost:8000/.
   Test-cut the hard parts first (opening, 7–13 s, the two editor pages, 27–35 s) with sound.
7. Render: requires Node.js 20+, FFmpeg, Noto Sans/Serif CJK SC fonts. Run `npm install` then
   `npm run render` (or `node render.cjs ../output/<name>.mp4`); `npm run stills` for keyframes.
   Update the default output path/file name in `render.cjs` for a new school.
8. Verify against the manual's acceptance table (1080p, 30 fps, 1165 frames, no black tail,
   A/V sync, readable flashes, facts and credits). Deliver MP4, editable project, storyboard,
   and asset sources. Report only key facts/assets that have no usable substitute.
