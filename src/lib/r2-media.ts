// The site's background videos, served from Reddoor's R2 bucket instead of
// Prismic's CDN (P1-119 E, 12-2026). Prismic meters this repository's CDN at
// 100 GB a month, and these files were most of it (80 GB by 11-20).
//
// The copies are byte-for-byte: `.github/workflows/r2-raw-copy.yml` uploaded each
// file under its Prismic file name and checked its sha256 on the public host.
// Mapping is by EXACT URL, so a file an editor uploads later, or any URL not in
// this list, still plays from Prismic: nothing breaks, it just is not on R2 yet.

export const R2_RAW_BASE = "https://media.reddoorla.com/williamson-construction-co/raw/";

const PRISMIC_FILE_BASE = "https://williamson-construction.cdn.prismic.io/williamson-construction/";

/** The Prismic file names copied to R2 (the 18 in play on `/`, `/about-us` and `/services` on 2026-12-15). */
export const R2_COPIED_FILES: readonly string[] = [
  "9gO0TXAj6oOi_9pn_wc-scan-1080.mp4",
  "LZ8LHeWvz0PJscct_wc-teacher-1080.mp4",
  "MdzHfEkrB2NaAqw3_wc-teacher-phone-720.mp4",
  "Rpeu83rCXCqfsXuu_wc-teacher-1080.webm",
  "Rsl_8dKDlgOaXLDz_wc-first-day-phone-720-v2.mp4",
  "TvLQw5G4u6jzxMiV_wc-scan-phone-720.mp4",
  "asQyRGCf2JNssgga_wc-scan-1080.webm",
  "cJJ8ZngB6UFifZmR_wc-doctor-phone-720.mp4",
  "d3W8gQ6FwBwGBYdj_wc-school-phone-720.mp4",
  "fSkG1oyl_M99lE8X_wc-school-1080.webm",
  "k2A5WhRfXzS1goVm_wc-doctor-1080.mp4",
  "lWM5Xde75kkUzoFG_wc-services-720.webm",
  "phNtqvqI9BXXgKlF_wc-services-720.mp4",
  "vnOy-CjCSsIfsUSi_wc-services-phone-720-v2.mp4",
  "wh72COeujh-exYn4_wc-first-day-1080.webm",
  "wytvB-THDnd1T44-_wc-doctor-1080.webm",
  "yiKYtvDqi9GC3AAn_wc-first-day-1080.mp4",
  "ztFsNlOTGfI262V3_wc-school-1080.mp4",
];

const R2_BY_PRISMIC_URL: ReadonlyMap<string, string> = new Map(
  R2_COPIED_FILES.map((name) => [PRISMIC_FILE_BASE + name, R2_RAW_BASE + name]),
);

/** The R2 copy of a Prismic media URL when one exists; otherwise the URL unchanged. */
export function servedMediaUrl(url: string | null): string | null {
  if (url === null) return null;
  return R2_BY_PRISMIC_URL.get(url) ?? url;
}
