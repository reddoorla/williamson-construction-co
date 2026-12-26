import { createClient } from "@prismicio/client";
import { isPlaceholderRepo, repositoryName, smokeRoutes, type SmokeRoute } from "./routes.ts";

// Every route the smoke suite loads: the committed manifest plus each project
// published right now, by the query the build's own `entries()` runs
// (src/routes/[[preview=preview]]/projects/[uid]/+page.server.ts). Written out,
// the uids made an editor's unpublish or rename a 404 on the next unrelated PR
// (#23). It is a file of its own so that ./routes.ts still loads offline, which
// scripts/placeholder-hatch.test.ts needs.
async function projectRoutes(): Promise<SmokeRoute[]> {
  if (isPlaceholderRepo) return [];
  const projects = await createClient(repositoryName).getAllByType("project");
  // An empty list would drop every project test without a word.
  if (projects.length === 0) throw new Error(`no published project in "${repositoryName}"`);
  return projects.map(({ uid }) => ({
    path: `/projects/${uid}`,
    name: `project: ${uid}`,
    hydrationMarker: "footer",
  }));
}

export const publishedRoutes: SmokeRoute[] = [...smokeRoutes, ...(await projectRoutes())];
