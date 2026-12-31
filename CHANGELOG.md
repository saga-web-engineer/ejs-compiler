# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.0] - 2027-01-01

### Added

- `EjsRspackPlugin` (`@s.a.g.a/ejs-compiler/rspack`): compile EJS pages to HTML as part of an Rspack build
- `minify` option (`-m, --minify`): reduce template whitespace using EJS `rmWhitespace` (default: `false`)

### Changed

- Update EJS from v5 to v7. EJS options (e.g. `delimiter`) inside `data` are no longer applied, and inherited properties of `data` are no longer available as top-level variables
- Update chokidar from v5 to v6

### Fixed

- `--version` now shows the installed version instead of `0.1.0`
- Fix the package name in the README library example

## [1.0.0] - 2026-04-30

### Added

- Watch mode (`-w, --watch`): keep the process running and recompile only the changed file on save

### Fixed

- Normalize plain-name exclude patterns (e.g. `_*`) to `**/_*` so they exclude matching files at any directory depth, not just the root
- Correct Node.js requirement from 18+ to 24+ in README

## [0.1.1] - 2026-04-29

### Fixed

- Fix installation command in README to use scoped package name (`@s.a.g.a/ejs-compiler`)
- Add `publishConfig` to set public access by default

## [0.1.0] - 2026-04-29

### Added

- CLI tool for batch EJS template compilation (`ejs-compiler` command)
- Library API for programmatic usage (`import { compile } from 'ejs-compiler'`)
- Glob pattern support for specifying template files (`-f, --file`)
- Base directory option for relative path resolution (`-b, --base-dir`)
- Output directory option (`-o, --out`); defaults to stdout when omitted
- JSON data injection via file path or inline JSON string (`-O, --options`)
- File exclusion patterns (`-e, --exclude`)
- TypeScript type declarations included
- ESM-only package (Node.js 18+)
