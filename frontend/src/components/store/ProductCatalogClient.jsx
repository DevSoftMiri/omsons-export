"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { appRoutes } from "@/lib/routes";
import ProductCard from "./ProductCard";
import CategoryIntro from "./CategoryIntro";
import { getOptimizedImageUrl } from "@/lib/image-url";
import styles from "./ProductCatalogClient.module.css";
import { getCategoryDescription } from "@/lib/categoryDescriptions";
import { getNavbarPreviewData, omsonsNavbarPreset } from "@/lib/navbarPreset";

const PAGE_SIZE_OPTIONS = [16, 24, 32, 48, 64];
const MAX_COMPARISON_PRODUCTS = 4;
const COMPARISON_CATEGORY_SLUG = "filters-membrane";
const MAIN_CATEGORIES = ["Lab Glassware", "Lab Instruments", "Filters & Membrane", "Hydrometers", "Metalware", "Plasticware", "Rubberware", "Thermometers"];
const MAIN_CATEGORY_HINTS = {
  "lab-glassware": ["beakers", "bottles", "burettes", "columns", "condensers", "cylinders", "desiccator", "dishes", "distillation", "boiling-flasks", "volumetric-flasks", "funnels", "pipettes", "accessories", "viscometers", "adapters"],
  "lab-instruments": ["kjeldahl-digestion-units", "hotplates", "hotplate-with-magnetic-stirrer", "heating-mantles", "heating-mantles-with-stirrer", "vortex-mixer", "glassware-dryer"],
  "filters-membrane": ["syringe-filters", "double-layered-syringe-filters", "capsule-filter", "membrane-disc-filter", "filter-funnel-manifolds", "micro-filter-funnel", "cartridge-filters", "canisters", "thimbles"],
  hydrometers: ["petroleum-measurement", "wine-beer-hydrometers", "ethanol-kits", "battery-hydrometers", "density-hydrometers", "specific-gravity-glass-hydrometers-general-purpose", "baume-glass-hydrometers", "twaddle-glass-hydrometers", "brix-glass-hydrometers", "soil-glass-hydrometers", "sikes-glass-hydrometers", "glass-alcoholometers", "lactometer", "urinometers", "brass-baume-hydrometers"],
  metalware: ["burette-clamps", "laboratory-jacks", "retort-clamps", "bossheads", "rectangular-stands", "retort-rings", "tripod-stands", "spatulas", "burners", "tongs", "forceps", "test-tube-holder"],
  plasticware: ["beakers", "measuring-cylinders", "burettes", "volumetric-flasks", "measuring-jugs", "aspirator-bottles", "dropping-bottles", "carboys", "reagent-bottles", "wash-bottles", "desiccators", "conical-flasks", "separating-funnels", "sample-container-bottle", "funnels", "cryo-vials", "laboratory-trays", "petri-dishes", "spatula", "forceps", "pipette-stands", "test-tube-stands", "stoppers", "screw-caps", "pipette-pumps"],
  rubberware: ["pipette-bulbs", "safety-rings", "flask-stands", "sleeves", "tubings", "filtration-cones", "turnover-flange-septa", "corks-stoppers"],
  thermometers: ["petroleum-glass-thermometers", "glass-thermometers-general-purpose", "minus-range-glass-thermometers", "precision-glass-thermometers", "ip-astm-glass-thermometers", "cold-chain-vaccine-thermometers", "hygrometers-wet-dry-bulb", "maximum-minimum-thermometers", "room-thermometers", "closed-cup-thermometers-cct", "soil-thermometers", "whirling-hygrometers", "sample-container-bottle"],
};
const FILTER_ALIASES = {
  category: ["category", "category name"],
  form: ["form", "shape", "type", "product type"],
  capacity: ["capacity", "capacity ml", "capacity (ml)", "capacity (l)", "volume"],
  material: ["material", "construction material"],
  standard: ["standard", "standards", "iso", "astm", "ip", "usp"],
  class: ["class", "grade", "accuracy class"],
  sterility: ["sterility", "sterile", "sterilization", "sterilisation"],
  "pack quantity": ["pack unit", "pack quantity", "packunit", "pack", "quantity"],
  dimensions: ["dimensions", "dimension", "size"],
  length: ["length", "length mm", "overall length", "height", "approx height"],
  diameter: ["diameter", "disc diameter", "outer diameter", "inner diameter"],
  temperature: ["temperature", "temperature range", "max temperature", "maximum temperature"],
  power: ["power", "power rating", "power rating w", "input power"],
  voltage: ["voltage", "voltage v"],
  speed: ["speed", "speed range", "max speed", "stirring speed", "rpm"],
  timer: ["timer", "timer range"],
};

function parseBannerCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    if (character === '"' && text[index + 1] === '"' && quoted) {
      cell += '"';
      index += 1;
    } else if (character === '"') quoted = !quoted;
    else if (character === "," && !quoted) { row.push(cell); cell = ""; }
    else if ((character === "\n" || character === "\r") && !quoted) {
      if (character === "\r" && text[index + 1] === "\n") index += 1;
      row.push(cell); rows.push(row); row = []; cell = "";
    } else cell += character;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const headers = rows.shift() || [];
  return rows.map((values) => Object.fromEntries(headers.map((header, index) => [header, values[index] || ""])));
}

function renderBannerLead(text) {
  const value = String(text || "");
  const match = value.match(/^(.*?)(\s+(?:for|with|that|during|designed|used|graduated)\b.*)$/i);
  if (!match) {
    const opening = value.match(/^(\S+)(\s+.*)$/);
    return opening ? <><span className={styles.heroLeadAccent}>{opening[1]}</span>{opening[2]}</> : value;
  }
  return <><span className={styles.heroLeadAccent}>{match[1]}</span>{match[2]}</>;
}

export default function ProductCatalogClient({
  products: initialProducts = [],
  categories = [],
  navbars = [],
  title = "All Products",
  description = "",
  activeCategorySlug = "all",
  showComparison = true,
  comparisonCategorySlug = COMPARISON_CATEGORY_SLUG,
  initialPagination = {},
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const defaultCategory = activeCategorySlug || "all";
  const isCategoryPage = defaultCategory !== "all";
  const initialQuery = searchParams.get("search") || "";
  const initialSearchType = normalizeSearchType(searchParams.get("searchType"));
  const initialCategory = isCategoryPage
    ? defaultCategory
    : searchParams.get("category") || defaultCategory;
  const initialMainCategory = searchParams.get("mainCategory") || (MAIN_CATEGORIES.some((name) => slugifyCategory(name) === activeCategorySlug) ? activeCategorySlug : "");
  const initialPage = normalizePageParam(searchParams.get("page"));
  const initialLimit = normalizeLimitParam(searchParams.get("limit"));

  const [products, setProducts] = useState(initialProducts);
  const [query, setQuery] = useState(initialQuery);
  const [searchType, setSearchType] = useState(initialSearchType);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedMainCategory, setSelectedMainCategory] = useState(initialMainCategory);
  const [page, setPage] = useState(initialPage);
  const [itemsPerPage, setItemsPerPage] = useState(initialLimit);
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);
  const [mobileDrawerMode, setMobileDrawerMode] = useState("categories");
  const [showDifferencesOnly, setShowDifferencesOnly] = useState(false);
  const [activeFilters, setActiveFilters] = useState({});
  const [expandedMainCategories, setExpandedMainCategories] = useState({});
  const [openFilterGroup, setOpenFilterGroup] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isFilterSticky, setIsFilterSticky] = useState(false);
  const [nextCursor, setNextCursor] = useState(initialPagination.nextCursor || null);
  const [totalProducts, setTotalProducts] = useState(Number(initialPagination.total) || initialProducts.length);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [bannerCopy, setBannerCopy] = useState([]);
  const hasHydratedCatalogue = useRef(!initialPagination.nextCursor);
  const sidebarRef = useRef(null);
  const filterBarRef = useRef(null);

  useEffect(() => {
    if (selectedMainCategory) {
      setExpandedMainCategories((current) => current[selectedMainCategory] ? current : { ...current, [selectedMainCategory]: true });
      requestAnimationFrame(() => {
        const selectedButton = sidebarRef.current?.querySelector(`[data-category-slug="${selectedMainCategory}"]`);
        selectedButton?.scrollIntoView({ block: "center", behavior: "smooth" });
      });
    }
  }, [selectedMainCategory]);

  useEffect(() => {
    const updateFilterSticky = () => {
      const top = filterBarRef.current?.getBoundingClientRect().top;
      setIsFilterSticky(top != null && top <= 90);
    };
    updateFilterSticky();
    window.addEventListener("scroll", updateFilterSticky, { passive: true });
    window.addEventListener("resize", updateFilterSticky);
    return () => {
      window.removeEventListener("scroll", updateFilterSticky);
      window.removeEventListener("resize", updateFilterSticky);
    };
  }, []);

  useEffect(() => {
    fetch("/omsons_category_banner_copy.csv")
      .then((response) => (response.ok ? response.text() : ""))
      .then((text) => setBannerCopy(text ? parseBannerCsv(text) : []))
      .catch(() => setBannerCopy([]));
  }, []);

  async function loadMoreProducts() {
    if (!nextCursor || isLoadingMore) return;
    setIsLoadingMore(true);
    try {
      const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000/api";
      const response = await fetch(`${apiBase}/products?limit=24&cursor=${encodeURIComponent(nextCursor)}`);
      if (!response.ok) throw new Error("Unable to load more products");
      const data = await response.json();
      setNextCursor(data.pagination?.nextCursor || null);
      setTotalProducts(Number(data.pagination?.total) || totalProducts);
      // Keep existing order and avoid duplicate cards if a request is retried.
      setProducts((current) => {
        const existing = new Set(current.map((product) => product.slug));
        return [...current, ...(data.products || []).filter((product) => !existing.has(product.slug))];
      });
    } catch (error) {
      console.error("Unable to load more products:", error);
    } finally {
      setIsLoadingMore(false);
    }
  }

  useEffect(() => {
    // The first render stays small, but client-side search/filtering must work
    // against the complete catalogue rather than only the first API chunk.
    const needsCompleteCatalogue = Boolean(nextCursor);
    if (!needsCompleteCatalogue || hasHydratedCatalogue.current || !nextCursor) return undefined;

    let cancelled = false;
    const controller = new AbortController();
    const hydrateCatalogue = async () => {
      setIsLoadingMore(true);
      try {
        // One cached request for the whole catalogue. This used to walk the
        // cursor-paginated endpoint ~16 times in sequence, which cost tens of
        // seconds before search and filters became usable.
        const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000/api";
        let loaded = [];
        const response = await fetch(`${apiBase}/products/catalogue-index`, { signal: controller.signal });

        if (response.ok) {
          loaded = (await response.json()).products || [];
        } else if (response.status === 404) {
          // Backend not yet on the build that serves the single-request index
          // (for example during a deploy): walk the paginated endpoint instead.
          let cursor = nextCursor;
          while (cursor && !cancelled) {
            const page = await fetch(`${apiBase}/products?limit=48&variants=1&cursor=${encodeURIComponent(cursor)}`, { signal: controller.signal });
            if (!page.ok) throw new Error("Unable to load catalogue filters");
            const pageData = await page.json();
            loaded.push(...(pageData.products || []));
            cursor = pageData.pagination?.nextCursor || null;
          }
        } else {
          throw new Error("Unable to load catalogue filters");
        }
        if (!cancelled) {
          setProducts((current) => {
            const existing = new Set(current.map((product) => product.slug));
            return [...current, ...loaded.filter((product) => !existing.has(product.slug))];
          });
          setNextCursor(null);
          hasHydratedCatalogue.current = true;
        }
      } catch (error) {
        if (error.name === "AbortError") return;
        console.error("Unable to load catalogue filters:", error);
      } finally {
        if (!cancelled) setIsLoadingMore(false);
      }
    };

    hydrateCatalogue();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [defaultCategory, nextCursor]);

  useEffect(() => {
    if (!openFilterGroup && !isSearchOpen) return undefined;

    const closeOnOutsideClick = (event) => {
      if (!filterBarRef.current?.contains(event.target)) {
        setOpenFilterGroup("");
        setIsSearchOpen(false);
      }
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") {
        setOpenFilterGroup("");
        setIsSearchOpen(false);
      }
    };

    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [openFilterGroup, isSearchOpen]);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [pathname]);

  useEffect(() => {
    const sidebar = sidebarRef.current;
    if (!sidebar) return undefined;

    const storageKey = "omsons:catalog-sidebar-scroll";
    const savedScrollTop = window.sessionStorage.getItem(storageKey);
    if (savedScrollTop) {
      requestAnimationFrame(() => {
        sidebar.scrollTop = Number(savedScrollTop) || 0;
      });
    }

    const rememberScroll = () => {
      window.sessionStorage.setItem(storageKey, String(sidebar.scrollTop));
    };

    sidebar.addEventListener("scroll", rememberScroll, { passive: true });
    return () => sidebar.removeEventListener("scroll", rememberScroll);
  }, [pathname]);

  const categoryOptions = useMemo(() => {
    const counts = products.reduce((map, product) => {
      const slug = product.category?.slug || "uncategorized";
      map.set(slug, (map.get(slug) || 0) + 1);
      return map;
    }, new Map());

    const normalized = categories
      .map((category) => ({
        slug: category.slug,
        label: ["adaptors", "adapters"].includes(String(category.slug || "").toLowerCase())
          ? "Adaptors"
          : category.name,
        count: Math.max(counts.get(category.slug) || 0, Number(category.productCount) || 0),
      }))
      .filter((category) => !(["adapters", "desiccator", "hydrometer"].includes(category.slug) && category.count === 0))
      .sort((left, right) => left.label.localeCompare(right.label));

    return [{ slug: "all", label: "All Products", count: products.length }, ...normalized];
  }, [categories, products]);

  const categoryTree = useMemo(() => buildHeaderCategoryTree(getNavbarPreviewData(omsonsNavbarPreset), products, categoryOptions, selectedCategory), [products, categoryOptions, selectedCategory]);
  const availableProducts = useMemo(
    () => selectedCategory === "all" ? products : products.filter((product) => product.category?.slug === selectedCategory),
    [products, selectedCategory]
  );
  const filterGroups = useMemo(
    () => buildFilterGroups(availableProducts, !isCategoryPage),
    [availableProducts, isCategoryPage]
  );

  useEffect(() => {
    const openMatchingCategory = (event) => {
      const requestedSlug = String(event.detail?.slug || "");
      const group = categoryTree.find((item) => item.slug === requestedSlug);
      if (!group) return;
      setExpandedMainCategories((current) => ({ ...current, [group.slug]: true }));
    };
    window.addEventListener("omsons:header-category-open", openMatchingCategory);
    return () => window.removeEventListener("omsons:header-category-open", openMatchingCategory);
  }, [categoryTree]);

  useEffect(() => {
    setActiveFilters((current) => {
      const validKeys = new Set(filterGroups.map((group) => group.key));
      const next = Object.fromEntries(Object.entries(current).filter(([key, values]) => validKeys.has(key) && values?.length));
      return Object.keys(next).length === Object.keys(current).length ? current : next;
    });
  }, [filterGroups]);

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (selectedMainCategory) {
      const mainGroup = categoryTree.find((group) => group.slug === selectedMainCategory);
      const childSlugs = new Set((mainGroup?.children || []).map((category) => category.slug));
      const parentLabel = normalizeCategoryName(mainGroup?.label || selectedMainCategory.replace(/-/g, " "));
      const parentMatches = result.filter((product) => normalizeCategoryName(product.parentCategory) === parentLabel).length;
      result = result.filter((product) => {
        const productParent = normalizeCategoryName(product.parentCategory);
        return parentMatches ? productParent === parentLabel : childSlugs.has(product.category?.slug);
      });
    } else if (selectedCategory !== "all") {
      result = result.filter((product) => product.category?.slug === selectedCategory);
    }

    result = result.filter((product) => Object.entries(activeFilters).every(([key, values]) => {
      if (!values?.length) return true;
      return getProductFilterValues(product, key, FILTER_ALIASES[key] || [key]).some((value) => values.includes(value));
    }));

    if (query.trim()) {
      const normalizedQuery = query.trim().toLowerCase();
      result = result.filter((product) => {
        const productFields = [
          product.name,
          product.slug,
          product.description,
          ...(product.bulletPoints || []),
          ...(product.technicalTags || []),
          ...(product.rows || []).flatMap((row) => Object.values(row.values || {})),
        ];
        const haystacks = searchType === "categories"
          ? [product.category?.name]
          : searchType === "products"
            ? productFields
            : [...productFields, product.category?.name];

        return haystacks.some((value) =>
          String(value || "").toLowerCase().includes(normalizedQuery)
        );
      });
    }

    return result;
  }, [products, query, searchType, selectedCategory, selectedMainCategory, activeFilters, categoryTree]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / itemsPerPage));
  const safePage = Math.min(page, totalPages);
  const pagedProducts = filteredProducts.slice(
    (safePage - 1) * itemsPerPage,
    safePage * itemsPerPage
  );
  const showComparisonPanel =
    showComparison && selectedCategory === comparisonCategorySlug;
  const comparisonModel = useMemo(
    () => (showComparisonPanel ? buildComparisonModel(filteredProducts) : null),
    [filteredProducts, showComparisonPanel]
  );
  const comparisonRows = useMemo(() => {
    if (!comparisonModel) {
      return [];
    }

    return showDifferencesOnly
      ? comparisonModel.rows.filter((row) => row.isDifferent)
      : comparisonModel.rows;
  }, [comparisonModel, showDifferencesOnly]);

  useEffect(() => {
    const params = new URLSearchParams();

    if (query.trim()) {
      params.set("search", query.trim());
    }

    if (searchType !== "all") {
      params.set("searchType", searchType);
    }

    if (selectedCategory !== defaultCategory) {
      params.set("category", selectedCategory);
    }

    if (selectedMainCategory) {
      params.set("mainCategory", selectedMainCategory);
    }

    if (safePage > 1) {
      params.set("page", String(safePage));
    }

    if (itemsPerPage !== PAGE_SIZE_OPTIONS[0]) {
      params.set("limit", String(itemsPerPage));
    }

    const nextQuery = params.toString();
    const currentQuery = searchParams.toString();

    if (nextQuery !== currentQuery) {
      router.replace(`${pathname}${nextQuery ? `?${nextQuery}` : ""}`, {
        scroll: false,
      });
    }
  }, [
    router,
    pathname,
    searchParams,
    query,
    searchType,
    selectedCategory,
    safePage,
    defaultCategory,
    selectedMainCategory,
    itemsPerPage,
  ]);

  function handleCategory(slug) {
    resetPageScroll();

    if (isCategoryPage) {
      setIsFilterDrawerOpen(false);
      const destination = slug === "all" ? appRoutes.products : appRoutes.category(slug);
      const params = new URLSearchParams();

      if (query.trim()) {
        params.set("search", query.trim());
      }

      if (searchType !== "all") {
        params.set("searchType", searchType);
      }

      const queryString = params.toString();
      startTransition(() => {
        router.push(`${destination}${queryString ? `?${queryString}` : ""}`, { scroll: true });
      });
      return;
    }

    startTransition(() => {
      setSelectedMainCategory("");
      setSelectedCategory(slug);
      setPage(1);
      setIsFilterDrawerOpen(false);
    });
  }

  function handleMainCategory(group) {
    if (isCategoryPage) {
      if (typeof window !== "undefined" && window.matchMedia("(max-width: 900px)").matches) {
        setExpandedMainCategories((current) => ({ ...current, [group.slug]: !current[group.slug] }));
        return;
      }
      setIsFilterDrawerOpen(false);
      router.push(`${appRoutes.products}?mainCategory=${encodeURIComponent(group.slug)}`, { scroll: true });
      return;
    }

    const isMobile = typeof window !== "undefined" && window.matchMedia("(max-width: 900px)").matches;
    startTransition(() => {
      setSelectedMainCategory(group.slug);
      setSelectedCategory("all");
      setPage(1);
      setActiveFilters({});
      if (!isMobile) setIsFilterDrawerOpen(false);
    });
    setExpandedMainCategories((current) => ({ ...current, [group.slug]: !current[group.slug] }));
  }

  function resetPageScroll() {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }

  function handleQuery(event) {
    const value = event.target.value;
    // Keep typing responsive; only the URL synchronization is non-urgent.
    setQuery(value);
    setPage(1);
  }

  function handleItemsPerPageChange(event) {
    const nextLimit = normalizeLimitParam(event.target.value);

    startTransition(() => {
      setItemsPerPage(nextLimit);
      setPage(1);
    });
  }

  function resetFilters() {
    startTransition(() => {
      setQuery("");
      setSearchType("all");
      setSelectedMainCategory("");
      setSelectedCategory(defaultCategory);
      setPage(1);
      setItemsPerPage(PAGE_SIZE_OPTIONS[0]);
      setShowDifferencesOnly(false);
      setActiveFilters({});
      setIsFilterDrawerOpen(false);
    });
  }

  const activeCategoryLabel =
    categoryTree.find((group) => group.slug === selectedMainCategory)?.label ||
    categoryOptions.find((item) => item.slug === selectedCategory)?.label || title;
  const displayedTitle = selectedMainCategory || selectedCategory !== "all" ? activeCategoryLabel : title;
  const selectedCategoryRecord = categoryOptions.find((item) => item.slug === selectedCategory);
  const selectedParentSlug = selectedCategoryRecord ? slugifyCategory(inferMainCategory(selectedCategoryRecord.slug, selectedCategoryRecord.label)) : "";
  const selectedHydrometerChild = /hydrometer/i.test(displayedTitle) && selectedCategory !== "hydrometers";
  const activeBanner = useMemo(() => {
    const normalize = (value) => normalizeCategoryName(value).replace(/&/g, "and");
    const titleMatch = normalize(displayedTitle);
    return bannerCopy.find((item) => normalize(item["Banner Title"]) === titleMatch)
      || bannerCopy.find((item) => !item.Subcategory && normalize(item["Main Category"]) === titleMatch)
      || null;
  }, [bannerCopy, displayedTitle]);
  const bannerDetails = activeBanner
    ? [1, 2, 3, 4].map((index) => ({
        label: activeBanner[`Detail ${index} Label`],
        value: activeBanner[`Detail ${index} Value`],
      })).filter((item) => item.label && item.value)
    : [];
  const startIndex = filteredProducts.length ? (safePage - 1) * itemsPerPage + 1 : 0;
  const endIndex = filteredProducts.length
    ? Math.min(safePage * itemsPerPage, filteredProducts.length)
    : 0;

  if (activeCategorySlug === "filters-membrane") {
    return (
      <div className={styles.page}>
        <section className={styles.hero}>
          <div className={styles.heroContent}>
            <p className={styles.eyebrow}>Product Catalogue</p>
            <h1 className={styles.title}>Filters &amp; Membrane</h1>
          </div>
        </section>

        <section className={styles.underDevelopment} aria-labelledby="filters-development-title">
          <span className={styles.underDevelopmentBadge}>Coming soon</span>
          <h2 id="filters-development-title">Website under development</h2>
          <p>Our Filters &amp; Membrane product catalogue is currently being prepared. Please check back soon.</p>
          <Link href={appRoutes.home} className={styles.underDevelopmentAction}>Back to home</Link>
        </section>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <CategoryIntro
        label={activeBanner?.["Main Category"] || "Product Catalogue"}
        title={displayedTitle}
        heading={renderBannerLead(activeBanner?.["Lead Description"] || getCategoryDescription(displayedTitle) || description || `${filteredProducts.length.toLocaleString()} products available.`)}
        description={activeBanner?.["Supporting Description"] || description}
        facts={bannerDetails}
      />

      <section className={styles.layout}>
        <div className={styles.sidebarColumn}>
          <aside
            ref={sidebarRef}
            className={`${styles.sidebar} ${isFilterDrawerOpen ? styles.sidebarOpen : ""} ${mobileDrawerMode === "filters" ? styles.sidebarModeFilters : styles.sidebarModeCategories}`}
            aria-label="Product filters"
          >
            <div className={styles.sidebarHeader}>
              <div className={styles.sidebarCategoryHeading}>
                <h2 className={styles.groupTitle}>Categories</h2>
                <span className={styles.groupCount}>{categoryOptions.filter((item) => item.slug !== "all").length}</span>
              </div>
              <button
                type="button"
                className={styles.sidebarClose}
                onClick={() => setIsFilterDrawerOpen(false)}
              >
                Close
              </button>
            </div>

            <div className={`${styles.group} ${styles.categoryPanel}`}>
              <div className={styles.categoryScroller}>
                {categoryTree.map((group) => <div key={group.slug} className={styles.categoryBranch}>
                  {group.slug === "all" ? <button type="button" className={`${styles.mainCategoryButton} ${selectedCategory === "all" ? styles.mainCategoryActive : ""}`} onClick={() => handleCategory("all")}><span>{group.label}</span><span className={styles.count}>{group.count}</span></button> : <>
                  <div data-category-slug={group.slug} className={`${styles.mainCategoryButton} ${group.active || selectedMainCategory === group.slug || selectedParentSlug === group.slug || (selectedHydrometerChild && group.slug === "hydrometers") ? styles.mainCategoryActive : ""}`}>
                    <button type="button" className={styles.mainCategoryName} onClick={() => handleMainCategory(group)}>{group.label}</button>
                    <button
                      type="button"
                      className={styles.expandIcon}
                      aria-label={`${expandedMainCategories[group.slug] ? "Collapse" : "Expand"} ${group.label}`}
                      onClick={() => handleMainCategory(group)}
                    >
                      {((expandedMainCategories[group.slug] !== undefined ? expandedMainCategories[group.slug] : (selectedMainCategory === group.slug || group.active || selectedParentSlug === group.slug || (selectedHydrometerChild && group.slug === "hydrometers")))) ? "−" : "+"}
                    </button>
                  </div>
                  {(expandedMainCategories[group.slug] !== undefined ? expandedMainCategories[group.slug] : (selectedMainCategory === group.slug || group.active || selectedParentSlug === group.slug || (selectedHydrometerChild && group.slug === "hydrometers"))) ? <div className={styles.subcategoryList}>
                    {group.children.map((category) => <button key={category.slug} type="button" className={`${styles.subcategoryButton} ${category.slug === selectedCategory ? styles.subcategoryActive : ""}`} onClick={() => handleCategory(category.slug)}><span>{category.label}</span><span>{category.count}</span></button>)}
                    <button type="button" className={styles.viewAllButton} onClick={() => setExpandedMainCategories((current) => ({ ...current, [group.slug]: false }))}>View less</button>
                  </div> : null}
                  </>}
                </div>)}
              </div>
            </div>

            <div className={styles.mobileFilterPanel}>
              <h2 className={styles.mobileFilterTitle}>Product Filters</h2>
              {filterGroups.length ? filterGroups.map((group) => (
                <div key={`mobile-${group.key}`} className={styles.mobileFilterGroup}>
                  <h3>{group.label}</h3>
                  {group.options.map((option) => (
                    <label key={`mobile-${group.key}-${option.value}`} className={styles.filterOption}>
                      <input
                        type="checkbox"
                        checked={activeFilters[group.key]?.includes(option.value) || false}
                        onChange={() => setActiveFilters((current) => {
                          const next = new Set(current[group.key] || []);
                          next.has(option.value) ? next.delete(option.value) : next.add(option.value);
                          return { ...current, [group.key]: [...next] };
                        })}
                      />
                      <span suppressHydrationWarning>{option.label}</span>
                      <small>{option.count}</small>
                    </label>
                  ))}
                </div>
              )) : <p className={styles.mobileFilterEmpty}>No filters are available for these products yet.</p>}
            </div>

          </aside>
        </div>

        {isFilterDrawerOpen ? (
          <button
            type="button"
            className={styles.sidebarBackdrop}
            aria-label="Close filters"
            onClick={() => setIsFilterDrawerOpen(false)}
          />
        ) : null}

        <div className={styles.results}>
          <div ref={filterBarRef} className={`${styles.filterBar} ${isFilterSticky ? styles.filterBarSticky : ""}`}>
            <span className={styles.filterBarTitle}>Filters</span>
            <button type="button" className={styles.mobileFilterButton} onClick={() => { setMobileDrawerMode("filters"); setIsFilterDrawerOpen(true); }}>Filters</button>
            <button type="button" className={styles.mobileFilterButton} onClick={() => { setMobileDrawerMode("categories"); setIsFilterDrawerOpen(true); }}>Categories</button>
            <button type="button" className={styles.clearFilters} onClick={() => { setActiveFilters({}); setQuery(""); setIsSearchOpen(false); setOpenFilterGroup(""); }}>Clear all</button>
            {filterGroups.map((group) => <div key={group.key} className={styles.filterDropdown}>
              <button type="button" className={`${styles.filterDropdownButton} ${activeFilters[group.key]?.length ? styles.filterDropdownActive : ""}`} onClick={() => { setIsSearchOpen(false); setOpenFilterGroup((current) => current === group.key ? "" : group.key); }}>{group.label}<span className={styles.filterChevron} aria-hidden="true" /></button>
              {openFilterGroup === group.key ? <div className={styles.filterDropdownMenu}>{group.options.map((option) => <label key={option.value} className={styles.filterOption}><input type="checkbox" checked={activeFilters[group.key]?.includes(option.value) || false} onChange={() => setActiveFilters((current) => { const next = new Set(current[group.key] || []); next.has(option.value) ? next.delete(option.value) : next.add(option.value); return { ...current, [group.key]: [...next] }; })} /><span suppressHydrationWarning>{option.label}</span><small>{option.count}</small></label>)}</div> : null}
            </div>)}
            <div className={styles.searchControl}>
              <button type="button" className={`${styles.searchButton} ${query ? styles.searchButtonActive : ""}`} aria-expanded={isSearchOpen} onClick={() => { setOpenFilterGroup(""); setIsSearchOpen((current) => !current); }}>
                <span className={styles.searchIcon} aria-hidden="true" />
                <span>Search</span>
                {query ? <span className={styles.searchBadge}>1</span> : null}
                <span className={`${styles.filterChevron} ${isSearchOpen ? styles.searchChevronOpen : ""}`} aria-hidden="true" />
              </button>
              {isSearchOpen ? <div className={styles.searchPopover}>
                <label className={styles.searchLabel} htmlFor="catalogue-search">Search catalogue</label>
                <div className={styles.searchInputWrap}>
                  <span className={styles.searchIcon} aria-hidden="true" />
                  <input id="catalogue-search" className={styles.filterSearch} autoFocus value={query} onChange={handleQuery} placeholder="Catalogue number or product name" />
                  {query ? <button type="button" className={styles.searchClearButton} onClick={() => setQuery("")} aria-label="Clear search">×</button> : null}
                </div>
                <p className={styles.searchHint}>Search by product name, catalogue number, or specification.</p>
              </div> : null}
            </div>
          </div>
          {showComparisonPanel ? (
            <section className={styles.comparisonCard} aria-label="Product comparison">
            <div className={styles.comparisonHeader}>
              <div>
                <p className={styles.comparisonEyebrow}>Comparison</p>
                <h2 className={styles.comparisonTitle}>Similar Products</h2>
                <p className={styles.comparisonDescription}>
                  Compare the products in your current filter set. The Difference button hides
                  matching rows so only the changes stay visible.
                </p>
              </div>

              <div className={styles.comparisonActions}>
                {comparisonModel ? (
                  <span className={styles.comparisonBadge}>
                    {comparisonModel.products.length} products
                  </span>
                ) : null}
                <button
                  type="button"
                  className={`${styles.differenceButton} ${
                    showDifferencesOnly ? styles.differenceButtonActive : ""
                  }`}
                  onClick={() => setShowDifferencesOnly((current) => !current)}
                  disabled={!comparisonModel || !comparisonModel.hasDifferences}
                  aria-pressed={showDifferencesOnly}
                >
                  Difference
                </button>
              </div>
            </div>

            {comparisonModel ? (
              comparisonRows.length ? (
                <>
                  <div className={styles.comparisonTableWrap}>
                    <table className={styles.comparisonTable}>
                      <thead>
                        <tr>
                          <th scope="col">Specification</th>
                          {comparisonModel.products.map((product) => (
                            <th key={product._id} scope="col" className={styles.comparisonProductHead}>
                              <div className={styles.comparisonProductCard}>
                                <img
                                  src={getOptimizedImageUrl(getProductCardImage(product), 240)}
                                  alt={product.name}
                                  className={styles.comparisonProductImage}
                                />
                                <div className={styles.comparisonProductText}>
                                  <span className={styles.comparisonProductName}>{product.name}</span>
                                  <span className={styles.comparisonProductMeta}>
                                    {product.category?.name || "Product"}
                                  </span>
                                </div>
                              </div>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {comparisonRows.map((row) => (
                          <tr
                            key={row.label}
                            className={row.isDifferent ? styles.comparisonRowDifferent : ""}
                          >
                            <th scope="row">{row.label}</th>
                            {row.values.map((value, index) => (
                              <td key={`${row.label}-${index}`}>{value || "—"}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {comparisonModel.truncated ? (
                    <p className={styles.comparisonFootnote}>
                      Showing the first {MAX_COMPARISON_PRODUCTS} comparable products from the
                      current filter set.
                    </p>
                  ) : null}
                </>
              ) : (
                <div className={styles.comparisonEmpty}>
                  {showDifferencesOnly
                    ? "No differing rows were found for this comparison set."
                    : "No comparison rows are available yet."}
                </div>
              )
            ) : (
              <div className={styles.comparisonEmpty}>
                Add at least two products with the same table structure to compare them here.
              </div>
            )}
            </section>
          ) : null}

          <div className={styles.resultsBar}>
            <div className={styles.resultsSummary}>
              <strong>{selectedCategory === "all" && !selectedMainCategory && !query.trim() && !Object.keys(activeFilters).length
                ? totalProducts.toLocaleString()
                : filteredProducts.length.toLocaleString()}</strong>
              <span>
                products
                {filteredProducts.length ? ` - Showing ${startIndex}-${endIndex}` : ""}
              </span>
            </div>

            <div className={styles.resultsControls}>
              <div className={styles.loadingState} aria-live="polite">
                {isPending ? (
                  <>
                    <span className={styles.loadingSpinner} aria-hidden="true" />
                    <span>Updating catalogue...</span>
                  </>
                ) : null}
              </div>
              <label className={styles.limitControl}>
                <span>Products per page</span>
                <select
                  className={styles.limitSelect}
                  value={itemsPerPage}
                  onChange={handleItemsPerPageChange}
                >
                  {PAGE_SIZE_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          {pagedProducts.length ? (
            <div className={styles.grid}>
              {pagedProducts.map((product, index) => (
                <ProductCard key={product.slug} product={product} />
              ))}
            </div>
          ) : (
            <div className={styles.empty}>
              <div className={styles.emptyIcon}>0</div>
              <h3>No products match the current filters.</h3>
              <p>Try clearing the search, selecting another category, or resetting the filters.</p>
              <button type="button" className={styles.emptyAction} onClick={resetFilters}>
                Reset Filters
              </button>
            </div>
          )}

          {totalPages > 1 ? (
            <div className={styles.pagination}>
              <button
                className={styles.pageBtn}
                disabled={safePage === 1}
                onClick={() =>
                  startTransition(() => {
                    setPage(safePage - 1);
                  })
                }
              >
                Prev
              </button>
              <div className={styles.pageInfo}>
                <strong>{safePage}</strong>
                <span>{`of ${totalPages}`}</span>
              </div>
              <button
                className={styles.pageBtn}
                disabled={safePage === totalPages}
                onClick={() =>
                  startTransition(() => {
                    setPage(safePage + 1);
                  })
                }
              >
                Next
              </button>
            </div>
          ) : null}
          {nextCursor ? (
            <div className={styles.pagination}>
              <button type="button" className={styles.pageBtn} onClick={loadMoreProducts} disabled={isLoadingMore}>
                {isLoadingMore ? "Loading products…" : "Load more products"}
              </button>
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}

function normalizeSearchType(value) {
  return ["all", "products", "categories"].includes(value) ? value : "all";
}

function slugifyCategory(value) {
  return String(value || "").toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function buildHeaderCategoryTree(navbars, products, categories, selectedCategory) {
  const categoryMap = new Map(categories.filter((item) => item.slug !== "all").map((item) => [normalizeCategoryName(item.label), item]));
  const categoryForHeaderItem = (item) => {
    const target = normalizeCategoryName(item.name);
    const exact = categoryMap.get(target);
    if (exact) return exact;
    const aliases = {
      "lab glassware": ["laboratory glassware"],
      "filters and membrane": ["filters and membranes", "filter and membrane"],
      "glassware dryer": ["glassware dryer 20 position thermo dry fusion series"],
      "syringe filters sterile non sterile": ["syringe filters"],
      "double layered syringe filters sterile non sterile": ["double layered syringe filters"],
      "membrane disc filter sterile non sterile": ["membrane disc filter"],
    };
    for (const alias of aliases[target] || []) {
      const match = categoryMap.get(alias);
      if (match) return match;
    }
    return [...categoryMap.values()].find((category) => {
      const label = normalizeCategoryName(category.label);
      return label.startsWith(`${target} `) || target.startsWith(`${label} `);
    }) || null;
  };
  const productsByCategory = new Map();
  const parentByCategory = new Map();
  products.forEach((product) => {
    const slug = product.category?.slug;
    if (slug) {
      productsByCategory.set(slug, (productsByCategory.get(slug) || 0) + 1);
      if (product.parentCategory) parentByCategory.set(slug, product.parentCategory);
    }
  });
  const groups = (navbars || []).filter((navbar) => normalizeCategoryName(navbar.title) !== "sinteredware").map((navbar) => {
    const children = (navbar.submenus || []).flatMap((submenu) => submenu.items || []).map((item) => {
      const category = categoryForHeaderItem(item);
      return category && category.count > 0 ? category : null;
    }).filter((item, index, list) => item && list.findIndex((candidate) => candidate.slug === item.slug) === index);
    return {
      slug: navbar.slug || normalizeCategoryName(navbar.title).replace(/\s+/g, "-"),
      label: navbar.title,
      count: children.reduce((total, item) => total + Math.max(productsByCategory.get(item.slug) || 0, item.count || 0), 0),
      children,
      active: children.some((item) => item.slug === selectedCategory),
    };
  });
  const parentGroupAliases = {
    filtration: "filters and membrane",
    "filters membrane": "filters and membrane",
    "filters and membranes": "filters and membrane",
    "laboratory instruments": "lab instruments",
    "laboratory glassware": "lab glassware",
  };
  const assigned = new Set(groups.flatMap((group) => group.children.map((category) => category.slug)));
  for (const category of categories) {
    if (category.slug === "all" || !category.count || assigned.has(category.slug)) continue;
    const rawParent = parentByCategory.get(category.slug) || inferMainCategory(category.slug, category.label);
    const parent = parentGroupAliases[normalizeCategoryName(rawParent)] || rawParent;
    const group = groups.find((item) => {
      const groupName = normalizeCategoryName(item.label);
      const parentName = normalizeCategoryName(parent);
      return groupName === parentName || groupName.includes(parentName) || parentName.includes(groupName);
    });
    if (!group) continue;
    group.children.push(category);
    group.count += category.count;
    group.active ||= category.slug === selectedCategory;
  }

  // Keep every configured main category visible even when a navbar child
  // label does not exactly match the database category label.
  for (const mainLabel of MAIN_CATEGORIES) {
    const mainName = normalizeCategoryName(mainLabel);
    const childSlugs = new Set(
      products
        .filter((product) => normalizeCategoryName(product.parentCategory) === mainName)
        .map((product) => product.category?.slug)
        .filter(Boolean)
    );
    const children = categories.filter((category) => childSlugs.has(category.slug));
    const existing = groups.find((group) => normalizeCategoryName(group.label) === mainName);
    if (existing) {
      const known = new Set(existing.children.map((child) => child.slug));
      children.forEach((child) => {
        if (!known.has(child.slug)) existing.children.push(child);
      });
      existing.count = products.filter((product) => childSlugs.has(product.category?.slug)).length;
      existing.active ||= existing.children.some((child) => child.slug === selectedCategory);
    } else {
      groups.push({
        slug: mainLabel.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        label: mainLabel,
        count: products.filter((product) => childSlugs.has(product.category?.slug)).length,
        children,
        active: children.some((child) => child.slug === selectedCategory),
      });
    }
  }

  const totalCatalogueCount = categories.filter((item) => item.slug !== "all").reduce((total, item) => total + (Number(item.count) || 0), 0);
  return [{ slug: "all", label: "All Products", count: totalCatalogueCount || products.length, children: [], active: selectedCategory === "all" }, ...groups];
}

function normalizeCategoryName(value) {
  return String(value || "").toLowerCase().replace(/&/g, "and").replace(/adapters/g, "adaptors").replace(/[^a-z0-9]+/g, " ").trim();
}

function buildCategoryTree(products, categories, selectedCategory) {
  const children = new Map(categories.filter((item) => item.slug !== "all").map((item) => [item.slug, item]));
  const groups = new Map();
  products.forEach((product) => {
    const child = children.get(product.category?.slug);
    if (!child) return;
    const parentLabel = product.parentCategory || product.category?.parentCategory || inferMainCategory(child.slug, child.label);
    const parentSlug = parentLabel.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    if (!groups.has(parentSlug)) groups.set(parentSlug, { slug: parentSlug, label: parentLabel, count: 0, children: [] });
    const group = groups.get(parentSlug);
    group.count += 1;
    if (!group.children.some((item) => item.slug === child.slug)) group.children.push(child);
  });
  children.forEach((child) => {
    if (!child.count || [...groups.values()].some((group) => group.children.some((item) => item.slug === child.slug))) return;
    const fallbackLabel = inferMainCategory(child.slug, child.label);
    const fallbackSlug = fallbackLabel.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    if (!groups.has(fallbackSlug)) groups.set(fallbackSlug, { slug: fallbackSlug, label: fallbackLabel, count: 0, children: [] });
    const group = groups.get(fallbackSlug);
    group.count += child.count;
    group.children.push(child);
  });
  return [...groups.values()].map((group) => ({ ...group, active: group.children.some((item) => item.slug === selectedCategory) })).sort((a, b) => MAIN_CATEGORIES.indexOf(a.label) - MAIN_CATEGORIES.indexOf(b.label));
}

function inferMainCategory(slug, label) {
  const normalized = String(slug || label || "").toLowerCase();
  const match = Object.entries(MAIN_CATEGORY_HINTS).find(([, hints]) => hints.includes(normalized));
  return match ? MAIN_CATEGORIES.find((name) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-") === match[0]) || match[0] : label;
}

function buildFilterGroups(products, includeCategory = true) {
  const fields = Object.entries(FILTER_ALIASES)
    .filter(([key]) => includeCategory || key !== "category")
    .map(([key, names]) => [key, key.replace(/\b\w/g, (letter) => letter.toUpperCase()), names]);
  const hiddenColumns = new Set([
    "cat no", "cat. no.", "catalogue number", "catalogue no", "catalogue series",
    "pack quantity", "pack unit",
  ]);
  const dynamicColumns = [...new Set(products.flatMap((product) => product.tableColumns || []))]
    .map((column) => {
      const label = String(column || "").trim();
      const normalized = normalizeFilterKey(label);
      const matchingField = fields.find(([, , aliases]) => aliases.some((alias) => normalizeFilterKey(alias) === normalized));
      return matchingField || [normalized, label, [label]];
    })
    .filter(([key]) => !hiddenColumns.has(key));
  fields.push(...dynamicColumns.filter(([key]) => !fields.some(([fieldKey]) => fieldKey === key)));
  const groups = fields.map(([key, label, aliases]) => {
    const counts = new Map();
    products.forEach((product) => {
      const values = getProductFilterValues(product, key, aliases);
      [...new Set(values.map(normalizeFilterValue).filter(Boolean))].forEach((value) => {
        const existing = counts.get(value.key);
        counts.set(value.key, { label: existing?.label || value.label, count: (existing?.count || 0) + 1 });
      });
    });
    const optionLimit = key === "category" ? 40 : 12;
      return { key, label: formatFilterLabel(label), options: [...counts.entries()].sort(([, left], [, right]) => left.label.localeCompare(right.label, undefined, { numeric: true })).slice(0, optionLimit).map(([value, item]) => ({ value, label: item.label, count: item.count })) };
  }).filter((group) => group.options.length > 0);

  // Keep the horizontal bar focused on the fields buyers use most often.
  // Remaining technical columns stay available through product details.
  const context = products.map((product) => `${product.parentCategory || ""} ${product.subcategory || ""} ${product.category?.name || ""}`).join(" ").toLowerCase();
  const priority = context.includes("hydrometer")
    ? ["category", "capacity", "form", "standard", "class", "material", "length"]
    : context.includes("thermometer")
      ? ["category", "temperature", "standard", "class", "material", "length"]
      : context.includes("instrument") || context.includes("dryer") || context.includes("hotplate") || context.includes("stirrer")
        ? ["category", "temperature", "power", "voltage", "speed", "timer"]
        : ["category", "capacity", "form", "material", "standard", "class", "sterility", "pack quantity", "dimensions", "length", "diameter"];
  return groups
    .sort((left, right) => {
      const leftIndex = priority.indexOf(left.key);
      const rightIndex = priority.indexOf(right.key);
      return (leftIndex < 0 ? 100 : leftIndex) - (rightIndex < 0 ? 100 : rightIndex) || left.label.localeCompare(right.label);
    })
    .slice(0, 6);
}

function normalizeFilterKey(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[._-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function formatFilterLabel(label) {
  return String(label)
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function normalizeFilterValue(value) {
  const label = String(value || "")
    .trim()
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ");
  return {
    key: label.toLowerCase(),
    label: label.replace(/\b\w/g, (letter) => letter.toUpperCase()),
  };
}

function getProductFilterValues(product, key, aliases = [key]) {
  if (key === "category") {
    return [product.category?.name].map((value) => normalizeFilterValue(value).key).filter(Boolean);
  }
  const normalizedAliases = aliases.map((alias) => String(alias).toLowerCase().replace(/[^a-z0-9]+/g, "").trim());
  const values = [product[key], ...(product.rows || []).flatMap((row) => Object.entries(row.values || {}).filter(([column]) => normalizedAliases.includes(column.toLowerCase().replace(/[^a-z0-9]+/g, ""))).map(([, value]) => value))];
  return [...new Set(values.map((value) => normalizeFilterValue(value).key).filter(Boolean))];
}

function normalizePageParam(value) {
  const parsed = Number.parseInt(String(value || ""), 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
}

function normalizeLimitParam(value) {
  const parsed = Number.parseInt(String(value || ""), 10);
  return PAGE_SIZE_OPTIONS.includes(parsed) ? parsed : PAGE_SIZE_OPTIONS[0];
}

function buildComparisonModel(products) {
  const groups = new Map();

  products.forEach((product) => {
    const columns = normalizeColumns(product.tableColumns || product.category?.tableColumns || []);
    const primaryRow = getPrimaryComparisonRow(product.rows || [], columns);

    if (!columns.length || !primaryRow) {
      return;
    }

    const key = columns.join("||");
    const group = groups.get(key) || {
      key,
      columns,
      products: [],
    };

    group.products.push({
      ...product,
      primaryRow,
    });
    groups.set(key, group);
  });

  let bestGroup = null;

  for (const group of groups.values()) {
    if (!bestGroup || group.products.length > bestGroup.products.length) {
      bestGroup = group;
    }
  }

  if (!bestGroup || bestGroup.products.length < 2) {
    return null;
  }

  const comparisonProducts = bestGroup.products.slice(0, MAX_COMPARISON_PRODUCTS);
  const rows = bestGroup.columns.map((label) => {
    const values = comparisonProducts.map((product) =>
      normalizeComparisonValue(product.primaryRow?.values?.[label])
    );

    return {
      label,
      values,
      isDifferent: hasComparisonDifference(values),
    };
  });

  return {
    key: bestGroup.key,
    columns: bestGroup.columns,
    products: comparisonProducts,
    rows,
    hasDifferences: rows.some((row) => row.isDifferent),
    truncated: bestGroup.products.length > MAX_COMPARISON_PRODUCTS,
  };
}

function getPrimaryComparisonRow(rows, columns) {
  if (!Array.isArray(rows) || !rows.length) {
    return null;
  }

  const filledRow = rows.find((row) =>
    columns.some((column) => String(row?.values?.[column] || "").trim())
  );

  return filledRow || rows[0] || null;
}

function normalizeColumns(columns) {
  return Array.isArray(columns)
    ? [...new Set(columns.map((column) => String(column || "").trim()).filter(Boolean))]
    : [];
}

function normalizeComparisonValue(value) {
  return String(value || "").trim();
}

function hasComparisonDifference(values) {
  const normalizedValues = values.map((value) => String(value || "").trim());
  return new Set(normalizedValues).size > 1;
}

function getProductCardImage(product) {
  const galleryImages = Array.isArray(product.galleryImages)
    ? product.galleryImages.filter((image) => String(image || "").trim())
    : [];

  return product.imageUrl || galleryImages[0] || "/omsons-germany-logo.png";
}
