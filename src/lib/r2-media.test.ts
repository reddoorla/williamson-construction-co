import { describe, expect, it } from "vitest";
import type { LinkField } from "@prismicio/client";

import { mediaUrl } from "$lib/links";
import { servedMediaUrl } from "$lib/r2-media";

// The 18 Prismic video URLs the live documents held on 2026-12-15 (the Prismic API
// and the pages' own markup agreed), written out here rather than derived from the
// module, so a file dropped from its list turns this red.
const CENSUS = [
  "https://williamson-construction.cdn.prismic.io/williamson-construction/9gO0TXAj6oOi_9pn_wc-scan-1080.mp4",
  "https://williamson-construction.cdn.prismic.io/williamson-construction/LZ8LHeWvz0PJscct_wc-teacher-1080.mp4",
  "https://williamson-construction.cdn.prismic.io/williamson-construction/MdzHfEkrB2NaAqw3_wc-teacher-phone-720.mp4",
  "https://williamson-construction.cdn.prismic.io/williamson-construction/Rpeu83rCXCqfsXuu_wc-teacher-1080.webm",
  "https://williamson-construction.cdn.prismic.io/williamson-construction/Rsl_8dKDlgOaXLDz_wc-first-day-phone-720-v2.mp4",
  "https://williamson-construction.cdn.prismic.io/williamson-construction/TvLQw5G4u6jzxMiV_wc-scan-phone-720.mp4",
  "https://williamson-construction.cdn.prismic.io/williamson-construction/asQyRGCf2JNssgga_wc-scan-1080.webm",
  "https://williamson-construction.cdn.prismic.io/williamson-construction/cJJ8ZngB6UFifZmR_wc-doctor-phone-720.mp4",
  "https://williamson-construction.cdn.prismic.io/williamson-construction/d3W8gQ6FwBwGBYdj_wc-school-phone-720.mp4",
  "https://williamson-construction.cdn.prismic.io/williamson-construction/fSkG1oyl_M99lE8X_wc-school-1080.webm",
  "https://williamson-construction.cdn.prismic.io/williamson-construction/k2A5WhRfXzS1goVm_wc-doctor-1080.mp4",
  "https://williamson-construction.cdn.prismic.io/williamson-construction/lWM5Xde75kkUzoFG_wc-services-720.webm",
  "https://williamson-construction.cdn.prismic.io/williamson-construction/phNtqvqI9BXXgKlF_wc-services-720.mp4",
  "https://williamson-construction.cdn.prismic.io/williamson-construction/vnOy-CjCSsIfsUSi_wc-services-phone-720-v2.mp4",
  "https://williamson-construction.cdn.prismic.io/williamson-construction/wh72COeujh-exYn4_wc-first-day-1080.webm",
  "https://williamson-construction.cdn.prismic.io/williamson-construction/wytvB-THDnd1T44-_wc-doctor-1080.webm",
  "https://williamson-construction.cdn.prismic.io/williamson-construction/yiKYtvDqi9GC3AAn_wc-first-day-1080.mp4",
  "https://williamson-construction.cdn.prismic.io/williamson-construction/ztFsNlOTGfI262V3_wc-school-1080.mp4",
];

const R2 = "https://media.reddoorla.com/williamson-construction-co/raw/";

/** A filled link-to-media field, the shape PageHero and VideoBand read. */
const mediaField = (url: string) =>
  ({
    link_type: "Media",
    kind: "file",
    id: "x",
    url,
    name: "x",
    size: "1",
  }) as unknown as LinkField;

describe("background videos are served from R2", () => {
  it("maps every one of the 18 census URLs to its same-named R2 copy, through mediaUrl", () => {
    expect(CENSUS).toHaveLength(18);
    for (const url of CENSUS) {
      const name = url.slice(url.lastIndexOf("/") + 1);
      expect(mediaUrl(mediaField(url))).toBe(R2 + name);
    }
  });

  it("leaves a URL with no R2 copy on Prismic, so a new upload still plays", () => {
    const fresh =
      "https://williamson-construction.cdn.prismic.io/williamson-construction/NEW_wc-new-1080.mp4";
    expect(mediaUrl(mediaField(fresh))).toBe(fresh);
  });

  it("maps by exact URL: a copied file name on another host is not rewritten", () => {
    const elsewhere =
      "https://prismic-io.s3.amazonaws.com/williamson-construction/9gO0TXAj6oOi_9pn_wc-scan-1080.mp4";
    expect(servedMediaUrl(elsewhere)).toBe(elsewhere);
    const query = `${CENSUS[0]}?x=1`;
    expect(servedMediaUrl(query)).toBe(query);
  });

  it("passes an empty field through as null", () => {
    expect(servedMediaUrl(null)).toBeNull();
    expect(mediaUrl(null)).toBeNull();
  });
});
