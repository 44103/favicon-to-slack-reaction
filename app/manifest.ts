import type { ManifestV3Export } from '@crxjs/vite-plugin';
import packageJson from "./package.json";

const manifest: ManifestV3Export = {
  manifest_version: 3,
  name: "Favicon to Slack Reaction",
  description: "Convert any website's favicon into a PNG file optimized for Slack reactions.",
  version: packageJson.version,
  action: { default_popup: "src/popup/index.html" },
  permissions: ["tabs", "favicon"],
};

export default manifest;
