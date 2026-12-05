import { Suspense } from "react";
import StorefrontChrome from "@/components/store/StorefrontChrome";
import ProductCatalogClient from "@/components/store/ProductCatalogClient";
import { fetchAllProducts, fetchCategories, fetchNavbar } from "@/lib/storefront";

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const [products, categories, navbars] = await Promise.all([
    fetchAllProducts(),
    fetchCategories(),
    fetchNavbar(),
  ]);

  return (
    <StorefrontChrome>
      <Suspense fallback={null}>
        <ProductCatalogClient
          products={products.products}
          initialPagination={products.pagination}
          categories={categories}
          navbars={navbars}
          title="All Products"
          description="Discover laboratory glassware, instruments and essential supplies from Omsons."
        />
      </Suspense>
    </StorefrontChrome>
  );
}
