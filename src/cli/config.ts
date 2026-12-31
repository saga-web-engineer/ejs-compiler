import type { CommandMeta } from 'citty';

import { version } from '../../package.json';

export const meta: CommandMeta = {
  name: 'ejs-compiler',
  version,
  description: 'Simple EJS compiler written in TypeScript, usable as both CLI and library',
};

export const cliOptions = {
  file: {
    type: 'string',
    description: 'Template file path (supports glob patterns)',
    alias: 'f',
    required: true,
  },
  'base-dir': {
    type: 'string',
    description: 'Base directory for relative paths',
    alias: 'b',
    default: './',
  },
  out: {
    type: 'string',
    description: 'Output directory',
    alias: 'o',
  },
  options: {
    type: 'string',
    description: 'Options data (JSON file path or JSON string)',
    alias: 'O',
  },
  exclude: {
    type: 'string',
    description: 'File patterns to exclude (comma-separated)',
    alias: 'e',
  },
  watch: {
    type: 'boolean',
    description: 'Watch for file changes and recompile',
    alias: 'w',
    default: false,
  },
  minify: {
    type: 'boolean',
    description: 'Reduce template whitespace using EJS rmWhitespace',
    alias: 'm',
    default: false,
  },
} as const;
