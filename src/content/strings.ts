/**
 * Every user-facing string in the app, written to product/voice-and-tone.md. Components take
 * these as props; `npm run check:ui` rejects a banned phrase anywhere in this file, keys included.
 */
export const STRINGS = {
  site: {
    name: "Project template",
    titleTemplate: "%s | Project template",
    description: "A starting point for a web product that people and coding agents build together.",
  },
  layout: {
    skipToContent: "Skip to main content",
  },
  home: {
    title: "Your project starts here",
    intro:
      "This page shows the parts every screen uses: design tokens, icons, copy from one file, analytics that wait for consent, and a feature module.",
    nextStepsTitle: "Next steps",
    nextSteps: [
      "Fill in the product documents with the people who own the product.",
      "Choose the stack and design system, and record each choice.",
      "Replace this page with the first real screen.",
    ],
  },
  feedback: {
    question: "Was this page useful?",
    positiveLabel: "Give a thumbs up",
    negativeLabel: "Give a thumbs down",
    thanks: "Thanks for your feedback.",
  },
  emails: {
    welcome: {
      subject: "Welcome to Project template",
      heading: "Welcome to Project template",
      greeting: (name: string) => `Hi ${name},`,
      body: "Your account is ready. Open the app to set up your first project.",
      action: "Open the app",
      footer: "You get this email because you created an account.",
    },
  },
} as const;
