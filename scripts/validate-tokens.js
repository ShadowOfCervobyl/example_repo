#!/usr/bin/env node
// scripts/validate-tokens.js
// Validates design/tokens/tokens.json against expected W3C DTCG structure
// Run: node scripts/validate-tokens.js

import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const TOKENS_PATH = resolve(__dirname, '../design/tokens/tokens.json');

let tokens;
try {
    tokens = JSON.parse(readFileSync(TOKENS_PATH, 'utf8'));
} catch (err) {
    console.error('❌ Failed to parse tokens.json:', err.message);
    process.exit(1);
}

const errors = [];
const warnings = [];

// ─────────────────────────────────────────────────────────────────────────────
// Validation Rules
// ─────────────────────────────────────────────────────────────────────────────

function isTokenNode(obj) {
    return obj && typeof obj === 'object' && '$value' in obj && '$type' in obj;
}

function walkTokens(obj, path = '') {
    for (const [key, value] of Object.entries(obj)) {
        if (key.startsWith('$')) continue; // Skip metadata keys

        const fullPath = path ? `${path}.${key}` : key;

        if (isTokenNode(value)) {
            validateToken(fullPath, value);
        } else if (typeof value === 'object') {
            walkTokens(value, fullPath);
        }
    }
}

function validateToken(path, token) {
    // Rule 1: Must have $value and $type
    if (!token.$value && token.$value !== 0) {
        errors.push(`${path}: Missing $value`);
    }
    if (!token.$type) {
        errors.push(`${path}: Missing $type`);
    }

    // Rule 2: Color tokens must be hex or alias
    if (token.$type === 'color') {
        const val = token.$value;
        const isHex = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(val);
        const isAlias = /^\{.+\}$/.test(val);
        if (!isHex && !isAlias) {
            errors.push(`${path}: Color value "${val}" must be hex (#rrggbb) or alias ({path.to.token})`);
        }
    }

    // Rule 3: No raw hex colors in semantic tokens (should use aliases)
    if (path.startsWith('semantic.') && token.$type === 'color') {
        const isAlias = /^\{.+\}$/.test(token.$value);
        if (!isAlias) {
            warnings.push(`${path}: Semantic color should reference a primitive token, not a raw value`);
        }
    }

    // Rule 4: Dimension tokens should include px
    if (token.$type === 'dimension' && typeof token.$value === 'string') {
        if (!token.$value.endsWith('px') && !token.$value.endsWith('%') && !/^\{/.test(token.$value)) {
            warnings.push(`${path}: Dimension value "${token.$value}" should include a unit (px, %)`);
        }
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// Run Validation
// ─────────────────────────────────────────────────────────────────────────────

walkTokens(tokens);

if (warnings.length > 0) {
    console.warn('\n⚠️  Warnings:');
    warnings.forEach(w => console.warn(`   ${w}`));
}

if (errors.length > 0) {
    console.error('\n❌ Token validation failed:');
    errors.forEach(e => console.error(`   ${e}`));
    process.exit(1);
}

const tokenCount = (function count(obj) {
    let n = 0;
    for (const val of Object.values(obj)) {
        if (isTokenNode(val)) n++;
        else if (typeof val === 'object') n += count(val);
    }
    return n;
})(tokens);

console.log(`✅ Design tokens valid — ${tokenCount} tokens, ${warnings.length} warnings`);
