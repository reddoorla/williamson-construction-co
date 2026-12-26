import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  ForbiddenError,
  NotFoundError,
  ParsingError,
  PreviewTokenExpiredError,
  PrismicError,
  RefExpiredError,
  RefNotFoundError,
  RepositoryNotFoundError,
} from "@prismicio/client";

const resolvePreviewURL = vi.hoisted(() =>
  vi.fn(
    async (args: { defaultURL: string; linkResolver?: (doc: unknown) => string | null }) =>
      args.linkResolver?.({ type: "project", uid: "torrance-high-school" }) ?? args.defaultURL,
  ),
);

vi.mock("$lib/prismicio", async () => {
  const actual = await vi.importActual<typeof import("$lib/prismicio")>("$lib/prismicio");
  return { ...actual, createClient: () => ({ resolvePreviewURL }) };
});

const { GET } = await import("./+server");

const URL_ = "https://example.prismic.io/api/v2/documents/search";
const cookies = { set: vi.fn() };
const get = (query: string) =>
  GET({
    fetch: globalThis.fetch,
    request: new Request(`https://example.com/api/preview?${query}`),
    cookies,
  } as never);

beforeEach(() => {
  resolvePreviewURL.mockClear();
  cookies.set.mockClear();
});

describe("GET /api/preview", () => {
  it("sends an editor to the previewed document's own route, not the home page", async () => {
    const cookies = { set: vi.fn() };
    const response = await GET({
      fetch: globalThis.fetch,
      request: new Request("https://example.com/api/preview?token=abc&documentId=X"),
      cookies,
    } as never);
    expect(response.status).toBe(307);
    expect(response.headers.get("Location")).toBe("/preview/projects/torrance-high-school");
    expect(cookies.set).toHaveBeenCalledWith("io.prismic.preview", "abc", expect.anything());
  });

  // What the live repository throws for each of these was probed on 2026-12-26:
  // an unknown document is a NotFoundError, an old preview link a
  // PreviewTokenExpiredError. Uncaught, each answered 500.
  it.each([
    [404, "an unknown document", new NotFoundError("No documents were returned", URL_, undefined)],
    [400, "an expired token", new PreviewTokenExpiredError("expired", URL_, {} as never)],
    [400, "an expired ref", new RefExpiredError("expired", URL_, {} as never)],
    [400, "an unknown ref", new RefNotFoundError("not found", URL_, {} as never)],
    [400, "a cut-off preview URL", new ParsingError("Invalid ref of preview", URL_, {} as never)],
  ])("answers %i for %s, and starts no preview session", async (status, _what, refusal) => {
    resolvePreviewURL.mockRejectedValueOnce(refusal);
    await expect(get("token=x&documentId=foo")).rejects.toMatchObject({ status });
    expect(cookies.set).not.toHaveBeenCalled();
  });

  it.each(["foo%5C", "foo%0A", "%00", "foo%22", "%E6%BC%A2", "x".repeat(9000)])(
    "answers 404 for documentId=%s without asking Prismic, which cannot parse it",
    async (id) => {
      await expect(get(`token=x&documentId=${id}`)).rejects.toMatchObject({ status: 404 });
      expect(resolvePreviewURL).not.toHaveBeenCalled();
    },
  );

  it.each(["%25", "100%25", "%E6%BC%A2", "a%20b", "x".repeat(9000)])(
    "answers 400 for token=%s without asking Prismic, which would fail on it",
    async (token) => {
      await expect(get(`token=${token}&documentId=foo`)).rejects.toMatchObject({ status: 400 });
      expect(resolvePreviewURL).not.toHaveBeenCalled();
    },
  );

  it.each([
    "https://example.prismic.io/previews/aO3-_x:aO4~y?websitePreviewId=aO5",
    "https://example.prismic.io/previews/a%3Ab%2Fc",
    "as0FPBcAADEAetrb~ZxY_-",
  ])("passes a real token on untouched: %s", async (token) => {
    const response = await get(`token=${encodeURIComponent(token)}&documentId=ar0oYxIAACcARR25`);
    expect(response.status).toBe(307);
    expect(resolvePreviewURL.mock.calls[0][0]).toMatchObject({ previewToken: token });
  });

  it.each([
    ["a wrong repository name", new RepositoryNotFoundError("no repo", URL_, undefined)],
    ["a refused access token", new ForbiddenError("no access", URL_, {} as never)],
    ["a query we built wrong", new ParsingError("bad query", URL_, {} as never)],
    ["a Prismic outage", new PrismicError("down", URL_, undefined)],
    ["a network failure", new TypeError("fetch failed")],
  ])("stays loud on %s: that is the site's fault, not the link's", async (_what, failure) => {
    resolvePreviewURL.mockRejectedValueOnce(failure);
    await expect(get("token=x&documentId=foo")).rejects.toBe(failure);
  });
});
