"use client";

import ErrorScreen from "@/components/system/ErrorScreen";

export default function CategoryError({ error, reset }) {
  return (
    <ErrorScreen
      error={error}
      reset={reset}
      title="This category didn't load"
      message="We couldn't load the products for this category. Try again - the rest of the site is still available."
    />
  );
}
