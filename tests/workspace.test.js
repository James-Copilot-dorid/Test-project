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

test("signup reuses an existing email and initializes only the personal workspace", () => {
  const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
  assert.match(app, /auth\/email-already-in-use/);
  assert.doesNotMatch(app, /updates\[`workspaces\/\$\\{workspaceId\}`\] = \{ createdAt/);
  assert.match(app, /updates\[`workspaces\/\$\{workspaceId\}\/feedingSchedule`\] = makeSchedules\(\)/);
  assert.doesNotMatch(app, /feedingSchedule: makeSchedules\(\).*feedingSchedule/);
});

test("signup flow defers background workspace initialization", () => {
  const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
  assert.match(app, /if \(isOwner \|\| isSignUpMode \|\| !user\?\.uid \|\| !databaseSdkApi\?\.get\) return/);
});

test("missing directory resets a stale sub-admin workspace to blank", () => {
  const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
  assert.match(app, /workspaceWasDeleted = !directory \|\| typeof directory !== "object"/);
  assert.match(app, /localStorage\.removeItem\(workspaceScheduleCacheKey\(user\.uid\)\)/);
  assert.match(app, /workspaces\/\$\{user\.uid\}\/feedingSchedule/);
});

test("schedule listeners wait for auth and workspace initialization", () => {
  const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
  assert.match(app, /databaseReady && authStateResolved/);
  assert.match(app, /if \(user && isSignUpMode\)[\s\S]*?return;/);
  assert.doesNotMatch(app.slice(app.indexOf("async function connectFirebase")), /attachScheduleListener\(\);/);
});

test("sub-admin login repairs invalid workspace schedules and blocks listener on failure", () => {
  const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
  assert.match(app, /!isValidSchedules\(workspace\.feedingSchedule\)/);
  assert.match(app, /return false;[\s\S]*Could not initialize the signed-in user's feeding plan/);
  assert.match(app, /if \(!initialized\)[\s\S]*?workspaceConnectionError[\s\S]*?return;/);
});
