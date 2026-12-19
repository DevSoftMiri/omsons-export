"use client";

import { useEffect } from "react";

const RECOVERABLE_PATTERN =
  /loading chunk|loading css chunk|dynamically imported module|failed to fetch|chunkloaderror|unexpected token|connection closed/i;

const RELOAD_FLAG = "omsons:error-auto-reload";

export function isRecoverableLoadError(error) {
  if (!error) return false;
  if (error.name === "ChunkLoadError") return true;
  return RECOVERABLE_PATTERN.test(String(error.message || ""));
}

/**
 * Shared fallback for every error boundary in the app.
 *
 * A build deployed while a tab is open leaves that tab pointing at hashed
 * chunks that no longer exist. React surfaces that as a plain render error, so
 * we reload once - guarded by sessionStorage so a genuinely broken page can
 * never loop - and otherwise show a branded screen with the digest that
 * matches the server log line.
 */
export default function ErrorScreen({
  error,
  reset,
  title = "Something went wrong",
  message = "We could not finish loading this page.",
  fullPage = false,
}) {
  useEffect(() => {
    if (typeof window === "undefined") return;
    console.error("[omsons] render error", error);

    if (!isRecoverableLoadError(error)) return;

    let alreadyReloaded = false;
    try {
      alreadyReloaded = window.sessionStorage.getItem(RELOAD_FLAG) === "1";
      window.sessionStorage.setItem(RELOAD_FLAG, "1");
    } catch (_storageError) {
      // Private mode or blocked storage: skip the auto reload entirely rather
      // than risk an unguarded reload loop.
      return;
    }

    if (!alreadyReloaded) {
      window.location.reload();
    }
  }, [error]);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    // The page rendered successfully for long enough to be considered healthy,
    // so clear the guard and allow a future self-heal.
    const timer = window.setTimeout(() => {
      try {
        window.sessionStorage.removeItem(RELOAD_FLAG);
      } catch (_storageError) {
        /* ignore */
      }
    }, 10000);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div style={fullPage ? styles.fullPage : styles.section}>
      <div style={styles.card}>
        <h1 style={styles.title}>{title}</h1>
        <p style={styles.message}>{message}</p>
        <div style={styles.actions}>
          <button type="button" style={styles.primaryButton} onClick={() => reset?.()}>
            Try again
          </button>
          <button
            type="button"
            style={styles.secondaryButton}
            onClick={() => {
              if (typeof window !== "undefined") window.location.reload();
            }}
          >
            Reload page
          </button>
        </div>
        {error?.digest ? <p style={styles.digest}>Reference: {error.digest}</p> : null}
      </div>
    </div>
  );
}

const styles = {
  fullPage: {
    minHeight: "100vh",
    display: "grid",
    placeItems: "center",
    padding: "2rem",
    background: "#f8fafc",
    fontFamily:
      "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
  },
  section: {
    minHeight: "60vh",
    display: "grid",
    placeItems: "center",
    padding: "4rem 1.5rem",
  },
  card: {
    maxWidth: "32rem",
    textAlign: "center",
    display: "grid",
    gap: "1rem",
    justifyItems: "center",
  },
  title: {
    margin: 0,
    fontSize: "1.5rem",
    color: "#0f172a",
  },
  message: {
    margin: 0,
    color: "#475569",
    lineHeight: 1.6,
  },
  actions: {
    display: "flex",
    gap: "0.75rem",
    flexWrap: "wrap",
    justifyContent: "center",
  },
  primaryButton: {
    padding: "0.65rem 1.4rem",
    borderRadius: "999px",
    border: "none",
    background: "#1d4ed8",
    color: "#ffffff",
    fontWeight: 600,
    cursor: "pointer",
  },
  secondaryButton: {
    padding: "0.65rem 1.4rem",
    borderRadius: "999px",
    border: "1px solid #cbd5f5",
    background: "#ffffff",
    color: "#1d4ed8",
    fontWeight: 600,
    cursor: "pointer",
  },
  digest: {
    margin: 0,
    fontSize: "0.75rem",
    color: "#94a3b8",
  },
};
