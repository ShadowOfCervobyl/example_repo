struct Feedback {
    private(set) var submitted = false
    private(set) var pending = false
    mutating func confirm(online: Bool = true) {
        guard !submitted else { return }
        pending = !online
        submitted = online
    }
    mutating func reconnect() {
        if pending { confirm() }
    }
    mutating func reset() { submitted = false; pending = false }
}
