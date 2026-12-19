import { Suspense } from "react";
import StorefrontChrome from "@/components/store/StorefrontChrome";
import ProductCatalogClient from "@/components/store/ProductCatalogClient";
import { fetchCategories, fetchCategory, fetchNavbar } from "@/lib/storefront";

// Category pages are read-only catalogue views. Caching the render for a
// minute makes a category switch serve from cache instead of waiting on three
// API calls; admin edits still appear within the window.
export const revalidate = 60;

export default async function CategoryPage({ params }) {
  const { categorySlug } = await params;
  const [selectedCategory, categories, navbars] = await Promise.all([
    fetchCategory(categorySlug),
    fetchCategories(),
    fetchNavbar(),
  ]);

  if (!selectedCategory) {
    return <main className="p-12 text-slate-500">Category not found.</main>;
  }

  const products = selectedCategory.products || [];

  return (
    <StorefrontChrome navbars={navbars} categories={categories}>
      <Suspense fallback={null}>
        <ProductCatalogClient
          key={categorySlug}
          products={products}
          categories={categories}
          navbars={navbars}
          title={selectedCategory.name}
          description={
            selectedCategory.description ||
            `Browse ${selectedCategory.name} products from the backend catalogue.`
          }
          activeCategorySlug={selectedCategory.slug}
        />
      </Suspense>
    </StorefrontChrome>
  );
}
