# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/).

## [Unreleased]

## [2.0.2] - 2026-12-30

### Changed

- Daily Goals is in the HACS default store: no custom repository to add.

### Fixed

- The minimum version is now Home Assistant 2025.10, declared as 2025.8 by mistake: the setup failed on older versions.

## [2.0.1] - 2026-12-29

### Changed

- Roll layout: the buttons, the chips and the background of the track use a light transparent tint, so they follow
  themes with a translucent or coloured card. Themes can set it with `--ha-card-background-secondary`.
- Roll layout: *Play* and the selected style take their colour from the theme (`--primary-color`) instead of amber.

## [2.0.0] - 2026-12-28

### Added

- New card layout **roll**, now the default: the month is a song. Every day is half a bar, every goal is a
  part of the band and plays only on the days it was achieved. Play the month, tap or drag over the days,
  tap a goal to hear its part, browse the past months, choose between *House*, *Synthwave* and *Lo-fi*.
  The sound is synthesized in the browser: nothing is downloaded.
- History of the goals achieved on each day, kept for 13 months. The days before the update are rebuilt
  once, as an estimate, from the long-term statistics of the progress sensors.
- WebSocket command `daily_goals/month`, used by the card.

- Adding a language needs no change to the code: the checks cover every language found, and the README
  explains the three places to translate.

### Changed

- The card shows the new layout after the update. For the previous one choose *Rings* in the card editor,
  or set `layout: rings`; it is unchanged.
- Goals, streak, points, rewards, notifications, events and entities work as before.
- Removing the integration also deletes its stored files.
- Each release includes `daily_goals.zip`: HACS installs from it, and its downloads are counted in the README.

## [1.0.2] - 2026-11-19

### Fixed

- A perfect day reached with the goals configured so far is revoked when more goals are added the same day
  (streak and best streak go back).

## [1.0.1] - 2026-11-19

### Fixed

- Entities disappeared after adding goals on recent Home Assistant versions (2026.10 and later): every goal
  now has its own device, linked to the device of the set of goals. Goal entities are named *Progress* and
  *Achieved* (the goal name is the device name).

### Changed

- CI runs on Python 3.14.

## [1.0.0] - 2026-11-18

First public release.

- Goals from any numeric entity, added one by one from the integration page (config subentries): target,
  direction (reach at least / stay under), what counts after midnight (a new value, or the current value),
  goals that must be completed together.
- Achievements latched for the day; no duplicate notifications after restarts or at midnight.
- Points, rewards per goal and for a perfect day, perfect-day streak with milestones and personal best.
- Notifications to any `notify` action (pictures, tags and tap action on the companion app) and
  persistent notifications dismissed at midnight.
- Events `daily_goals_goal_achieved` and `daily_goals_perfect_day`; action `daily_goals.set_statistics`.
- Bundled `daily-goals-card` dashboard card, loaded automatically, with a visual editor.
- English and Italian.
