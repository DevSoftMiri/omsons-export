/**
 * The header menu comes from the printed workbook, whose item names do not
 * always match the category slugs stored in the database. These are the ones
 * where a real category exists under a different slug; without the alias the
 * link resolves to a slug the API returns 404 for.
 *
 * Menu entries that have no category at all (Syringe Filters and the rest of
 * the Filters & Membrane group) are deliberately absent: they are meant to be
 * created in the admin panel, not aliased to something else.
 */
export const CATEGORY_SLUG_ALIASES = {
  "wine-beer-hydrometers": "wine-and-beer-hydrometers",
  "specific-gravity-glass-hydrometers-general-purpose": "specific-gravity-glass-hydrometers",
  "glass-thermometers-general-purpose": "glass-thermometers",
  "closed-cup-thermometers-cct": "closed-cup-thermometers",
  "maximum-minimum-thermometers": "maximum-and-minimum-thermometers",
  "hygrometers-wet-dry-bulb": "hygrometers",
};

export function applyCategorySlugAlias(slug) {
  return CATEGORY_SLUG_ALIASES[slug] || slug;
}
