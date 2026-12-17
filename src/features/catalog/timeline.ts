/**
 * Time on the catalog's axis, counted in whole months (`year * 12 + month`,
 * UTC). Used by the Astro page (catalog numbers, durations) and by the
 * arrangement (clip positions), so both agree.
 */
export const monthOf = (date: Date) =>
  date.getUTCFullYear() * 12 + date.getUTCMonth();

export type Span = {
  /** First month. */
  start: number;
  /** Month after the last one. A running entry ends after the current month. */
  end: number;
  running: boolean;
};

export function spanOf(
  startDate: Date,
  endDate: Date | undefined,
  now: Date,
): Span {
  return {
    start: monthOf(startDate),
    end: monthOf(endDate ?? now) + 1,
    running: !endDate,
  };
}

/** Every calendar year the span touches: `2021 – 2023` → `[2021, 2022, 2023]`. */
export function yearsOf(span: Span): number[] {
  const first = Math.floor(span.start / 12);
  const last = Math.floor((span.end - 1) / 12);
  return Array.from({ length: last - first + 1 }, (_, i) => first + i);
}

/** `2021 – 2023`, `2024` within one year, `2025 – now` while running. */
export function formatYearRange(span: Span) {
  const startYear = Math.floor(span.start / 12);
  // `end` is the month after the last one.
  const endYear = Math.floor((span.end - 1) / 12);
  if (span.running) return `${startYear} – now`;
  return startYear === endYear ? `${startYear}` : `${startYear} – ${endYear}`;
}

/** `43` → `3:07`: years and months, like a track's minutes and seconds. */
export const formatDuration = (months: number) =>
  `${Math.floor(months / 12)}:${String(months % 12).padStart(2, "0")}`;

/** `43` → `P3Y7M`, for `<time datetime>`. */
export const isoDuration = (months: number) =>
  `P${Math.floor(months / 12)}Y${months % 12}M`;

/** Catalog numbers in release order: the oldest entry is `TR-001`. */
export const catalogNumber = (index: number) =>
  `TR-${String(index + 1).padStart(3, "0")}`;
