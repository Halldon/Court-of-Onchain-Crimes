"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          minHeight: "100vh",
          margin: 0,
          background: "#060a0f",
          color: "#f7f2e8",
          fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif",
        }}
      >
        <main style={{ margin: "0 auto", maxWidth: 760, padding: 32 }}>
          <p style={{ color: "#f6b936", fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase" }}>
            Court recess
          </p>
          <h1 style={{ fontSize: 42, lineHeight: 1, margin: "12px 0" }}>The docket jammed.</h1>
          <p style={{ color: "#c3cfca", lineHeight: 1.6 }}>
            Wallet Court hit an unexpected rendering error. The error boundary is intentionally local so production
            builds do not fall back to a Pages Router document wrapper.
          </p>
          {error.digest ? <p style={{ color: "#a8b3b8", fontFamily: "monospace" }}>Digest: {error.digest}</p> : null}
          <button
            onClick={reset}
            style={{
              marginTop: 20,
              border: "1px solid rgba(246, 185, 54, 0.55)",
              borderRadius: 7,
              background: "#2d223c",
              color: "#f7f2e8",
              cursor: "pointer",
              fontWeight: 800,
              padding: "12px 16px",
            }}
          >
            Retry hearing
          </button>
        </main>
      </body>
    </html>
  );
}
