export const API_BASE_URL =
  process.env.API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "http://localhost:5000/api";

const REQUEST_TIMEOUT_MS = 8000;

export async function request(path, options = {}) {
  const { retries = 1, timeoutMs = REQUEST_TIMEOUT_MS, ...fetchOptions } = options;
  let lastError;

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(`${API_BASE_URL}${path}`, {
        ...fetchOptions,
        headers: {
          "Content-Type": "application/json",
          ...(fetchOptions.headers || {}),
        },
        signal: controller.signal,
        cache: fetchOptions.cache || "no-store",
      });

      if (!response.ok) {
        throw new Error(`API request failed (${response.status})`);
      }

      return response.json();
    } catch (error) {
      lastError = error;
      if (attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, 250));
      }
    } finally {
      clearTimeout(timeout);
    }
  }

  throw lastError;
}

export const api = {
  getNavbar: () => request("/navbar"),
  getProducts: () => request("/products"),
  getProductsByCategory: (slug) => request(`/products/category/${slug}`),
  getProductBySlug: (slug) => request(`/products/${slug}`),
  importProducts: (products, token) =>
    request("/products/import-json", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ products }),
    }),
};
