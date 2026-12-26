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

/** Start a preview session. A link Prismic turns down is the link's fault, so it
 *  answers 4xx; an outage, a wrong repository name or a refused access token is
 *  the site's, and is rethrown so it stays a 500. */
export const GET: RequestHandler = async ({ fetch, request, cookies }) => {
  const client = createClient({ fetch });

  try {
    return await redirectToPreviewURL({
      client: {
        resolvePreviewURL: async (args) => {
          // As in $lib/page-load: @prismicio/client does not escape `\` in a query,
          // and no document id can hold one.
          if (/[\\\p{Cc}]/u.test(args.documentID ?? "")) error(404, "Previewed document not found");
          // Real ones are far shorter; past a few thousand characters Prismic's
          // front end refuses the request with a page that names no reason.
          if (`${args.previewToken ?? ""}${args.documentID ?? ""}`.length > 2000)
            error(400, BAD_LINK);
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
