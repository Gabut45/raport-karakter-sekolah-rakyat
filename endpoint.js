// <stdin>
import { __wrapSdkCall, initRuntime } from "./__zite-runtime__.js";

// ../../node_modules/zitejs/dist/esm/internal/sdkCall.js
var SDK_NOT_INITIALIZED_MESSAGE = "Zite SDK runtime not initialized. Endpoints must run inside the Zite worker.";
function getSdkCall() {
  const fn = globalThis.__wrapSdkCall;
  if (!fn) {
    throw new Error(SDK_NOT_INITIALIZED_MESSAGE);
  }
  return fn;
}

// ../../node_modules/zitejs/dist/esm/internal/reservedIds.js
var RESERVED_INTEGRATION_IDS = {
  connections: "__connections__",
  meta: "__meta__",
  pdf: "__pdf__",
  schedules: "__schedules__"
};

// ../../node_modules/zitejs/dist/esm/integrations/client.js
var INTEGRATIONS_SDK_INTEGRATION_ID = RESERVED_INTEGRATION_IDS.connections;
var INTEGRATIONS_CLASS_NAME = "Connections";
function createIntegrationsClient() {
  return {
    get(name) {
      return getSdkCall()(INTEGRATIONS_SDK_INTEGRATION_ID, INTEGRATIONS_CLASS_NAME, "get", { name });
    }
  };
}

// .zite/integrations/index.ts
var integrations = createIntegrationsClient();

// <stdin>
import fs from "node:fs";
import path from "node:path";
globalThis.__wrapSdkCall = __wrapSdkCall;
initRuntime();
async function execute() {
  const { accessToken } = await integrations.get("github");
  const gh = async (url, init = {}) => {
    const r = await fetch(`https://api.github.com${url}`, { ...init, headers: { Authorization: `Bearer ${accessToken}`, Accept: "application/vnd.github+json", "Content-Type": "application/json" } });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(`${r.status} ${url}: ${JSON.stringify(j).slice(0, 300)}`);
    return j;
  };
  const me = await gh("/user");
  const name = "raport-karakter-sekolah-rakyat";
  let repo;
  try {
    repo = await gh(`/repos/${me.login}/${name}`);
  } catch {
    repo = await gh("/user/repos", { method: "POST", body: JSON.stringify({ name, private: false, auto_init: true, description: "Raport Perkembangan Karakter - Sekolah Rakyat" }) });
  }
  const root = process.cwd();
  const skip = /* @__PURE__ */ new Set(["node_modules", ".zite", "dist", ".git", ".tanstack", ".output"]);
  const files = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (skip.has(e.name)) continue;
      const p = path.join(d, e.name);
      e.isDirectory() ? walk(p) : files.push(p);
    }
  };
  walk(root);
  const branch = repo.default_branch || "main";
  const ref = await gh(`/repos/${me.login}/${name}/git/ref/heads/${branch}`);
  const base = await gh(`/repos/${me.login}/${name}/git/commits/${ref.object.sha}`);
  const tree = [];
  for (const f of files) {
    const blob = await gh(`/repos/${me.login}/${name}/git/blobs`, { method: "POST", body: JSON.stringify({ content: fs.readFileSync(f).toString("base64"), encoding: "base64" }) });
    tree.push({ path: path.relative(root, f).split(path.sep).join("/"), mode: "100644", type: "blob", sha: blob.sha });
  }
  const t = await gh(`/repos/${me.login}/${name}/git/trees`, { method: "POST", body: JSON.stringify({ base_tree: base.tree.sha, tree }) });
  const c = await gh(`/repos/${me.login}/${name}/git/commits`, { method: "POST", body: JSON.stringify({ message: "Update kode Raport Karakter Sekolah Rakyat", tree: t.sha, parents: [ref.object.sha] }) });
  await gh(`/repos/${me.login}/${name}/git/refs/heads/${branch}`, { method: "PATCH", body: JSON.stringify({ sha: c.sha }) });
  return { url: repo.html_url, files: tree.length, sample: tree.slice(0, 40).map((x) => x.path) };
}
export {
  execute
};

globalThis.__endpoint = { execute };
