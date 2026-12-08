const API_BASE_URL =
  process.env.API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "http://localhost:5000/api";

async function request(path, fallbackValue = null, options = {}) {
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      cache: options.noStore ? "no-store" : undefined,
      next: { revalidate: options.revalidate ?? 60 },
    });

    if (!response.ok) {
      if (response.status === 404) {
        return null;
      }

      console.error(`Storefront request failed for ${path} with status ${response.status}`);
      return fallbackValue;
    }

    return response.json();
  } catch (error) {
    console.error(`Storefront request crashed for ${path}:`, error);
    return fallbackValue;
  }
}

export async function fetchNavbar() {
  const data = await request("/navbar", { navbars: [] });
  return data?.navbars || [];
}

export async function fetchAllProducts() {
  const data = await request("/products?limit=24&variants=1", { products: [], pagination: {} });
  return { products: data?.products || [], pagination: data?.pagination || {} };
}

export async function fetchCategories() {
  const data = await request("/category", { categories: [] });
  return data?.categories || [];
}

export async function fetchCatalogueCategories() {
  const data = await request("/category/catalogue?summary=1", { categories: [] });
  return data?.categories || [];
}

export async function fetchCategoryProducts(categorySlug) {
  const data = await request(`/products/category/${categorySlug}`, { products: [] });
  return data?.products || [];
}

export async function fetchCategory(categorySlug) {
  const data = await request(`/category/${categorySlug}`);
  return data?.category || null;
}

export async function fetchProduct(productSlug) {
  // Product previews must reflect newly saved media immediately. Catalogue
  // lists can be cached, but detail pages should not serve an older gallery.
  const data = await request(`/products/${productSlug}`, null, {
    revalidate: 0,
    noStore: true,
  });
  return data?.product || null;
}

export function buildCategoryContext(navbars, categorySlug, categoryRecord) {
  for (const navbar of navbars) {
    for (const submenu of navbar.submenus || []) {
      for (const item of submenu.items || []) {
        if (item.slug === categorySlug) {
          return {
            title: categoryRecord?.name || item.name,
            slug: item.slug,
            description:
              categoryRecord?.description ||
              `Browse ${item.name} products under ${navbar.title}.`,
            parentTitle: navbar.title,
            parentSlug: navbar.slug,
            submenuTitle: categoryRecord?.submenuTitle || submenu.title,
            heroImage: categoryRecord?.heroImage || "",
            subcategories: (submenu.items || []).map((submenuItem) => ({
              name: submenuItem.name,
              slug: submenuItem.slug,
            })),
          };
        }
      }
    }
  }

  if (!categoryRecord) {
    return null;
  }

  return {
    title: categoryRecord.name,
    slug: categoryRecord.slug,
    description: categoryRecord.description || `Browse ${categoryRecord.name} products.`,
    parentTitle: "Products",
    parentSlug: categoryRecord.slug,
    submenuTitle: categoryRecord.name,
    heroImage: categoryRecord.imageUrl || "",
    subcategories: [],
  };
}
