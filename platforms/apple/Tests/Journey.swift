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
        state.confirm(online: false)
        precondition(state.pending && !state.submitted)
        state.reconnect()
        state.reconnect()
        precondition(!state.pending && state.submitted)
        state.reset()
        state.confirm(online: false)
        state.reset()
        state.reconnect()
        precondition(!state.pending && !state.submitted)
        print("Native journey passed")
    }
}
