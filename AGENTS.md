# AGENTS.md

This file provides guidelines for AI agents like Claude Code when working on this repository.

## Project Overview

**ejs-compiler** is a modern EJS template compilation tool with a dual-package design that works both as a CLI tool and as a library.

- **CLI**: Batch compile template files with the `ejs-compiler` command
- **Library**: Programmatic usage via `import { compile } from '@s.a.g.a/ejs-compiler'`
- **Rspack plugin**: `EjsRspackPlugin` from `@s.a.g.a/ejs-compiler/rspack`
- **Tech Stack**: TypeScript, tsdown, ESM only (Node.js 24+)

## Directory Structure

```
src/
├── cli/    # CLI-specific code
├── lib/    # Core library (reusable)
└── rspack/ # Rspack plugin
```

**Dependency**: CLI → LIB, RSPACK → LIB (one-way only)

## CLI Options

- `-f, --file` : Template file path (supports glob patterns) **[required]**
- `-b, --base-dir` : Base directory for relative paths (default: "./")
- `-o, --out` : Output directory (if omitted, outputs to stdout)
- `-O, --options` : Options data (JSON file path or JSON string)
- `-e, --exclude` : File patterns to exclude (comma-separated)
- `-w, --watch` : Watch for file changes and recompile
- `-m, --minify` : Reduce template whitespace using EJS `rmWhitespace` (default: false)

## Development Commands

```bash
# Build
npm run build

# Development mode (watch and rebuild)
npm run dev

# Code quality
npm run format        # Apply oxlint fixes and oxfmt formatting

# Testing
npm test             # Run all unit tests alongside src files (no build required)
npm run test:unit    # Alias for all unit tests with mocked dependencies
npm run test:cli     # CLI handler and watcher unit tests
npm run test:watch   # Watch all unit tests
```

## Dependencies

- `dependencies`: Keep `^` ranges so that users receive fixes without waiting for a new release
- `devDependencies`: Pin exact versions

```bash
npm install <package>        # dependencies
npm install -D -E <package>  # devDependencies
```

## Publishing

`.npmrc` sets `ignore-scripts=true`, so `prepublishOnly` (the build) does not run by default. Always publish with:

```bash
npm publish --ignore-scripts=false
```

## Coding Standards

### Variables & Control Flow

- Avoid `let` - Use `const` and prefer immutable operations
- Avoid destructive methods - Use `map`, `filter`, spread operators instead of `push`, `splice`
- Minimize nested ifs - Use early returns and guard clauses
- Ternary operators - Single level only (no nesting)

### Functions & Module Structure

- **Use function declarations** - Declare functions with the `function` keyword, not arrow functions
  - Benefit 1: Function names appear in stack traces for easier debugging
  - Benefit 2: Hoisting provides flexibility in definition order within files
  - Benefit 3: Clear function independence improves readability
  - Exception: Short inline callbacks may use arrow functions. Extract longer ones into named functions
- Place exported public functions at the top (top-down approach)
- Place non-exported private functions at the bottom
- Arrange helper functions to make dependencies clear

### Comments

- **Code comments in English** - For OSS publication
- JSDoc comments must be in English
- Error messages in English

### Type Safety

- **Avoid type assertions** - Don't force type conversions like `as string` to pass tests
  - `as const` is acceptable (needed for literal type inference)
  - If type errors occur, fix the implementation rather than using assertions
- **Leverage library types** - Import types from libraries instead of defining your own
  - Examples: `CommandContext` from citty, type definitions from ejs
  - Using library-provided types ensures compatibility with API changes

### Commit Messages

- Follow Conventional Commits format (in English)
- Prefixes: `feat:`, `fix:`, `chore:`, `refactor:`, `docs:`, `style:`, `test:`
- Example: `refactor: improve error handling in compiler`

## Workflow

### When Changing Code

1. Implement changes
2. Run `npm run format`
3. Run `npm test`
4. Commit

### When Committing

- **Always format before committing**
- Clearly describe changes
- No emojis (unless explicitly requested by user)

## Core Design Principles

### ESM Only

- No CommonJS support
- Use `import`/`export` syntax only
- Never use `require()`

### Separation of Concerns

- CLI layer handles user interface only
- Library layer handles business logic
- Maintain one-way dependency relationship
