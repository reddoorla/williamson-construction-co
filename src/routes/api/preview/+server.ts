import { error } from "@sveltejs/kit";
import {
  NotFoundError,
  ParsingError,
  PreviewTokenExpiredError,
  RefExpiredError,
  RefNotFoundError,
  RepositoryNotFoundError,
} from "@prismicio/client";
import { redirectToPreviewURL } from "@prismicio/svelte/kit";
import { createClient, linkResolver } from "$lib/prismicio";
import type { RequestHandler } from "./$types";

const BAD_LINK = "This preview link has expired or is not valid. Open a new preview from Prismic.";

// Prismic answers some strings that are neither of these with an error that reads
// as its own fault: a 500 for a `%` that is left over after decoding (it decodes
// twice), a 414 past about 4,000 encoded characters. An id is base64url; a token
// is a ref or a preview URL, and 500 of these are at most 2,500 once encoded.
const DOCUMENT_ID = /^[\w-]{0,200}$/;
const TOKEN = /^(?:[!-$&-~]|%(?!25)[0-9a-f]{2}){0,500}$/i;

/** Start a preview session. A link Prismic turns down is the link's fault, so it
 *  answers 4xx; an outage, a wrong repository name or a refused access token is
 *  the site's, and is rethrown so it stays a 500. */
export const GET: RequestHandler = async ({ fetch, request, cookies }) => {
  const client = createClient({ fetch });

  try {
    return await redirectToPreviewURL({
      client: {
        resolvePreviewURL: async (args) => {
          const { documentID = "", previewToken = "" } = args;
          if (!DOCUMENT_ID.test(documentID)) error(404, "Previewed document not found");
          if (!TOKEN.test(previewToken)) error(400, BAD_LINK);
          return client.resolvePreviewURL({ ...args, linkResolver });
        },
      },
      request,
      cookies,
    });
  } catch (err) {
    if (
      err instanceof PreviewTokenExpiredError ||
      err instanceof RefExpiredError ||
      err instanceof RefNotFoundError ||
      // A token shaped like a URL that is no preview of this repository.
      (err instanceof ParsingError && /invalid ref/i.test(err.message))
    )
      error(400, BAD_LINK);
    // RepositoryNotFoundError extends NotFoundError but means "wrong repository name".
    if (err instanceof NotFoundError && !(err instanceof RepositoryNotFoundError))
      error(404, "Previewed document not found");
    throw err;
  }
};
