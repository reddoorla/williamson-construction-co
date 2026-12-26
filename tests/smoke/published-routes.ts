import { createClient } from "@prismicio/client";
import { isPlaceholderRepo, repositoryName, smokeRoutes, type SmokeRoute } from "./routes.ts";

// Every route the smoke suite loads: the committed manifest plus each project
// published right now, by the query the build's own `entries()` runs
// (src/routes/[[preview=preview]]/projects/[uid]/+page.server.ts). Written out,
// the uids made an editor's unpublish or rename a 404 on the next unrelated PR
// (#23). It is a file of its own so that ./routes.ts still loads offline, which
// scripts/placeholder-hatch.test.ts needs.
// The query runs while Playwright collects, which its own retries do not cover, so
// one dropped request would end the whole run: it gets three tries here.
async function publishedProjects(tries = 3) {
  try {
    return await createClient(repositoryName).getAllByType("project");
  } catch (error) {
    if (tries <= 1) throw error;
    await new Promise((done) => setTimeout(done, 1000));
    return publishedProjects(tries - 1);
  }
}

async function projectRoutes(): Promise<SmokeRoute[]> {
  if (isPlaceholderRepo) return [];
  const projects = await publishedProjects();
  // An empty list would drop every project test without a word.
  if (projects.length === 0) throw new Error(`no published project in "${repositoryName}"`);
  return projects.map(({ uid }) => ({
    path: `/projects/${uid}`,
    name: `project: ${uid}`,
    hydrationMarker: "footer",
  }));
}

export const publishedRoutes: SmokeRoute[] = [...smokeRoutes, ...(await projectRoutes())];
