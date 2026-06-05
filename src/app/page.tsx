export default function HomePage() {
  return (
    <main
      id="main-content"
      style={{
        margin: "0 auto",
        maxWidth: "var(--token-space-3xl)",
        padding: "var(--token-space-xl)",
      }}
    >
      <h1 style={{ color: "var(--token-color-fg-default)" }}>[App Name]</h1>
      <p style={{ color: "var(--token-color-fg-muted)" }}>
        Template scaffold — customize copy and routes at M1.
      </p>
    </main>
  );
}
