const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");

test("workspace deletion is owner-only and removes workspace database nodes", () => {
  const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");

  assert.match(app, /!isOwner \|\| selectedWorkspaceId === LEGACY_WORKSPACE_ID/);
  assert.match(app, /\[`workspaces\/\$\{workspaceId\}`\]: null/);
  assert.match(app, /\[`workspaceDirectory\/\$\{workspaceId\}`\]: null/);
  assert.match(html, /id="deleteWorkspaceButton"/);
});

test("food unit selector supports grams, pieces, and kilograms", () => {
  const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
  assert.match(app, /<option value="kg">kg<\/option>/);
  assert.match(app, /item\.unit === "kg"/);
});
