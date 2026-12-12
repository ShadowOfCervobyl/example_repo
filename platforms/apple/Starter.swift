import SwiftUI

enum Copy {
    static let title = "Your project starts here"
    static let confirm = "Mark as ready"
    static let reset = "Start over"
    static let saved = "Ready"
}

struct StatusPanel: View {
    @Binding var feedback: Feedback
    @FocusState private var active: Bool
    @ScaledMetric(relativeTo: .title) private var size = Theme.title

    var body: some View {
        VStack(spacing: Theme.gap) {
            Text(feedback.submitted ? Copy.saved : Copy.title)
                .font(.system(size: size, weight: .semibold))
                .accessibilityAddTraits(.isHeader)
            Button(feedback.submitted ? Copy.reset : Copy.confirm) {
                if feedback.submitted { feedback.reset() } else { feedback.confirm() }
            }
            .buttonStyle(.borderedProminent)
            .tint(Theme.brand)
            .focused($active)
            .onAppear { active = true }
            .keyboardShortcut(.defaultAction)
        }
        .padding(Theme.inset)
    }
}

struct Home: View {
    @State private var feedback = Feedback()
    var body: some View { StatusPanel(feedback: $feedback) }
}

@main
struct Starter: App {
    var body: some Scene {
        WindowGroup { Home() }
        #if os(macOS)
        .windowResizability(.contentMinSize)
        .commands {
            CommandGroup(after: .windowArrangement) {
                Button("Bring windows forward") {
                    NSApplication.shared.arrangeInFront(nil)
                }.keyboardShortcut("0", modifiers: [.command, .shift])
            }
        }
        #endif
    }
}
