async function startLocalCocos() {
  await window.drinkProjectReady;
  const container = document.getElementById("Cocos2dGameContainer"), canvas = document.getElementById("GameCanvas");
  const size = window.cakePortraitViewport;
  container.style.width = size.width + "px";
  container.style.height = size.height + "px";
  canvas.width = size.width;
  canvas.height = size.height;
  canvas.style.width = size.width + "px";
  canvas.style.height = size.height + "px";
  window.super_eval = (name) => {
    const source = window.__res[name];
    if (source) {
      (0, eval)(source);
      delete window.__res[name];
    }
  };
  window.super_reg_search = (pattern) => Object.keys(window.__res ?? {}).find((name) => pattern.test(name)) ?? "";
  const response = await fetch("./content/resource-manifest.json");
  if (!response.ok) throw Error("Local resource manifest unavailable");
  const manifest = await response.json();
  window.__res = {};
  await Promise.all(Object.entries(manifest).map(async ([key, entry]) => {
    if (entry.kind === "inline") {
      if (typeof entry.data !== "string" || !/^data:(audio|video)\//.test(entry.data)) throw Error("Invalid inline media " + key);
      window.__res[key] = entry.data;
      return;
    }
    const file = await fetch("./" + entry.file);
    if (!file.ok) throw Error("Missing local resource " + entry.file);
    if (entry.kind === "binary") {
      const bytes = new Uint8Array(await file.arrayBuffer());
      let binary = "";
      for (let offset = 0; offset < bytes.length; offset += 8192) binary += String.fromCharCode(...bytes.subarray(offset, offset + 8192));
      window.__res[key] = `data:${entry.mime};base64,${btoa(binary)}`;
    } else window.__res[key] = await file.text();
  }));
  window.super_html_channel = "local";
  window.super_html = { download: () => {
  }, game_end: () => {
  }, is_hide_download: () => true, game_ready: () => window.super_boot_engine() };
  window.super_check_channel = () => false;
  window.super_log = () => {
  };
  for (const file of ["settings.js", "scene-boot.js", "cocos-adapter.js"]) await new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "./" + file;
    script.onload = resolve;
    script.onerror = () => reject(Error("Failed boot " + file));
    document.head.append(script);
  });
  window.oasjidx = 0;
  window.super_boot_engine();
  window.dispatchEvent(new Event("cake:engine-ready"));
}
void startLocalCocos().catch(console.error);
