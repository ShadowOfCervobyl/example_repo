# Scripts

Developer utility scripts for setup, validation, and maintenance.

## Available Scripts

| Script              | Command                           | Description                                                 |
| ------------------- | --------------------------------- | ----------------------------------------------------------- |
| **Setup**           | `bash scripts/setup.sh`           | One-command dev environment setup                           |
| **Validate Tokens** | `node scripts/validate-tokens.js` | Validates design/tokens/tokens.json against W3C DTCG format |

## Adding New Scripts

- Use `bash` for shell scripts (`.sh`), `node` for JS scripts (`.js`) or
  `ts-node` for TypeScript
- Add executable permissions: `chmod +x scripts/your-script.sh`
- Document the script in this README table
- Add an `npm run` alias in `package.json` scripts for frequently-used scripts
- Scripts should be idempotent where possible (safe to run multiple times)

## Script Conventions

```bash
#!/bin/bash
set -e          # Exit on any error
set -u          # Treat unset variables as errors

echo "✅ Description of what's happening..."
```

```javascript
#!/usr/bin/env node
// scripts/your-script.js
// Description: what this script does
// Usage: node scripts/your-script.js [--flag]
```
