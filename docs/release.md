# Release handoff

Version 0.1.0 includes a standalone HTML file. Rebuild it after source changes and commit the updated file with the source.

## Build and package

Requirements: Node.js 20+; Python 3 only for ZIP packaging. No package installation is required.

```sh
npm test
npm run build
node --check dist/standalone.js
python3 scripts/package.py
```

The ZIP includes the source, tests, documentation, palettes, static build, and the direct-open HTML. It excludes Git internals, release archives, environment files, node_modules and logs.

## Before distribution

Run the browser checks in [validation.md](validation.md). Review the ZIP contents and confirm code and artwork terms before offering a paid edition. See [licensing status](../LICENSE.md).
