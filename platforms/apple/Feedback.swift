struct Feedback {
    private(set) var submitted = false
    mutating func confirm() { submitted = true }
    mutating func reset() { submitted = false }
}
