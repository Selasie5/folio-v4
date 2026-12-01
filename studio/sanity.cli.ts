import { defineCliConfig } from "sanity/cli";

const projectId = process.env.SANITY_STUDIO_PROJECT_ID;
const dataset = process.env.SANITY_STUDIO_DATASET ?? "production";

if (!projectId) {
  throw new Error("Missing SANITY_STUDIO_PROJECT_ID in studio/.env");
}

export default defineCliConfig({ api: { projectId, dataset }, deployment: {
    appId: 'xni1sge5n2t58nrgyfgti05c',
  } });
