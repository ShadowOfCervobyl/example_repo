// src/config/app.config.ts — Application-level constants and feature flags
// ⚠️ Runtime secrets go in .env.example / .env.local — NOT here.
// This file is safe to commit and can be imported anywhere in the app.

// ─────────────────────────────────────────────────────────────────────────────
// App Metadata
// ─────────────────────────────────────────────────────────────────────────────

export const APP_CONFIG = {
    name: process.env.NEXT_PUBLIC_APP_NAME ?? '[App Name]',
    url: process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000',
    env: (process.env.NEXT_PUBLIC_APP_ENV ?? 'development') as 'development' | 'staging' | 'production',
    version: process.env.npm_package_version ?? '0.0.0',
} as const;

export const IS_PRODUCTION = APP_CONFIG.env === 'production';
export const IS_DEVELOPMENT = APP_CONFIG.env === 'development';

// ─────────────────────────────────────────────────────────────────────────────
// Feature Flags
// Toggle features without deploying — can be env-var driven or hardcoded
// ─────────────────────────────────────────────────────────────────────────────

export const FEATURES = {
    /** Enable AI assistant panel */
    aiAssistant: process.env.NEXT_PUBLIC_FEATURE_AI_ASSISTANT === 'true',
    /** New dashboard layout (A/B test) */
    newDashboard: process.env.NEXT_PUBLIC_FEATURE_NEW_DASHBOARD === 'true',
    /** Show beta badge in UI */
    betaBadge: !IS_PRODUCTION,
} as const;

// ─────────────────────────────────────────────────────────────────────────────
// API & Limits
// ─────────────────────────────────────────────────────────────────────────────

export const LIMITS = {
    /** Max file upload size in bytes (10MB) */
    maxUploadSize: 10 * 1024 * 1024,
    /** Max items per paginated API response */
    maxPageSize: 100,
    /** Default items per page */
    defaultPageSize: 20,
    /** Max characters in user-generated text fields */
    maxTextLength: 5000,
} as const;

// ─────────────────────────────────────────────────────────────────────────────
// Routes
// ─────────────────────────────────────────────────────────────────────────────

export const ROUTES = {
    home: '/',
    signIn: '/auth/signin',
    signUp: '/auth/signup',
    dashboard: '/dashboard',
    settings: '/settings',
    // Add all app routes here — prevents typos in navigation code
} as const;

// ─────────────────────────────────────────────────────────────────────────────
// External URLs
// ─────────────────────────────────────────────────────────────────────────────

export const EXTERNAL_URLS = {
    docs: 'https://docs.yourapp.com',
    status: 'https://status.yourapp.com',
    support: 'mailto:support@yourapp.com',
} as const;
