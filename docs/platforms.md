# Platform profiles

Select targets during architecture. Record a superseding ADR when replacing the
web scaffold. The starter builds web, macOS and iOS independently. Use the
static home page for a landing page. Use the steps below for the Apple samples.
Other platform choices require migration and native verification.

- Landing page. Prefer static rendering when data permits. Compose shared
  components. Verify metadata, semantic order, links, consent, keyboard flow,
  responsiveness and performance.
- Web application. Use the starter decisions, public feature interfaces and
  server validation. Test the main journey, failure recovery, analytics and
  email rendering.
- Mobile only. Choose Expo, SwiftUI, Compose or a justified alternative. Remove
  web-only build requirements when switching. Generate native bindings from the
  same semantic token graph. Test launch, offline recovery, navigation,
  permissions, larger text, accessible controls and release builds on selected
  targets.
- macOS only. Use a macOS application target, SwiftUI and platform adapters as
  needed. Generate Swift bindings. Test with Xcode on a macOS runner. Exercise
  menus, keyboard shortcuts, window resizing, focus, restoration and VoiceOver.
  Validate distribution separately.
- Combined product. Share contract tests, token roles and identifiers. Keep
  platform controls idiomatic. Build each selected target independently. Change
  one semantic token and confirm the corresponding rendered change on each
  surface.

When replacing a stack update the bootstrap, dependency lock, CI, module map,
tests, runner images and all affected project skills in one migration. Record
equivalent checks before retiring a web-only job. Keep actual service boundaries
and platform-specific restrictions explicit.

## Native samples

With Xcode selected on a Mac run `python3 -B scripts/platforms/apple.py macos`
or `python3 -B scripts/platforms/apple.py ios`. The output is a standalone
Starter.app under the matching .build subdirectory. Open the macOS app directly
or install the iOS build with
`xcrun simctl install booted .build/ios/Starter.app` and launch it with
`xcrun simctl launch booted dev.example.starter`. These local ad hoc builds do
not need npm, web assets or distribution credentials.

Run `python3 -B scripts/platforms/apple.py verify` for both compiles, signature
checks, token propagation and the shared state journey. A temporary directory
isolates the outputs. The SwiftUI view uses semantic brand and spacing bindings
from the shared graph. Inspect keyboard activation, larger text, VoiceOver and
window resize on the target hardware before shipping. Replace sample
identifiers, content and signing settings for real distribution.
