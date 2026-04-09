/**
 * Mantine v7 Select/Autocomplete reject duplicate option values.
 * Use this for API-driven labels (e.g. two products named the same).
 */
export function uniqueOptionStrings(items) {
  return [
    ...new Set(
      (items ?? []).filter((x) => x != null && String(x).trim() !== "")
    ),
  ];
}
