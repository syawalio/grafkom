import { defineConfig } from "cypress";

const baseUrl = process.env.CYPRESS_BASE_URL ?? "http://localhost:3000";
const apiUrl = process.env.CYPRESS_API_URL ?? process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:8000";

export default defineConfig({
  e2e: {
    baseUrl,
    specPattern: "cypress/e2e/**/*.cy.{ts,tsx}",
    supportFile: "cypress/support/e2e.ts",
  },
  env: {
    apiUrl,
  },
  video: false,
  viewportWidth: 1440,
  viewportHeight: 900,
});
