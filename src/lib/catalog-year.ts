export const catalogYears = Array.from({ length: new Date().getUTCFullYear() - 1873 }, (_, index) => new Date().getUTCFullYear() - index);

export function catalogYear(value: unknown) {
  if (typeof value !== "string" || !/^\d{4}$/.test(value)) return undefined;
  const year = Number(value);
  return catalogYears.includes(year) ? year : undefined;
}
