"use client";

import ErrorScreen from "@/components/system/ErrorScreen";

export default function GlobalError({ error, reset }) {
  return (
    <html lang="en">
      <body>
        <ErrorScreen
          error={error}
          reset={reset}
          fullPage
          title="This page didn't load"
          message="Something interrupted the page while it was loading. Try again - if it keeps happening, reload the page."
        />
      </body>
    </html>
  );
}
