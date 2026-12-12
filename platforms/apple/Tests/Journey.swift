@main
struct Journey {
    static func main() {
        var state = Feedback()
        precondition(!state.submitted)
        state.confirm()
        state.confirm()
        precondition(state.submitted)
        state.reset()
        precondition(!state.submitted)
        print("Native journey passed")
    }
}
