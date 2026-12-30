"use strict";
(() => {
  // projects/tasty-travels/src/components/ConstValue.ts
  function registerResourcePaths(_require, module, exports) {
    const cc = globalThis.cc;
    cc._RF.push(module, "6213f87izpG/4L9Eir43vhx", "ConstValue");
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.ConstValue = { AUDIO_DIR: "audios/", VIDEOS_DIR: "videos/", IMAGES_DIR: "images/", ATLAS_DIR: "atlas/", JSON_DIR: "json/", PREFAB_DIR: "prefabs/" };
    cc._RF.pop();
  }

  // projects/tasty-travels/src/components/DataScript.ts
  function registerSceneData(_require, module, exports) {
    const cc = globalThis.cc;
    cc._RF.push(module, "03970eoJhpHI6wvFwk9I8lS", "DataScript");
    const data = {
      ToolArray: [],
      ToolPosArray: [],
      all_Coin_Num: 0,
      last_Coin_Num: 0,
      orderIdx: 0,
      setLV: 1,
      is_mute: false,
      nextIconScale: [1, 1, 0.9, 0.8, 0.6, 0.55, 0.4, 0.3, 0.2],
      nextIconOffsetX: [18, 21, 17, 17, 17, 17, 20, 20, 4],
      // Auxiliary serialized components still refer to these legacy scene fields.
      yuGoulevel: 0,
      yuxianLength: [1700, 1700, 3500, 3500, 3e3],
      yugouRongliang: [6, 6, 12],
      yugouNum: [],
      renwuMaxNum: [3, 3, 4, 4, 6, 6],
      diaoYuState: 0,
      isOncePlay: true,
      stopMove: false,
      isCanDiaoYu: false,
      nowState: 0,
      isStart: false,
      timeNum: 30,
      roleNowNum: 0,
      isCanDown: false,
      roleArray: [],
      fish1Num: 30,
      fish1Array: [],
      fish2Num: 30,
      fish2Array: [],
      fish3Num: 30,
      fish3Array: [],
      fishOtherNum: 12,
      fishOtherArray: [],
      isTeach: true,
      upLvIng: false,
      isLose: false,
      muteOpenBgm: () => mute(true),
      muteCloseBgm: () => mute(false)
    };
    function mute(value) {
      data.is_mute = value;
      for (const name of ["audio_bgm1", "audio_bgm2", "audio_click", "audio_hc", "audio_jinbi", "audio4", "audiobgm3", "lose"]) {
        const source = cc.find(name)?.getComponent(cc.AudioSource);
        if (source) source.mute = value;
      }
    }
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.default = data;
    cc._RF.pop();
  }

  // projects/tasty-travels/src/components/GameManager.ts
  function registerGameFlags(_require, module, exports) {
    const engine2 = globalThis.cc;
    engine2._RF.push(module, "34327cY1dJJSZ45Tsj+z0tu", "GameManager");
    const flags = { screenMode: 0, moneyNum: 0, roleNum: 0, retryNum: 0, isMultilingual: true, curLanguage: "en", isMute: false, canPlayAudio: false, colNodeArr: [], canTouch: true, curLevel: 0, colliderNodeArr: [], colliderNode: null, itemType: 6, itemCount: [] };
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.GameManager = flags;
    engine2._RF.pop();
  }

  // projects/tasty-travels/src/platform/CakeViewport.ts
  var host = globalThis;
  function cakePortraitDimensions(width, height) {
    const physicalWidth = Math.min(width, height * 9 / 16), logicalWidth = Math.max(320, Math.min(430, physicalWidth)), scale = physicalWidth / logicalWidth;
    return { width: logicalWidth, height: height / scale, scale, left: (width - physicalWidth) / 2, top: 0 };
  }
  function cakeViewport() {
    return host.cakePortraitViewport ?? cakePortraitDimensions(innerWidth, innerHeight);
  }
  function cakeViewportRoot() {
    return host.cakePortraitViewport?.root ?? installCakeViewport();
  }
  function cakeRenderDensity(width, height, displayScale, deviceScale) {
    const desired = Math.max(2, deviceScale || 1) * displayScale, budget = Math.min(4, 4096 / Math.max(width, height), Math.sqrt(6e6 / (width * height)));
    return Math.max(1, Math.min(desired, budget));
  }
  function bindEngine(state) {
    const engine2 = host.cc, view = engine2?.view;
    if (!view || !engine2?.game?.frame) return;
    const strategy = view._resolutionPolicy?._containerStrategy;
    if (strategy && state.densityContainer !== strategy) {
      const setup = strategy._setupContainer;
      strategy._setupContainer = function(native2, width, height) {
        setup.call(this, native2, width, height);
        const canvas = engine2.game?.canvas;
        if (!canvas) return;
        const density = cakeRenderDensity(width, height, cakeViewport().scale, devicePixelRatio);
        native2._devicePixelRatio = density;
        canvas.width = Math.min(4096, Math.ceil(width * density));
        canvas.height = Math.min(4096, Math.ceil(height * density));
      };
      state.densityContainer = strategy;
    }
    if (state.boundView !== view) {
      const touch = view.convertToLocationInView, mouse = view._convertMouseToLocationInView;
      view.convertToLocationInView = function(x, y, rect, out) {
        const scale = cakeViewport().scale, left = rect.adjustedLeft || rect.left, top = rect.adjustedTop || rect.top;
        return touch.call(this, left + (x - left) / scale, top + (y - top) / scale, { ...rect, width: rect.width / scale, height: rect.height / scale }, out);
      };
      view._convertMouseToLocationInView = function(point, rect) {
        const scale = cakeViewport().scale;
        point.x = rect.left + (point.x - rect.left) / scale;
        point.y = rect.top + (point.y - rect.top) / scale;
        mouse.call(this, point, { ...rect, width: rect.width / scale, height: rect.height / scale });
      };
      state.boundView = view;
      view.resizeWithBrowserSize(false);
    }
    view.setFrameSize(state.width, state.height);
    const scene = engine2.director?.getScene();
    if (scene && engine2.Widget) {
      const align = (node) => {
        node.getComponent(engine2.Widget)?.updateAlignment();
        for (const child4 of node.children) align(child4);
      };
      align(scene);
    }
    document.body.style.width = "100%";
    document.body.style.height = "100%";
    const container = engine2?.game?.container;
    if (container && !state.root.contains(container)) {
      const frame = engine2.game?.frame;
      if (frame && state.root.contains(frame)) frame.append(container);
      else state.root.prepend(container);
    }
    engine2?.internal?.inputManager?._updateCanvasBoundingRect();
  }
  function installCakeViewport() {
    if (host.cakePortraitViewport) return host.cakePortraitViewport.root;
    const root = document.createElement("div");
    root.id = "cake-viewport";
    root.dataset.orientation = "portrait";
    root.style.cssText = "position:absolute;overflow:hidden;transform-origin:top left;isolation:isolate;container-type:size";
    document.body.append(root);
    for (const id of ["Cocos2dGameContainer", "splash"]) {
      const node = document.getElementById(id);
      if (node) root.append(node);
    }
    const state = { root, ...cakePortraitDimensions(innerWidth, innerHeight) };
    host.cakePortraitViewport = state;
    const styles = document.createElement("style");
    styles.textContent = '#cake-viewport [role="dialog"] button{min-height:var(--cake-touch,44px)!important;min-width:var(--cake-touch,44px);flex-shrink:0}';
    document.head.append(styles);
    let pending = 0, previous = "";
    const update = () => {
      pending = 0;
      const viewport = window.visualViewport, usable = viewport && Math.abs(viewport.scale - 1) < 0.01;
      const width = Math.round(usable ? Math.min(innerWidth, viewport.width) : innerWidth), height = Math.round(usable ? Math.min(innerHeight, viewport.height) : innerHeight), key = width + "x" + height;
      if (width <= 0 || height <= 0 || previous === key) return;
      previous = key;
      Object.assign(state, cakePortraitDimensions(width, height));
      root.style.width = state.width + "px";
      root.style.height = state.height + "px";
      root.style.left = state.left + "px";
      root.style.top = state.top + "px";
      root.style.transform = "scale(" + state.scale + ")";
      root.style.setProperty("--cake-touch", Math.ceil(44 / state.scale) + "px");
      root.style.setProperty("--cake-ui-font", Math.max(16, 12 / state.scale) + "px");
      root.style.setProperty("--cake-result-font", Math.max(18, 12 / state.scale) + "px");
      root.dataset.viewportScale = String(state.scale);
      const container = document.getElementById("Cocos2dGameContainer");
      if (container) {
        container.style.width = state.width + "px";
        container.style.height = state.height + "px";
      }
      bindEngine(state);
      window.dispatchEvent(new Event("cake:viewport-resize"));
    };
    const schedule = () => {
      if (!pending) pending = requestAnimationFrame(update);
    };
    for (const type of ["resize", "pageshow", "native-active"]) window.addEventListener(type, schedule);
    window.visualViewport?.addEventListener("resize", schedule);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) schedule();
    });
    window.addEventListener("cake:engine-ready", () => bindEngine(state));
    update();
    return root;
  }

  // projects/tasty-travels/src/editor/CakeGraphicId.ts
  function cakeGraphicId(prefix) {
    const host5 = globalThis;
    host5.cakeGraphicSerial = (host5.cakeGraphicSerial ?? 0) + 1;
    return prefix + "-" + host5.cakeGraphicSerial;
  }

  // projects/tasty-travels/src/editor/CakeUIArtwork.ts
  var cakeControlAtlas = "./assets/images/bakery/interface-icons-v1.png";
  function cakeUIIcon(index, tone = "dark") {
    if (!Number.isInteger(index) || index < 0 || index > 19) throw Error("Unknown cake control.");
    const cellWidth = 1586 / 8, cellHeight = 992 / 5, x = (index % 4 + (tone === "dark" ? 4 : 0)) * cellWidth, y = Math.floor(index / 4) * cellHeight, id = cakeGraphicId("cake-ui");
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"), defs = document.createElementNS(svg.namespaceURI, "defs"), clip = document.createElementNS(svg.namespaceURI, "clipPath"), rect = document.createElementNS(svg.namespaceURI, "rect"), image = document.createElementNS(svg.namespaceURI, "image");
    svg.setAttribute("viewBox", [x, y, cellWidth, cellHeight].join(" "));
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    svg.setAttribute("aria-hidden", "true");
    clip.setAttribute("id", id);
    for (const [key, value] of Object.entries({ x, y, width: cellWidth, height: cellHeight })) rect.setAttribute(key, String(value));
    clip.append(rect);
    defs.append(clip);
    image.setAttribute("href", cakeControlAtlas);
    image.setAttribute("width", "1586");
    image.setAttribute("height", "992");
    image.setAttribute("clip-path", "url(#" + id + ")");
    svg.append(defs, image);
    return svg;
  }

  // projects/tasty-travels/src/editor/CakeGeneratedControls.ts
  var navigation = { file: "quality-navigation-v1.png", size: [1086, 1448], windows: [[25, 28, 500, 331], [547, 103, 519, 189], [25, 384, 500, 332], [547, 461, 519, 188], [25, 739, 500, 331], [547, 816, 519, 188], [24, 1094, 501, 333], [547, 1170, 520, 188]] };
  var actions = { file: "quality-actions-v2.png", size: [1536, 1024], windows: [[35, 24, 910, 248], [960, 45, 545, 212], [21, 287, 921, 236], [960, 305, 555, 208], [19, 536, 941, 215], [960, 552, 555, 191], [22, 765, 938, 242], [960, 782, 548, 207]] };
  var utility = { file: "quality-utility-v1.png", size: [1903, 826], windows: [[15, 218, 878, 396], [970, 226, 918, 388]] };
  var qualityControlFiles = [navigation, actions, utility].map((sheet) => "./assets/images/bakery/" + sheet.file);
  function graphic(sheet, index) {
    const rect = sheet.windows[index], ns2 = "http://www.w3.org/2000/svg", svg = document.createElementNS(ns2, "svg"), defs = document.createElementNS(ns2, "defs"), clip = document.createElementNS(ns2, "clipPath"), box = document.createElementNS(ns2, "rect"), image = document.createElementNS(ns2, "image"), id = cakeGraphicId("complete-art");
    svg.setAttribute("viewBox", rect.join(" "));
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    svg.setAttribute("aria-hidden", "true");
    svg.dataset.generatedGraphic = sheet.file;
    clip.id = id;
    for (const [key, value] of Object.entries({ x: rect[0], y: rect[1], width: rect[2], height: rect[3] })) box.setAttribute(key, String(value));
    clip.append(box);
    defs.append(clip);
    image.setAttribute("href", "./assets/images/bakery/" + sheet.file);
    image.setAttribute("width", String(sheet.size[0]));
    image.setAttribute("height", String(sheet.size[1]));
    image.setAttribute("clip-path", "url(#" + id + ")");
    svg.append(defs, image);
    return { image: svg, ratio: rect[2] / rect[3] };
  }
  function completeCakeControl(label, compact) {
    if (label === "Bakery menu") return graphic(utility, 1);
    const nav = ["Bakeries", "Recipes", "Decorate", "Workshop"].indexOf(label);
    if (nav >= 0) return graphic(navigation, nav * 2 + (compact ? 1 : 0));
    const action = ["Resume", "Settings", "Restart", "Results"].indexOf(label);
    if (action >= 0) return graphic(actions, action * 2 + (compact ? 1 : 0));
    return void 0;
  }

  // projects/tasty-travels/src/editor/BakeryUI.ts
  var bakeryPanel = "./assets/images/bakery/bakery-panel-v1.png";
  var bakeryPanelRect = [48, 76, 928, 1368];
  var ns = "http://www.w3.org/2000/svg";
  var surfaces = {
    paper: { file: bakeryPanel, size: [1024, 1536], rect: bakeryPanelRect, inset: 256 },
    book: { file: "./assets/images/bakery/interface-book-v1.png", size: [1024, 1536], rect: [28, 40, 956, 1464], inset: 220 },
    primary: { file: "./assets/images/bakery/interface-buttons-v1.png", size: [1254, 1254], rect: [48, 238, 1150, 390], inset: 140 },
    secondary: { file: "./assets/images/bakery/interface-buttons-v1.png", size: [1254, 1254], rect: [48, 678, 1150, 386], inset: 140 },
    ticket: { file: "./assets/images/bakery/interface-order-v1.png", size: [1983, 793], rect: [12, 24, 1959, 730], inset: 256 }
  };
  function bakerySurface(corner = 22, material = "paper") {
    const root = document.createElement("div");
    root.className = "bakery-surface";
    root.setAttribute("aria-hidden", "true");
    root.style.gridTemplateColumns = corner + "px minmax(0,1fr) " + corner + "px";
    root.style.gridTemplateRows = corner + "px minmax(0,1fr) " + corner + "px";
    const source = surfaces[material], [x, y, w, h] = source.rect, inset = source.inset, xs = [x, x + inset, x + w - inset], ys = [y, y + inset, y + h - inset], ws = [inset, w - 2 * inset, inset], hs = [inset, h - 2 * inset, inset];
    for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) {
      const cell = document.createElement("div");
      cell.className = "bakery-slice";
      const svg = document.createElementNS(ns, "svg"), image = document.createElementNS(ns, "image");
      svg.setAttribute("viewBox", [xs[col], ys[row], ws[col], hs[row]].join(" "));
      svg.setAttribute("preserveAspectRatio", "none");
      svg.setAttribute("overflow", "hidden");
      image.setAttribute("href", source.file);
      image.setAttribute("width", String(source.size[0]));
      image.setAttribute("height", String(source.size[1]));
      svg.append(image);
      cell.append(svg);
      root.append(cell);
    }
    return root;
  }
  function installBakeryUI() {
    if (document.getElementById("bakery-ui-styles")) return;
    const style = document.createElement("style");
    style.id = "bakery-ui-styles";
    style.textContent = `
 #cake-viewport [hidden]{display:none!important}
 .bakery-surface{position:absolute;inset:0;display:grid;pointer-events:none;z-index:-1}.bakery-slice{position:relative;min-width:0;min-height:0;overflow:hidden}.bakery-slice>svg{position:absolute;inset:0;display:block;width:100%;height:100%;min-width:0;min-height:0}
 .bakery-dialog{position:fixed;inset:0;display:grid;place-items:center}.bakery-dialog[hidden]{display:none}
 .bakery-paper{position:relative;isolation:isolate;box-sizing:border-box;width:98cqw;height:98cqh;padding:18px;display:grid;grid-template-rows:auto minmax(0,1fr) auto;gap:8px;color:#553623;font:var(--cake-ui-font,16px)/1.2 sans-serif;overflow:hidden}
 .bakery-header{display:flex;align-items:center;gap:6px;min-height:var(--cake-touch,44px);min-width:0}.bakery-header h2{margin:0;flex:1;min-width:0;text-align:center;font-size:max(20px,var(--cake-ui-font));line-height:1.1;overflow-wrap:anywhere}
 .bakery-body{display:flex;flex-direction:column;gap:8px;min-height:0;min-width:0;overflow:hidden}.bakery-body p,.bakery-body h3{margin:0;line-height:1.15;overflow-wrap:anywhere}.bakery-body h3{font-size:1.05em;text-align:center}.bakery-body p{text-align:center}.bakery-body img{max-width:100%;object-fit:contain;min-height:0}
 .bakery-footer{display:flex;gap:8px;min-width:0}.bakery-footer>.bakery-control{flex:1;min-width:0}
 .bakery-control{position:relative;isolation:isolate;box-sizing:border-box;display:flex;align-items:center;justify-content:center;gap:6px;padding:8px 12px;border:0;background:none;box-shadow:none;color:inherit;font:inherit;line-height:1.1;cursor:pointer;min-height:max(52px,var(--cake-touch,44px));min-width:var(--cake-touch,44px);flex:none}
 .bakery-control>svg,.bakery-control>.bakery-picture{width:36px;height:36px;flex:none}.bakery-control>span{min-width:0;overflow-wrap:anywhere;text-align:center}.bakery-control:disabled{opacity:.45;cursor:default}.bakery-control:active:not(:disabled){transform:translateY(1px)}
 .bakery-icon-button{width:var(--cake-touch,44px);height:var(--cake-touch,44px);padding:4px;min-height:var(--cake-touch,44px)}.bakery-icon-button>svg{width:100%;height:100%}
 .bakery-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:minmax(var(--cake-touch,44px),80px);gap:8px;align-content:center;min-height:0;flex:1}.bakery-grid>.bakery-control{width:100%;min-width:0;min-height:0;flex-direction:column;gap:4px;padding:8px}.bakery-grid>.bakery-control>svg{width:42px;height:42px}.bakery-grid>.bakery-control>span{font-size:.85em}
 .bakery-pagination{display:grid;grid-template-columns:var(--cake-touch,44px) minmax(0,1fr) var(--cake-touch,44px);gap:4px;align-items:center;flex:none;text-align:center}.bakery-pagination>span{font-size:.8em}
 .bakery-ticket{display:flex;align-items:center;justify-content:center;gap:8px;flex:none;min-width:0}.bakery-ticket>svg{width:64px;height:64px;flex:none}.bakery-ticket>span{min-width:0;overflow-wrap:anywhere}
 .bakery-hero{display:block;align-self:center;max-width:100%;width:100%;max-height:150px;object-fit:contain;flex:none}.bakery-copy{flex:none;text-align:center}.bakery-cake-row{display:flex;justify-content:center;gap:4px;flex:none;min-width:0}.bakery-cake-row>svg{width:40px;height:40px;min-width:0}
 .bakery-palette{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-rows:max(48px,var(--cake-touch));gap:6px;min-width:0;align-content:center;flex:1}.bakery-palette>.bakery-control{width:100%;padding:4px;min-width:0;min-height:0}.bakery-palette>.bakery-control>svg{width:40px;height:40px}
 .bakery-field{display:flex;flex-direction:column;gap:4px;min-width:0;flex:none}.bakery-field input,.bakery-field textarea{box-sizing:border-box;width:100%;min-width:0;min-height:var(--cake-touch);padding:8px;border:0;background:none;box-shadow:none;color:inherit;font:inherit;resize:none;user-select:text}.bakery-field-shell{position:relative;isolation:isolate}.bakery-text-editor{flex:1;min-height:0}.bakery-text-editor textarea{height:100%;overflow:hidden;line-height:1.25}
 #cake-viewport[data-bakery-compact="true"] .bakery-paper{padding:12px;gap:4px}#cake-viewport[data-bakery-compact="true"] .bakery-body{gap:3px}#cake-viewport[data-bakery-compact="true"] .bakery-grid{gap:4px;grid-auto-rows:var(--cake-touch)}#cake-viewport[data-bakery-compact="true"] .bakery-grid>.bakery-control{padding:4px;gap:2px}#cake-viewport[data-bakery-compact="true"] .bakery-grid>.bakery-control>svg{width:52px;height:52px}#cake-viewport[data-bakery-compact="true"] .bakery-grid>.bakery-control>span{font-size:1em}#cake-viewport[data-bakery-compact="true"] .bakery-hero{max-height:64px}#cake-viewport[data-bakery-compact="true"] .bakery-recipe-strip{display:none}#cake-viewport[data-bakery-compact="true"] .bakery-ticket>svg{width:44px;height:44px}
 #cake-viewport[data-bakery-compact="true"] .bakery-grid>.bakery-control{flex-direction:row}#cake-viewport[data-bakery-compact="true"] .bakery-grid>.bakery-control>svg{width:36px;height:36px}#cake-viewport[data-bakery-compact="true"] .bakery-hero{max-height:56px}#cake-viewport[data-bakery-compact="true"] .bakery-field{gap:0;font-size:.95em}#cake-viewport[data-bakery-compact="true"] .bakery-settings{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:var(--cake-touch);gap:4px}#cake-viewport[data-bakery-compact="true"] .bakery-settings>.bakery-control{padding:4px;gap:2px;font-size:.9em;min-width:0}#cake-viewport[data-bakery-compact="true"] .bakery-settings>.bakery-control>svg{width:28px;height:28px}
 .bakery-control{color:#fff2d9;font-family:Georgia,serif}.bakery-control.bakery-secondary,.bakery-control.bakery-icon-button{color:#553623}.bakery-header h2{font-family:Georgia,serif;font-size:max(24px,var(--cake-ui-font))}.bakery-game-menu{position:relative;inset:auto;transform:none;width:116px;min-width:calc(var(--cake-touch)*1.8);height:max(52px,var(--cake-touch));pointer-events:auto}.bakery-game-menu:active:not(:disabled){transform:translateY(1px)}.bakery-game-menu>svg{width:26px;height:26px}.bakery-pause-primary{min-height:max(66px,var(--cake-touch));font-size:1.35em}.bakery-pause-actions{grid-auto-rows:minmax(var(--cake-touch),94px)}
 #cake-viewport[data-bakery-compact="true"] .bakery-pause-primary{min-height:var(--cake-touch);font-size:1em}
 .bakery-paper.bakery-pause{width:94cqw;height:auto;max-height:92cqh;padding:28px;grid-template-rows:auto auto auto}.bakery-pause .bakery-header h2{font-size:30px}.bakery-pause .bakery-body{justify-content:center;gap:12px}.bakery-pause-actions{flex:none;grid-auto-rows:92px}.bakery-pause-primary{height:66px}
 #cake-viewport[data-bakery-compact="true"] .bakery-paper.bakery-pause{width:98cqw;height:98cqh;max-height:none;padding:12px;grid-template-rows:auto minmax(0,1fr) auto}#cake-viewport[data-bakery-compact="true"] .bakery-pause .bakery-body{gap:3px}#cake-viewport[data-bakery-compact="true"] .bakery-pause .bakery-header h2{font-size:max(20px,var(--cake-ui-font))}#cake-viewport[data-bakery-compact="true"] .bakery-pause-actions{flex:1}#cake-viewport[data-bakery-compact="true"] .bakery-pause-actions>.bakery-control{flex-direction:column;gap:0;padding:2px}#cake-viewport[data-bakery-compact="true"] .bakery-pause-primary{height:var(--cake-touch)}
 #cake-viewport[data-bakery-compact="true"] .bakery-pause-actions>.bakery-control>svg{width:calc(var(--cake-touch)*.38);height:calc(var(--cake-touch)*.38)}
 #cake-viewport[data-bakery-compact="true"] .bakery-album-grid{grid-auto-rows:calc(var(--cake-touch)*1.55)}#cake-viewport[data-bakery-compact="true"] .bakery-album-grid>.bakery-control{flex-direction:column;padding:2px;gap:0}#cake-viewport[data-bakery-compact="true"] .bakery-album-grid>.bakery-control>svg{width:calc(var(--cake-touch)*.55);height:calc(var(--cake-touch)*.55)}
 .bakery-control.bakery-generated{padding:0}.bakery-control.bakery-generated>svg{position:absolute;inset:0;width:100%!important;height:100%!important;max-width:none;pointer-events:none}
 #cake-viewport[data-bakery-compact="true"] .bakery-pause-actions{grid-template-columns:minmax(0,1fr);grid-auto-rows:auto}#cake-viewport[data-bakery-compact="true"] .bakery-pause-actions>.bakery-generated{width:100%;height:auto}
 .bakery-body.bakery-story-body{justify-content:center;gap:14px}.bakery-story-illustration{display:block;width:100%;max-height:32cqh;object-fit:contain;flex:none;min-height:0}.bakery-story-speaker{display:flex;align-items:center;justify-content:center;gap:12px;flex:none}.bakery-story-speaker p{font-weight:bold;font-size:18px}.bakery-story-dialogue{font-size:20px;line-height:1.4;text-align:center;max-width:32ch;align-self:center}
 #cake-viewport[data-bakery-compact="true"] .bakery-body.bakery-story-body{gap:4px}#cake-viewport[data-bakery-compact="true"] .bakery-story-dialogue{font-size:var(--cake-ui-font);line-height:1.2;max-width:40ch}#cake-viewport[data-bakery-compact="true"] .bakery-story-speaker p{font-size:var(--cake-ui-font)}
 `;
    document.head.append(style);
    const update = () => {
      const v = cakeViewport();
      cakeViewportRoot().dataset.bakeryCompact = String(v.height * v.scale < 620);
    };
    window.addEventListener("cake:viewport-resize", update);
    update();
  }
  function bakeryCompact() {
    const v = cakeViewport();
    return v.height * v.scale < 620;
  }
  function bakeryFrame(root, title, back) {
    installBakeryUI();
    root.classList.add("bakery-dialog");
    root.replaceChildren();
    const paper = document.createElement("div");
    paper.className = "bakery-paper";
    paper.append(bakerySurface(28, "book"));
    const header = document.createElement("div");
    header.className = "bakery-header";
    if (back) header.append(bakeryButton("Back", 1, back, { iconOnly: true }));
    const heading = document.createElement("h2");
    heading.textContent = title;
    header.append(heading);
    const body = document.createElement("div");
    body.className = "bakery-body";
    const footer = document.createElement("div");
    footer.className = "bakery-footer";
    paper.append(header, body, footer);
    root.append(paper);
    return { paper, header, title: heading, body, footer };
  }
  function bakeryButton(label, icon, action, options = {}) {
    const variant = options.variant ?? "primary", button = document.createElement("button");
    button.type = "button";
    button.className = "bakery-control" + (options.iconOnly ? " bakery-icon-button" : "") + (variant === "secondary" ? " bakery-secondary" : "");
    button.setAttribute("aria-label", label);
    button.title = label;
    button.disabled = !!options.disabled;
    if (options.pressed !== void 0) button.setAttribute("aria-pressed", String(options.pressed));
    const baked = !options.iconOnly && !options.picture && (options.completeArt || ["Bakery menu", "Bakeries", "Recipes", "Decorate", "Workshop", "Settings", "Restart"].includes(label)) ? completeCakeControl(label, bakeryCompact()) : void 0;
    if (baked) {
      button.classList.add("bakery-generated");
      button.style.aspectRatio = String(baked.ratio);
      button.style.height = "auto";
      button.append(baked.image);
      button.onclick = action;
      return button;
    }
    if (!options.iconOnly) button.append(bakerySurface(12, variant));
    const role = label === "Back" || label === "Previous page" ? 17 : label === "Next page" ? 18 : icon, art = options.picture ?? cakeUIIcon(role, options.iconOnly || variant === "secondary" ? "dark" : "light");
    button.append(art);
    if (!options.iconOnly) {
      const text = document.createElement("span");
      text.textContent = options.caption ?? label;
      button.append(text);
    }
    button.onclick = action;
    return button;
  }
  function bakeryText(parent, text) {
    const p = document.createElement("p");
    p.textContent = text;
    parent.append(p);
    return p;
  }

  // projects/tasty-travels/src/editor/CakeDialog.ts
  var host2 = globalThis;
  var shared = host2.cakeDialogs ??= { dialogs: /* @__PURE__ */ new Map(), installed: false };
  var dialogs = shared.dialogs;
  function registerCakeDialog(root, close) {
    dialogs.set(root, close);
    root.tabIndex = -1;
    shared.refresh ??= () => {
      const visible = [...dialogs.keys()].filter((node) => node.isConnected && !node.hidden).sort((a, b) => Number(getComputedStyle(a).zIndex) - Number(getComputedStyle(b).zIndex)), top = visible.at(-1);
      for (const node of dialogs.keys()) {
        node.inert = node !== top;
        if (node !== top) node.setAttribute("aria-hidden", "true");
        else node.removeAttribute("aria-hidden");
      }
      const hud = document.getElementById("cake-live-hud");
      if (hud) {
        hud.inert = !!top;
        if (top) hud.setAttribute("aria-hidden", "true");
        else hud.removeAttribute("aria-hidden");
      }
      if (top && !top.contains(document.activeElement)) top.focus({ preventScroll: true });
      window.dispatchEvent(new Event("cake:dialog-changed"));
    };
    shared.observer ??= new MutationObserver(() => shared.refresh?.());
    shared.observer.observe(root, { attributes: true, attributeFilter: ["hidden"] });
    shared.refresh();
    if (!shared.installed) {
      shared.installed = true;
      window.addEventListener("keydown", (event) => {
        const visible = [...dialogs.keys()].filter((node) => node.isConnected && !node.hidden && getComputedStyle(node).display !== "none").sort((a, b) => Number(getComputedStyle(a).zIndex) - Number(getComputedStyle(b).zIndex));
        const top = visible.at(-1);
        if (!top) return;
        if (event.key === "Escape") {
          event.preventDefault();
          event.stopImmediatePropagation();
          dialogs.get(top)?.();
          return;
        }
        if (event.code === "KeyE" && !top.classList.contains("drink-creator-backdrop")) {
          event.preventDefault();
          event.stopImmediatePropagation();
          return;
        }
        if (event.key !== "Tab") return;
        const focusable = [...top.querySelectorAll('button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex="0"]')].filter((node) => node.getClientRects().length > 0);
        const first = focusable[0], last = focusable.at(-1);
        if (!first) {
          event.preventDefault();
          return;
        }
        if (!top.contains(document.activeElement) || event.shiftKey && document.activeElement === first || !event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        }
      }, true);
    }
    return () => {
      dialogs.delete(root);
      shared.refresh?.();
    };
  }

  // projects/tasty-travels/src/editor/CakeConfirmation.ts
  function confirmCakeAction(message, action) {
    if (document.getElementById("cake-confirmation")) return;
    const previous = document.activeElement, root = document.createElement("section");
    root.id = "cake-confirmation";
    root.dataset.drinkUi = "";
    root.style.zIndex = "10060";
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    root.setAttribute("aria-label", "Confirm action");
    const frame = bakeryFrame(root, "Are you sure?"), text = bakeryText(frame.body, message);
    text.style.margin = "auto 0";
    let unregister = () => {
    };
    const close = () => {
      unregister();
      root.remove();
      previous?.focus({ preventScroll: true });
    };
    frame.footer.append(bakeryButton("Confirm", 10, () => {
      try {
        action();
        close();
      } catch (error) {
        text.textContent = error instanceof Error ? error.message : String(error);
      }
    }), bakeryButton("Cancel", 11, close));
    cakeViewportRoot().append(root);
    unregister = registerCakeDialog(root, close);
    frame.footer.querySelector("button:last-child")?.focus({ preventScroll: true });
  }

  // projects/tasty-travels/src/model/CakeRecipeInventory.ts
  function checkCakeRecipeInventory(ingredients, orders) {
    const counts = Array(10).fill(0);
    for (const tier of ingredients) {
      if (!Number.isInteger(tier) || tier < 0 || tier > 9) throw Error("Invalid recipe ingredient.");
      counts[tier]++;
    }
    const take = (tier) => {
      if (counts[tier] > 0) {
        counts[tier]--;
        return true;
      }
      return tier > 0 && take(tier - 1) && take(tier - 1);
    };
    for (const [orderIndex, tier] of orders.entries()) {
      if (!Number.isInteger(tier) || tier < 1 || tier > 9) throw Error("Invalid recipe order.");
      if (!take(tier - 1) || !take(tier - 1)) return { possible: false, missingTier: tier - 1, orderIndex };
    }
    return { possible: true };
  }
  function unlaunchedCakeIngredients(p) {
    return [...p.held === null ? [] : [p.held], ...p.supply.slice(p.state.queue), ...p.state.extra, ...p.state.reserve === null ? [] : [p.state.reserve]];
  }

  // projects/tasty-travels/src/content/CakeCampaign.ts
  function record(value) {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw Error("Expected an object.");
    return value;
  }
  function integer(value, min, max = Number.MAX_SAFE_INTEGER) {
    if (typeof value !== "number" || !Number.isSafeInteger(value) || value < min || value > max) throw Error("Invalid integer.");
    return value;
  }

  // projects/tasty-travels/src/model/CakePuzzleSession.ts
  var CakePuzzleSession = class {
    definition;
    supply;
    state;
    constructor(definition, supply, saved) {
      this.definition = definition;
      this.supply = supply;
      this.state = saved ? structuredClone(saved) : { version: 1, initialized: false, queue: 1, held: supply[0] ?? null, reserve: null, swapped: false, extra: [], bonusShots: 0, cookiePlacements: [], turn: 0, resolvedTurn: 0, processedContacts: [], jamPockets: [], gate: "left", pendingGate: false, thawed: 0, opened: 0, cleaned: 0, rescued: 0, pieces: [], cookieCells: definition.cookie?.filled.map(String) ?? [], cookieUsed: [], cookieSelected: 0, cookieRotation: 0, reason: null };
      this.state.extra ??= [];
      this.state.bonusShots ??= 0;
      this.state.cookiePlacements ??= [];
      this.state.processedContacts ??= [];
      this.state.jamPockets ??= [];
      if (this.state.queue === supply.length + 1) this.state.queue = supply.length;
      if (!saved) this.state.jamPockets = (definition.jamPockets ?? []).map((j) => ({ ...j, occupied: null, cleared: false }));
      this.validate();
    }
    validate() {
      const s = this.state, int = (n, min, max = 1e5) => Number.isSafeInteger(n) && n >= min && n <= max, ingredient = (n) => int(n, 0, 8);
      if (s.version !== 1 || !int(s.turn, 0) || !int(s.queue, 1, this.supply.length) || !int(s.resolvedTurn, 0, s.turn) || !int(s.bonusShots, 0) || !["left", "right"].includes(s.gate) || typeof s.initialized !== "boolean" || typeof s.swapped !== "boolean" || typeof s.pendingGate !== "boolean" || s.reason !== null && typeof s.reason !== "string") throw Error("Invalid puzzle checkpoint.");
      if (!Array.isArray(s.pieces) || !Array.isArray(s.cookieCells) || !Array.isArray(s.cookieUsed) || !Array.isArray(s.extra) || !Array.isArray(s.processedContacts) || !Array.isArray(s.cookiePlacements) || !Array.isArray(s.jamPockets)) throw Error("Invalid puzzle checkpoint arrays.");
      for (const value of [s.held, s.reserve, ...s.extra]) if (value !== null && !ingredient(value)) throw Error("Invalid reserved ingredient.");
      if ([s.thawed, s.opened, s.cleaned, s.rescued, s.cleared ?? 0].some((value) => !int(value, 0, 100))) throw Error("Invalid puzzle goal counts.");
      if (s.pieces.some((p) => !int(p.id, 1) || !int(p.tier, 0, 9) || !Number.isFinite(p.x) || !Number.isFinite(p.y) || !int(p.layers, 0, 3) || !["none", "ice", "shell", "jam"].includes(p.status) || typeof p.anchored !== "boolean" || typeof p.belt !== "boolean" || typeof p.fruit !== "boolean" || p.vx !== void 0 && !Number.isFinite(p.vx) || p.vy !== void 0 && !Number.isFinite(p.vy)) || new Set(s.pieces.map((p) => p.id)).size !== s.pieces.length) throw Error("Invalid puzzle pieces.");
      if (s.processedContacts.some((value) => typeof value !== "string" || !/^\d+:\d+$/.test(value)) || new Set(s.processedContacts).size !== s.processedContacts.length) throw Error("Invalid merge contacts.");
      if (s.jamPockets.some((j) => !this.definition.jamPockets?.some((d) => d.id === j.id) || !Number.isFinite(j.x + j.y + j.radius) || j.radius <= 0 || typeof j.cleared !== "boolean" || j.occupied !== null && !int(j.occupied, 1))) throw Error("Invalid jam pockets.");
      const c = this.definition.cookie;
      if (c) {
        if (!int(s.cookieSelected, 0, c.shapes.length - 1) || !int(s.cookieRotation, 0, 3) || s.cookieUsed.some((id) => !c.shapes.some((shape) => shape.id === id)) || new Set(s.cookieUsed).size !== s.cookieUsed.length || new Set(s.cookieCells).size !== s.cookieCells.length || s.cookieCells.some((key) => {
          if (typeof key !== "string" || !/^\d+,\d+$/.test(key)) return true;
          const [x, y] = key.split(",").map(Number);
          return !int(x, 0, c.width - 1) || !int(y, 0, c.height - 1);
        })) throw Error("Invalid cookie checkpoint.");
        if (s.cookiePlacements.some((move) => !int(move.index, 0, c.shapes.length - 1) || !int(move.rotation, 0, 3) || !int(move.x, 0, c.width - 1) || !int(move.y, 0, c.height - 1) || !Array.isArray(move.cells) || move.cells.some((key) => !s.cookieCells.includes(key)))) throw Error("Invalid cookie placement history.");
      }
    }
    snapshot() {
      return structuredClone(this.state);
    }
    get held() {
      return this.state.held;
    }
    get next() {
      return this.supply[this.state.queue] ?? this.state.extra[0] ?? this.state.reserve;
    }
    get remaining() {
      return (this.state.held === null ? 0 : 1) + Math.max(0, this.supply.length - this.state.queue) + (this.state.reserve === null ? 0 : 1) + this.state.extra.length;
    }
    takeNext() {
      const s = this.state, next = this.supply[s.queue];
      if (next !== void 0) {
        s.queue++;
        return next;
      }
      if (s.extra.length) return s.extra.shift();
      const reserve = s.reserve;
      s.reserve = null;
      return reserve;
    }
    launch() {
      const s = this.state;
      if (s.held === null || s.turn >= this.definition.shots + s.bonusShots) return null;
      const tier = s.held;
      s.held = this.takeNext();
      s.turn++;
      s.swapped = false;
      return tier;
    }
    swap() {
      const s = this.state;
      if (!this.definition.reserve || s.swapped || s.held === null) return false;
      const old = s.held;
      if (s.reserve === null) {
        const next = this.takeNext();
        if (next === null) return false;
        s.held = next;
      } else s.held = s.reserve;
      s.reserve = old;
      s.swapped = true;
      return true;
    }
    recoverIngredients(tiers) {
      const s = this.state;
      s.extra.push(...tiers);
      s.bonusShots += tiers.length;
      if (s.held === null) s.held = s.extra.shift() ?? null;
      s.reason = null;
      s.resolvedTurn = s.turn;
    }
    canMerge(id) {
      const p = this.state.pieces.find((p2) => p2.id === id);
      return !p || p.status === "none" || p.status === "jam";
    }
    register(piece) {
      if (this.state.pieces.some((p) => p.id === piece.id)) throw Error("Duplicate puzzle piece.");
      this.state.pieces.push(piece);
    }
    consume(ids, point, releaseSupports = true) {
      if (ids.length !== 2 || ids[0] === ids[1] || ids.some((id) => !Number.isSafeInteger(id) || id < 1) || !Number.isFinite(point.x) || !Number.isFinite(point.y)) throw Error("Invalid puzzle merge contact.");
      const contactKey = [...ids].sort((a, b) => a - b).join(":");
      if (this.definition.goals.clear && !this.state.processedContacts.includes(contactKey)) this.state.cleared = (this.state.cleared ?? 0) + this.state.pieces.filter((piece) => !piece.fruit && ids.includes(piece.id)).length;
      const s = this.state, key = [...ids].sort((a, b) => a - b).join(":");
      if (s.processedContacts.includes(key)) return;
      s.processedContacts.push(key);
      for (const p of s.pieces) {
        if (ids.includes(p.id)) {
          if (p.status === "jam") s.cleaned++;
          continue;
        }
        if ((p.status === "ice" || p.status === "shell") && Math.hypot(p.x - point.x, p.y - point.y) <= 145) {
          p.layers--;
          if (p.layers <= 0) {
            if (p.status === "ice") s.thawed++;
            else s.opened++;
            p.status = "none";
          }
        }
      }
      for (const fruit of s.pieces.filter((p) => p.fruit && p.support !== void 0 && ids.includes(p.support))) if (releaseSupports) fruit.anchored = false;
      for (const pocket of s.jamPockets) if (pocket.occupied !== null && ids.includes(pocket.occupied)) pocket.cleared = true;
      s.pieces = s.pieces.filter((p) => !ids.includes(p.id));
    }
    allowsDelivery(order, x, y = 0) {
      const zone = this.definition.zones[order] ?? "any";
      if (zone === "any") return true;
      if (this.definition.mechanic === "plates") return Math.hypot(x - (zone === "left" ? -120 : 120), y - 35) <= 100;
      return zone === "left" ? x < -25 : x > 25;
    }
    attachMergedSupport(sourceIds, newId) {
      for (const fruit of this.state.pieces) if (fruit.fruit && fruit.anchored && fruit.support !== void 0 && sourceIds.includes(fruit.support)) fruit.support = newId;
    }
    objectivesDone() {
      const g = this.definition.goals, s = this.state;
      return (s.cleared ?? 0) >= (g.clear ?? 0) && s.thawed >= g.thaw && s.opened >= g.shells && s.cleaned >= g.jam && s.rescued >= g.fruit;
    }
    collectFruit(id) {
      const p = this.state.pieces.find((p2) => p2.id === id);
      if (!p?.fruit) return;
      this.state.pieces = this.state.pieces.filter((p2) => p2.id !== id);
      this.state.rescued++;
    }
    shape() {
      return this.definition.cookie?.shapes[this.state.cookieSelected];
    }
    rotatedCells() {
      let cells = this.shape()?.cells.map((p) => [...p]) ?? [];
      for (let n = 0; n < this.state.cookieRotation % 4; n++) cells = cells.map(([x, y]) => [-y, x]);
      const minX = Math.min(...cells.map((p) => p[0])), minY = Math.min(...cells.map((p) => p[1]));
      return cells.map(([x, y]) => [x - minX, y - minY]);
    }
    selectCookie(index) {
      const shape = this.definition.cookie?.shapes[index];
      if (!shape || this.state.cookieUsed.includes(shape.id)) return false;
      this.state.cookieSelected = index;
      this.state.cookieRotation = 0;
      return true;
    }
    rotateCookie() {
      this.state.cookieRotation = (this.state.cookieRotation + 1) % 4;
    }
    placeCookie(x, y) {
      const c = this.definition.cookie, s = this.state, shape = this.shape();
      if (!Number.isSafeInteger(x) || !Number.isSafeInteger(y) || !c || !shape || s.cookieUsed.includes(shape.id)) return false;
      const cells = this.rotatedCells().map(([dx, dy]) => [x + dx, y + dy]);
      if (cells.some(([cx, cy]) => cx < 0 || cy < 0 || cx >= c.width || cy >= c.height || s.cookieCells.includes(String([cx, cy])))) return false;
      const keys = cells.map(String);
      s.cookiePlacements.push({ index: s.cookieSelected, rotation: s.cookieRotation, x, y, cells: keys });
      s.cookieCells.push(...keys);
      s.cookieUsed.push(shape.id);
      s.turn++;
      const next = c.shapes.findIndex((shape2) => !s.cookieUsed.includes(shape2.id));
      if (next >= 0) this.selectCookie(next);
      return true;
    }
    undoCookie() {
      const move = this.state.cookiePlacements.pop(), c = this.definition.cookie;
      if (!move || !c) return false;
      this.state.cookieCells = this.state.cookieCells.filter((cell) => !move.cells.includes(cell));
      this.state.cookieUsed = this.state.cookieUsed.filter((id) => id !== c.shapes[move.index].id);
      this.state.cookieSelected = move.index;
      this.state.cookieRotation = move.rotation;
      this.state.reason = null;
      return true;
    }
    hasCookieMove() {
      const c = this.definition.cookie;
      if (!c) return false;
      for (const shape of c.shapes) {
        if (this.state.cookieUsed.includes(shape.id)) continue;
        let cells = shape.cells.map((p) => [...p]);
        for (let r = 0; r < 4; r++) {
          const ax = Math.min(...cells.map((p) => p[0])), ay = Math.min(...cells.map((p) => p[1]));
          cells = cells.map(([x, y]) => [x - ax, y - ay]);
          for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (cells.every(([dx, dy]) => x + dx < c.width && y + dy < c.height && !this.state.cookieCells.includes(String([x + dx, y + dy])))) return true;
          cells = cells.map(([x, y]) => [-y, x]);
        }
      }
      return false;
    }
    cookieDone() {
      const c = this.definition.cookie;
      return !!c && this.state.cookieCells.length === c.width * c.height && this.state.cookieUsed.length === c.shapes.length;
    }
  };

  // projects/tasty-travels/src/model/CakeSession.ts
  function cakeAttemptStarted(state) {
    return state.drops > 0 || (state.puzzle?.turn ?? 0) > 0;
  }
  var CakeSession = class _CakeSession {
    state;
    stage;
    campaign;
    puzzle;
    constructor(stage, campaign, mode = "tour", saved, obstacleSeed = 0) {
      this.stage = stage;
      this.campaign = campaign;
      this.state = saved ? _CakeSession.validate(saved, stage) : { stageId: stage.id, mode, phase: "playing", attemptId: "cake-" + Array.from(crypto.getRandomValues(new Uint32Array(4)), (n) => n.toString(16).padStart(8, "0")).join(""), revives: 0, obstacleSeed: integer(obstacleSeed, 0, 4294967295), cursor: 0, drops: 0, orderIndex: 0, score: 0, nextPieceId: 1, processedMerges: [], discovered: [] };
      if (stage.puzzle) this.puzzle = new CakePuzzleSession(stage.puzzle, stage.spawnSequence, this.state.puzzle);
    }
    static validate(value, stage) {
      const s = record(value);
      if (stage.puzzle && !s.puzzle) throw Error("Puzzle checkpoint state is missing.");
      if (s.stageId !== stage.id || !["tour", "free", "workshop"].includes(String(s.mode)) || !["playing", "paused", "won", "lost"].includes(String(s.phase))) throw Error("Invalid session.");
      const cursor = integer(s.cursor, 0, stage.spawnSequence.length - 1), drops = integer(s.drops, 0), orderIndex = integer(s.orderIndex, 0, stage.orders.length);
      const puzzle = stage.puzzle ? new CakePuzzleSession(stage.puzzle, stage.spawnSequence, s.puzzle) : void 0;
      const objectivesDone = !puzzle || (puzzle.definition.mechanic === "cookies" ? puzzle.cookieDone() : puzzle.objectivesDone()), finished = orderIndex === stage.orders.length && objectivesDone;
      if (s.phase === "won" !== finished || cursor !== drops % stage.spawnSequence.length) throw Error("Inconsistent session.");
      if (!Array.isArray(s.processedMerges) || s.processedMerges.some((x) => typeof x !== "string") || new Set(s.processedMerges).size !== s.processedMerges.length || !Array.isArray(s.discovered)) throw Error("Invalid merge history.");
      const discovered = s.discovered.map((x) => integer(x, 0, 9));
      const obstacleSeed = integer(s.obstacleSeed ?? 0, 0, 4294967295), attemptId = s.attemptId ?? "legacy-" + stage.id + "-" + String(s.mode) + "-" + obstacleSeed;
      if (typeof attemptId !== "string" || !/^[a-zA-Z0-9_-]{1,100}$/.test(attemptId)) throw Error("Invalid attempt identity.");
      return { stageId: stage.id, mode: s.mode, phase: s.phase, attemptId, cursor, drops, orderIndex, score: integer(s.score, 0), nextPieceId: integer(s.nextPieceId, 1), processedMerges: [...s.processedMerges], discovered: [...new Set(discovered)], revives: integer(s.revives ?? 0, 0), obstacleSeed, puzzle: puzzle?.snapshot() };
    }
    snapshot() {
      this.state.puzzle = this.puzzle?.snapshot();
      return structuredClone(this.state);
    }
    get phase() {
      return this.state.phase;
    }
    get mode() {
      return this.state.mode;
    }
    get started() {
      return this.state.drops > 0 || (this.puzzle?.state.turn ?? 0) > 0;
    }
    get heldTier() {
      return this.puzzle ? this.puzzle.held ?? 0 : this.stage.spawnSequence[this.state.cursor];
    }
    get nextTier() {
      return this.puzzle ? this.puzzle.next ?? 0 : this.stage.spawnSequence[(this.state.cursor + 1) % this.stage.spawnSequence.length];
    }
    allocatePieceId() {
      return this.state.nextPieceId++;
    }
    release() {
      if (this.phase !== "playing") return null;
      const tier = this.puzzle ? this.puzzle.launch() : this.heldTier;
      if (tier === null) return null;
      const id = this.state.nextPieceId++;
      this.state.drops++;
      this.state.cursor = this.state.drops % this.stage.spawnSequence.length;
      this.discover(tier);
      return { id, tier };
    }
    discover(tier) {
      if (!this.state.discovered.includes(tier)) this.state.discovered.push(tier);
    }
    merge(event, x = 0, y = 0) {
      const no = { accepted: false, delivered: false, bonus: 0, tip: 0, won: false };
      if (this.phase !== "playing" || this.state.processedMerges.includes(event.id)) return no;
      if (!event.id || !Number.isInteger(event.tier) || event.tier < 1 || event.tier > 9) throw Error("Invalid merge event.");
      this.state.processedMerges.push(event.id);
      this.discover(event.tier);
      const bonus = this.campaign.tiers[event.tier].mergeBonus, order = this.stage.orders[this.state.orderIndex], delivered = order?.tier === event.tier && (!this.puzzle || this.puzzle.allowsDelivery(this.state.orderIndex, x, y)), tip = delivered ? order.tip : 0;
      this.state.score += bonus + tip;
      if (delivered) this.state.orderIndex++;
      const won = this.evaluatePuzzle();
      return { accepted: true, delivered, bonus, tip, won };
    }
    evaluatePuzzle() {
      if (this.puzzle?.definition.mechanic === "cookies") {
        if (!this.puzzle.cookieDone()) return false;
        if (this.phase === "playing") {
          this.state.orderIndex = this.stage.orders.length;
          this.state.drops = this.puzzle.state.turn;
          this.state.cursor = this.state.drops % this.stage.spawnSequence.length;
        }
      }
      const won = this.state.orderIndex === this.stage.orders.length && (!this.puzzle || this.puzzle.objectivesDone());
      if (won && this.state.phase === "playing") {
        this.state.score += this.puzzle?.definition.rewardCoins ?? 0;
        this.state.phase = "won";
      }
      return this.state.phase === "won";
    }
    /** Call after ordered merge events for a simulation step so the final delivery wins ties. */
    boundary() {
      if (this.phase !== "playing") return false;
      this.state.phase = "lost";
      return true;
    }
    /** A confirmed departure also ends a paused, started attempt. */
    abandon() {
      if (this.phase === "playing" || this.phase === "paused") {
        this.state.phase = "lost";
        if (this.puzzle) this.puzzle.state.reason = "This batch was left or restarted.";
      }
    }
    pause() {
      if (this.phase === "playing") this.state.phase = "paused";
    }
    resume() {
      if (this.phase === "paused") this.state.phase = "playing";
    }
  };

  // projects/tasty-travels/src/model/DrinkRules.ts
  function drinkMerge(first, second, maximumTier = 9) {
    if (first.y < second.y || first.name !== second.name || first.tier >= maximumTier) return null;
    return { tier: first.tier + 1, coins: first.name === "beike5" ? 300 : ["beike6", "beike7", "beike8"].includes(first.name) ? 500 : 0, sound: "merge" + (first.tier + 1), order: first.name === "beike6" ? 0 : first.name === "beike8" ? 1 : null };
  }
  function contactSound(name, other) {
    if (other === "left1" || other === "left2") return null;
    if (other === "left5") return "pengTable";
    if (["beike0", "beike1", "beike2"].includes(name)) return "peng123";
    if (["beike3", "beike4"].includes(name)) return "peng45";
    return "peng67";
  }
  function crossesFailureLine(y, lineY, touched, gameEnded) {
    return touched && !gameEnded && y <= lineY;
  }
  var defaultDropTuning = { halfWidth: 256, impulse: 320, horizontalRatio: 0.5, verticalRatio: 0.8 };
  function dropImpulse(x, mass, tuning = defaultDropTuning) {
    const strength = tuning.impulse * Math.max(1, mass);
    return { x: tuning.horizontalRatio * strength * (-x / tuning.halfWidth), y: -tuning.verticalRatio * strength };
  }
  function clampDropX(x, width, left, right) {
    const maximum = right - width / 2, minimum = left + width / 2;
    if (x >= maximum) return maximum;
    if (x <= minimum) return minimum;
    return x;
  }

  // projects/tasty-travels/src/content/CakeShopCatalog.ts
  var cakeSkinFiles = { rose: "./assets/images/bakery/shop-rose-v1.png", moon: "./assets/images/bakery/shop-moon-v1.png" };

  // projects/tasty-travels/src/content/CakeStory.ts
  var scenes = [
    ["beach-arrival", 1, "arrival", 0, "A sweet surprise!", "Pip", "Our invitation is here! Three hearts give us three tries.", "First we'll learn to aim. Then match the cakes waiting on my tray.", "Build pairs into larger cakes. Our Batch plan shows every order."],
    ["beach-midpoint", 1, "midpoint", 6, "A frosty delivery", "Pip", "Some of our waiting cakes are frozen! Let's clear them too.", "Merge a pair beside the ice to crack it. Then use the cake inside.", "Clear every waiting cake and finish the pictured orders!"],
    ["beach-postcard", 1, "postcard", 20, "Warm cakes, new friends", "Pip", "The little batch is baked, and our frozen cakes are free!", "Our first postcard! There is a place for you at the festival table.", "Lulu needs help with chocolate shells and a very sticky kitchen."],
    ["citrus-arrival", 2, "arrival", 20, "Chocolate surprises", "Lulu", "Welcome! Some cakes are hiding inside chocolate shells.", "Make a matching pair beside a shell to crack one layer. The cake inside is shown.", "The cake inside will match the partner you build. Let's finish our orders!"],
    ["citrus-midpoint", 2, "midpoint", 30, "The jam spill", "Lulu", "Oops! Strawberry jam has caught some of our cakes!", "A trapped cake can still merge. Send its matching partner to clean that pocket.", "Keep a path open for each partner. We can tidy this counter together!"],
    ["citrus-postcard", 2, "postcard", 40, "A picnic packed", "Lulu", "Every shell is open, and the sticky counter is clean!", "Two postcards! Our festival friends will love your cakes.", "Bram has two picnic trays and some special serving plates waiting."],
    ["berry-arrival", 3, "arrival", 40, "Two picnic trays", "Bram", "I packed two picnic trays. Their cake pieces must stay on their own side.", "Look at both orders before launching. Which side needs this cake?", "Save room for the next partner. The divider cannot move out of our way."],
    ["berry-midpoint", 3, "midpoint", 50, "A place for each cake", "Bram", "The guests chose their own serving plates. Let's put the right cake on each one!", "This time, the final pair must meet inside its pictured plate.", "A cake made elsewhere stays in the tray. Plan where your partners will touch."],
    ["berry-postcard", 3, "postcard", 60, "A table worth sharing", "Bram", "Both picnic trays and every serving plate are ready!", "Three postcards! The long festival table is filling with friends.", "Nia has a busy oven and a moving cake counter. Let's help her next."],
    ["cocoa-arrival", 4, "arrival", 60, "The clever oven doors", "Nia", "My oven opens one side at a time. Its other side opens after your turn.", "Use an open door to prepare a partner while the other recipe waits.", "A door waits if a cake is in its way. We never squeeze a cake!"],
    ["cocoa-midpoint", 4, "midpoint", 70, "One step at a time", "Nia", "The cake counter moves a step after your turn when its next slot is clear.", "A cake in the next slot pauses the belt. Build its matching partner there.", "Watch the ghost cake and plan the next recipe. There is no timer to race."],
    ["cocoa-postcard", 4, "postcard", 80, "Ready for the concert", "Nia", "Every oven order is packed, and the cake counter is clear!", "Four postcards! Let's take the bell to the closing festival.", "First we need cookie shapes for the guests, then strawberries for the final cake."],
    ["pier-arrival", 5, "arrival", 80, "Cookies for everyone", "Pip", "The festival guests want a full tray of cookies, with no empty spaces!", "Choose a cookie, rotate it, then tap a space to preview.", "Press Place when it fits. Fill every space with no overlaps!"],
    ["pier-midpoint", 5, "midpoint", 90, "The strawberry helpers", "Lulu", "Our strawberries are sitting on cake supports. The baskets are waiting below.", "Serve the support cakes to open a path for each strawberry.", "Grow the bigger support cakes. Leave room for our festival Wedding Cake!"],
    ["pier-postcard", 5, "postcard", 100, "The table we made together", "Nia", "Ring the bell! All ten puzzle stages are finished, and the strawberries are safe!", "Five postcards, one hundred levels, and a table full of friends.", "Our little cart brought us together. There will always be another cake to share."]
  ];
  var cakeStoryScenes = scenes.map(([id, destination, kind, requiredClears, title, speaker, a, b, c]) => ({ id, destination, kind, requiredClears, title, illustrationStage: id === "beach-midpoint" ? 2 : Math.floor(requiredClears / 10) + 1, panels: [{ speaker, text: a }, { speaker: "Baker", text: b }, { speaker, text: c }] }));
  function cakeStoryAvailable(scene, clears) {
    return clears >= scene.requiredClears;
  }
  function pendingCakeStory(progress, clears) {
    const active = cakeStoryScenes.find((scene) => scene.id === progress.scene && cakeStoryAvailable(scene, clears));
    return active ?? cakeStoryScenes.find((scene) => cakeStoryAvailable(scene, clears) && !progress.seen.includes(scene.id) && !progress.skipped?.includes(scene.id));
  }

  // projects/tasty-travels/src/model/CakeProfile.ts
  var cakeDecorations = [
    { id: "awning", destination: 1, price: 1e3, slot: "roof" },
    { id: "lanterns", destination: 2, price: 3e3, slot: "light" },
    { id: "bunting", destination: 3, price: 12e3, slot: "trim" },
    { id: "bell", destination: 4, price: 35e3, slot: "bell" },
    { id: "canopy", destination: 5, price: 6e4, slot: "roof" }
  ];

  // projects/tasty-travels/src/gameplay/CakeRuntime.ts
  var globals = globalThis;
  var switching = false;
  var freshObstacleSeed = () => crypto.getRandomValues(new Uint32Array(1))[0];
  var seedFor = (stage) => stage.puzzle ? stage.puzzle.level * 65537 : freshObstacleSeed();
  function cakeRuntime() {
    return globals.cakeRuntime;
  }
  function activateCakeRun(next, level) {
    globals.cakeRuntime = next;
    globals.drinkLevel = level;
    sessionStorage.setItem("new01.cake.mode", next.session.snapshot().mode === "tour" ? "tour" : "workshop");
    sessionStorage.setItem("new01.cake.stage", next.session.stage.id);
  }
  function cakeInputAllowed() {
    const r = cakeRuntime();
    return !!r && !r.lifeBlocked && r.session.phase === "playing" && (r.session.mode !== "tour" || r.profile.lives > 0);
  }
  function commitCakeWin() {
    const runtime = cakeRuntime();
    if (!runtime?.pendingWin) return true;
    try {
      runtime.banked = runtime.profile.complete(runtime.session.snapshot());
      runtime.pendingWin = false;
      return true;
    } catch (error) {
      runtime.profile.notice = "Progress could not save. " + (error instanceof Error ? error.message : String(error));
      return false;
    }
  }
  function mergeCake(tier, x = 0, y = 0) {
    const runtime = cakeRuntime();
    if (!runtime) return;
    const result = runtime.session.merge({ id: "merge-" + runtime.mergeSerial++, tier }, x, y);
    if (result.won) {
      runtime.pendingWin = true;
      commitCakeWin();
    }
    return result;
  }
  function failCake() {
    const runtime = cakeRuntime();
    if (runtime?.session.boundary()) {
      const key = "new01.cake.failures." + runtime.session.stage.id;
      sessionStorage.setItem(key, String(Number(sessionStorage.getItem(key) ?? 0) + 1));
    }
  }
  function changeRun(stage, mode, drop, saved) {
    const current = cakeRuntime();
    if (!current || switching || !commitCakeWin()) return;
    const retry = () => changeRun(stage, mode, drop, saved), state = current.session.snapshot();
    try {
      if (state.mode === "tour" && state.phase === "lost" && !current.profile.attemptCharged(state.attemptId)) {
        window.dispatchEvent(new Event("cake:save-now"));
        if (!current.profile.attemptCharged(state.attemptId)) throw Error("Save this failed attempt before starting another.");
      }
      if (mode === "tour" && !saved) {
        const old = current.profile.snapshot().tour, live = state.mode === "tour" ? state : void 0, id = live?.attemptId ?? old?.session.attemptId;
        if (id) {
          current.profile.abandonTourAttempt(id, live);
          if (live && cakeAttemptStarted(live) && ["playing", "paused"].includes(live.phase)) {
            current.session.abandon();
            current.lifeBlocked = true;
          }
        }
      }
    } catch (error) {
      current.profile.notice = "Progress could not save. " + (error instanceof Error ? error.message : String(error));
      window.dispatchEvent(new CustomEvent("cake:transition-failed", { detail: { message: current.profile.notice, retry } }));
      return;
    }
    const needsLife = mode === "tour" && (!saved || ["playing", "paused"].includes(saved.session.phase));
    if (needsLife && (current.profile.snapshot().lives ?? 0) <= 0) {
      current.lifeBlocked = current.session.mode === "tour";
      window.dispatchEvent(new CustomEvent("cake:out-of-lives", { detail: { retry } }));
      return;
    }
    const next = { campaign: current.campaign, profile: current.profile, session: new CakeSession(stage, current.campaign, mode, saved?.session, seedFor(stage)), lifeBlocked: mode === "tour" && (current.profile.snapshot().lives ?? 0) <= 0, banked: saved?.banked ?? 0, mergeSerial: saved?.session.processedMerges.length ?? 0, resultCuePlayed: !!saved && ["won", "lost"].includes(saved.session.phase), restore: saved };
    const level = { id: stage.id, spawnSequence: stage.spawnSequence, orders: stage.orders, drop };
    if (!globals.cakeSwitchStage) {
      window.dispatchEvent(new CustomEvent("cake:transition-failed", { detail: { message: "The bakery is still preparing. Try again.", retry } }));
      return;
    }
    switching = true;
    void globals.cakeSwitchStage(next, level).then(() => {
      switching = false;
    }).catch((error) => {
      switching = false;
      window.dispatchEvent(new CustomEvent("cake:transition-failed", { detail: { message: error instanceof Error ? error.message : String(error), retry } }));
    });
  }
  function restartCake() {
    const runtime = cakeRuntime();
    if (!runtime) return;
    const level = globals.drinkLevel;
    changeRun(runtime.session.stage, runtime.session.snapshot().mode, level?.drop ?? { ...defaultDropTuning });
  }
  function navigateCake(id, restart = true) {
    const runtime = cakeRuntime(), saved = runtime?.profile.snapshot().tour;
    if (runtime && !runtime.profile.unlocked(id)) return;
    const go = (fresh) => {
      const stage = runtime?.campaign.stages.find((stage2) => stage2.id === id);
      if (!stage) return;
      changeRun(stage, "tour", { ...defaultDropTuning }, !fresh && saved?.session.stageId === id ? saved : void 0);
    };
    const active = saved && ["playing", "paused"].includes(saved.session.phase) && cakeAttemptStarted(saved.session);
    if (active && saved.session.stageId === id) {
      go(false);
      return;
    }
    if (active && restart) {
      confirmCakeAction("Replace this started Story batch? It costs one life. Cancel keeps it ready to resume.", () => go(true));
      return;
    }
    go(restart);
  }

  // projects/tasty-travels/src/gameplay/CakeTrayWalls.ts
  function measureCakeTrayWalls(value) {
    const host5 = value, cc = globalThis.cc;
    const parent = host5.dikuang.getChildByName("shu")?.getChildByName("left");
    if (!parent) throw Error("Missing tray wall group.");
    const face = (name, side) => {
      const node = parent.getChildByName(name);
      if (!node) throw Error("Missing tray wall " + name);
      const collider = node.getComponent(cc.PhysicsBoxCollider), x = collider.offset.x + side * collider.size.width / 2;
      const point = (y) => host5.itemParent.convertToNodeSpaceAR(node.convertToWorldSpaceAR(cc.v2(x, collider.offset.y + y)));
      return { bottom: point(-collider.size.height / 2), top: point(collider.size.height / 2) };
    };
    return { left: face("left1", 1), right: face("left2", -1) };
  }

  // projects/tasty-travels/src/model/CakeTraySpace.ts
  var cakeLowerRailExtension = 32;
  function cakeWallX(face, y) {
    const height = face.top.y - face.bottom.y;
    if (!Number.isFinite(height) || Math.abs(height) < 1e-3) throw Error("Tray wall has no vertical extent.");
    return face.bottom.x + (face.top.x - face.bottom.x) * (y - face.bottom.y) / height;
  }
  function cakeTrayLimits(walls, y) {
    return { left: cakeWallX(walls.left, y), right: cakeWallX(walls.right, y) };
  }
  function cakeTrayArea(walls, bottom, top) {
    const low = cakeTrayLimits(walls, bottom), high = cakeTrayLimits(walls, top);
    return (low.right - low.left + (high.right - high.left)) * (top - bottom) / 2;
  }

  // projects/tasty-travels/src/model/CakeObstaclePlanner.ts
  var pinAspect = 460 / 2132;
  var limits = (tray, y) => tray.walls ? cakeTrayLimits(tray.walls, y) : { left: tray.left, right: tray.right };
  var trayArea = (tray) => tray.walls ? cakeTrayArea(tray.walls, tray.failureLine, tray.ceiling) : (tray.right - tray.left) * (tray.ceiling - tray.failureLine);
  function planCakeObstacles(stage, service, seed, rules, tray) {
    const empty = { version: 2, seed, service, obstacles: [], aimX: 0, lane: "middle", largestTier: 0, clearance: rules?.clearance ?? 14, reservedWidth: 0, occupiedFraction: 0, reason: "Clear teaching tray" };
    if (!rules || service < rules.startService) return empty;
    if (tray.cakes.length !== 10 || tray.right <= tray.left || tray.ceiling <= tray.failureLine) throw Error("Invalid measured tray.");
    let state = (seed ^ Math.imul(service, 2654435761)) >>> 0;
    const random = () => {
      state = Math.imul(state, 1664525) + 1013904223 >>> 0;
      return state / 4294967296;
    };
    const incoming = Math.max(...stage.spawnSequence), parked = Math.max(...stage.orders.map((order) => order.tier - 1)), largestTier = Math.max(incoming, parked), footprint = tray.cakes[largestTier], radius = footprint.width / 2, halfHeight = footprint.height / 2, clearance = rules.clearance, center = (tray.left + tray.right) / 2;
    const inputWidth = Math.max(...stage.spawnSequence.map((tier) => tray.cakes[tier].inputWidth)), lowAim = tray.launchLeft + inputWidth / 2, highAim = tray.launchRight - inputWidth / 2;
    const desired = center + [-1, 0, 1][Math.floor(random() * 3)] * Math.min(100, (tray.right - tray.left - footprint.width - 2 * clearance) / 2), aimX = Math.max(lowAim, Math.min(highAim, desired));
    const lane = aimX < center - 26 ? "left" : aimX > center + 26 ? "right" : "middle";
    const maxWidth = 196, minWidth = 72, maxHalfPin = maxWidth * pinAspect / 2;
    const minY = Math.max(tray.failureLine + rules.bottomBuffer + halfHeight + maxHalfPin, tray.waitingY + halfHeight + maxHalfPin + clearance), maxY = tray.ceiling - clearance - maxHalfPin;
    if (minY >= maxY) return { ...empty, largestTier, aimX, lane, reason: "No safe equipment zone; kept tray clear" };
    const area = trayArea(tray);
    for (let attempt = 0; attempt < 8; attempt++) {
      const y = Math.round(minY + (maxY - minY) * (attempt === 0 ? 0.35 + random() * 0.45 : random() * 0.4)), pathX = aimX * (1 - 418e-6 * (y - tray.waitingY)), edge = limits(tray, y + maxHalfPin), required = radius + clearance, availableLeft = pathX - required - edge.left, availableRight = edge.right - pathX - required;
      const sides = availableLeft >= availableRight ? [-1, 1] : [1, -1], budget = Math.min(rules.maxPieces, service < rules.startService + 6 || stage.orders.length < 2 ? 1 : 2), obstacles = [];
      let occupied = 0;
      for (const side of sides) {
        if (obstacles.length >= budget) break;
        const available = side < 0 ? availableLeft : availableRight, width = Math.floor(Math.min(maxWidth, available) * (0.88 + random() * 0.12));
        if (width < minWidth) continue;
        const height = width * pinAspect, actual = limits(tray, y + height / 2), x = side < 0 ? actual.left + width / 2 : actual.right - width / 2;
        if (occupied + width * height > area * rules.maxAreaFraction) continue;
        obstacles.push({ id: side < 0 ? "left-shelf" : "right-shelf", x, y, width, angle: 0 });
        occupied += width * height;
      }
      const board = { version: 2, seed, service, obstacles, aimX, lane, largestTier, clearance, reservedWidth: footprint.width + clearance * 2, occupiedFraction: occupied / area, reason: "Edge equipment reserves a clear route for " + stage.orders.length + " orders" };
      if (obstacles.length && cakeObstacleBoardSafe(board, tray, rules)) return board;
    }
    return { ...empty, largestTier, aimX, lane, reservedWidth: footprint.width + clearance * 2, reason: "Equipment would obstruct the largest cake or angled walls; kept tray clear" };
  }
  function cakeObstacleBoardSafe(board, tray, rules) {
    const shape = tray.cakes[board.largestTier], radius = shape.width / 2;
    if (board.obstacles.length > rules.maxPieces || board.occupiedFraction > rules.maxAreaFraction + 1e-8) return false;
    for (const pin of board.obstacles) {
      const height = pin.width * pinAspect, pathX = board.aimX * (1 - 418e-6 * (pin.y - tray.waitingY)), left = pin.x - pin.width / 2, right = pin.x + pin.width / 2;
      const edge = limits(tray, pin.y + height / 2);
      if (left < edge.left - 0.01 || right > edge.right + 0.01 || pin.y + height / 2 > tray.ceiling - rules.clearance + 0.01 || pin.y - height / 2 - shape.height / 2 < tray.failureLine + rules.bottomBuffer - 0.01) return false;
      if (!(right <= pathX - radius - rules.clearance + 0.01 || left >= pathX + radius + rules.clearance - 0.01)) return false;
      if (Math.abs(left - edge.left) > 0.01 && Math.abs(right - edge.right) > 0.01) return false;
    }
    return true;
  }

  // projects/tasty-travels/src/gameplay/CakeObstacles.ts
  var shared2 = globalThis;
  function currentCakeObstacleBoard() {
    return shared2.cakeObstacleBoard;
  }
  var child = (node, name) => {
    const result = node.getChildByName(name);
    if (!result) throw Error("Missing tray geometry: " + name);
    return result;
  };
  function measureCakeObstacleTray(host5) {
    const cc = shared2.cc, items = host5.itemParent, group = child(child(host5.dikuang, "shu"), "left"), position = (node) => items.convertToNodeSpaceAR(node.convertToWorldSpaceAR(cc.v2(0, 0))), ceiling = child(group, "left5"), measured = measureCakeTrayWalls(host5), round = (value) => Math.round(value * 1e3) / 1e3, point = (p) => ({ x: round(p.x), y: round(p.y) }), face = (f) => ({ bottom: point(f.bottom), top: point(f.top) }), walls = { left: face(measured.left), right: face(measured.right) }, middle = cakeTrayLimits(walls, 0), waitingY = round(position(host5.bronPoint).y), launch = cakeTrayLimits(walls, waitingY);
    const ceilingShape = ceiling.getComponent(cc.PhysicsBoxCollider), ceilingBottom = items.convertToNodeSpaceAR(ceiling.convertToWorldSpaceAR(cc.v2(ceilingShape.offset.x, ceilingShape.offset.y - ceilingShape.size.height / 2))).y;
    return { walls, left: round(middle.left), right: round(middle.right), ceiling: round(ceilingBottom), failureLine: round(position(child(host5.gameView, "hongxian")).y), waitingY, launchLeft: round(launch.left), launchRight: round(launch.right), cakes: host5.spTool.map((node) => {
      const sp = child(node, "sp");
      return { width: round((sp.width + Math.abs(sp.x) * 2) * node.scale), height: round((sp.height + Math.abs(sp.y) * 2) * node.scale), inputWidth: round(sp.width * node.scale + Math.abs(sp.x * node.scale) * 2) };
    }) };
  }
  function installCakeObstacles(host5, stage, campaign, seed, enabled = true) {
    const items = host5.itemParent, parent = items.parent;
    if (!parent) return;
    const cc = shared2.cc, old = parent.getChildByName("CakeObstacles");
    if (old) {
      for (const node of old.children) node.getComponent(cc.PhysicsBoxCollider).enabled = false;
      old.active = false;
      old.parent = null;
      old.destroy();
    }
    const tray = measureCakeObstacleTray(host5), service = campaign.stages.findIndex((candidate) => candidate.id === stage.id) + 1, board = planCakeObstacles(stage, service, seed, enabled ? campaign.obstacleRules : void 0, tray);
    shared2.cakeObstacleBoard = board;
    shared2.cakeObstacleGeometry = tray;
    if (!board.obstacles.length) return;
    if (!shared2.cakeObstacleFrame) {
      const image = shared2.cakeObstacleImage;
      if (!image) throw Error("Obstacle artwork is not ready.");
      const texture = new cc.Texture2D();
      texture.initWithElement(image);
      texture.handleLoadedTexture();
      shared2.cakeObstacleFrame = new cc.SpriteFrame(texture, cc.rect(20, 150, image.naturalWidth - 40, 460), false, cc.v2(0, 0), cc.size(image.naturalWidth - 40, 460));
    }
    const group = new cc.Node("CakeObstacles");
    group.parent = parent;
    group.zIndex = items.zIndex;
    group.setSiblingIndex(items.getSiblingIndex());
    for (const pin of board.obstacles) {
      const node = new cc.Node("cake-obstacle-" + pin.id);
      node.parent = group;
      node.x = pin.x;
      node.y = pin.y;
      const sprite2 = node.addComponent(cc.Sprite);
      sprite2.spriteFrame = shared2.cakeObstacleFrame;
      sprite2.sizeMode = cc.Sprite.SizeMode.CUSTOM;
      node.width = pin.width;
      node.height = pin.width * 460 / 2132;
      const body = node.addComponent(cc.RigidBody);
      body.type = 0;
      const collider = node.addComponent(cc.PhysicsBoxCollider);
      collider.size = cc.size(node.width * 0.96, node.height * 0.78);
      collider.friction = 0.35;
      collider.restitution = 0;
      collider.apply();
    }
  }

  // projects/tasty-travels/src/rendering/CakeDestinations.ts
  var names = ["beach", "citrus", "berry", "cocoa", "starlight"];
  function destinationScene(id, orientation) {
    const key = names[id - 1];
    if (!key) throw Error("Unknown cake destination.");
    return "./assets/images/bakery/bakery-" + key + "-v2.png";
  }
  function destinationPicture(id) {
    const image = document.createElement("img");
    image.src = destinationScene(id, "landscape");
    image.alt = "";
    image.style.cssText = "display:block;width:100%;aspect-ratio:2/1;object-fit:cover";
    return image;
  }
  function postcardPanorama(collected) {
    const row = document.createElement("div");
    row.style.cssText = "display:flex;width:100%;aspect-ratio:3/1;flex:none";
    row.setAttribute("aria-label", collected.length + " of 5 postcards");
    for (let i = 0; i < 5; i++) {
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.style.cssText = "width:20%;height:100%;flex:none";
      svg.setAttribute("viewBox", [i * 434.4, 0, 434.4, 724].join(" "));
      svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
      if (collected.includes(i + 1)) {
        const id = cakeGraphicId("postcard"), defs = document.createElementNS(svg.namespaceURI, "defs"), clip = document.createElementNS(svg.namespaceURI, "clipPath"), box = document.createElementNS(svg.namespaceURI, "rect"), image = document.createElementNS(svg.namespaceURI, "image");
        clip.setAttribute("id", id);
        for (const [key, value] of Object.entries({ x: i * 434.4, y: 0, width: 434.4, height: 724 })) box.setAttribute(key, String(value));
        clip.append(box);
        defs.append(clip);
        image.setAttribute("href", "./assets/images/destinations/postcard-panorama-v1.png");
        image.setAttribute("width", "2172");
        image.setAttribute("height", "724");
        image.setAttribute("clip-path", "url(#" + id + ")");
        svg.append(defs, image);
      }
      row.append(svg);
    }
    return row;
  }
  function hostPicture(destination, celebrate = false) {
    const index = Math.min(destination - 1, 3), inset = index === 3 && celebrate ? 24 : 0, x = index * 443.5 + inset, y = celebrate ? 443.5 : 0, width = 443.5 - inset;
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"), image = document.createElementNS(svg.namespaceURI, "image"), defs = document.createElementNS(svg.namespaceURI, "defs"), clip = document.createElementNS(svg.namespaceURI, "clipPath"), rect = document.createElementNS(svg.namespaceURI, "rect"), id = cakeGraphicId("host");
    svg.setAttribute("viewBox", [x, y, width, 443.5].join(" "));
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    svg.setAttribute("aria-hidden", "true");
    clip.setAttribute("id", id);
    for (const [key, value] of Object.entries({ x, y, width, height: 443.5 })) rect.setAttribute(key, String(value));
    clip.append(rect);
    defs.append(clip);
    image.setAttribute("href", "./assets/images/destinations/hosts-v1.png");
    image.setAttribute("width", "1774");
    image.setAttribute("height", "887");
    image.setAttribute("clip-path", "url(#" + id + ")");
    svg.append(defs, image);
    svg.style.cssText = "width:104px;height:104px;flex:none;align-self:center";
    return svg;
  }

  // projects/tasty-travels/src/rendering/CakeCollisionShape.ts
  function cakePolygonArea(points) {
    return Math.abs(points.reduce((sum, p, i) => {
      const next = points[(i + 1) % points.length];
      return sum + p.x * next.y - next.x * p.y;
    }, 0)) / 2;
  }

  // projects/tasty-travels/src/rendering/DrinkSkin.ts
  function activeCakeKitchen() {
    const runtime = cakeRuntime(), skin = runtime?.profile.snapshot().commerce.skin ?? "classic";
    return skin === "classic" ? destinationScene(runtime?.session.stage.destination ?? 1, "portrait") : cakeSkinFiles[skin];
  }
  var kitchenHost = globalThis;
  async function refreshCakeKitchen(prepared) {
    const binding = kitchenHost.cakeKitchenBinding;
    if (!binding) return;
    const serial = ++binding.serial, image = prepared ?? new Image();
    if (!prepared) image.src = activeCakeKitchen();
    await image.decode();
    if (serial !== binding.serial) return;
    const texture = new binding.cc.Texture2D();
    texture.initWithElement(image);
    texture.handleLoadedTexture();
    const walk = (node) => {
      if (node.name === "bg" || node.name === "bg1") {
        const ratio = node.width / node.height;
        let width = image.naturalWidth, height = image.naturalHeight;
        if (width / height > ratio) width = height * ratio;
        else height = width / ratio;
        const component3 = node.getComponent(binding.cc.Sprite);
        component3.spriteFrame = new binding.cc.SpriteFrame(texture, binding.cc.rect((image.naturalWidth - width) / 2, (image.naturalHeight - height) / 2, width, height), false, binding.cc.v2(0, 0), binding.cc.size(width, height));
      }
      for (const child4 of node.children) walk(child4);
    };
    walk(binding.root);
    document.documentElement.dataset.cakeKitchen = cakeRuntime()?.profile.snapshot().commerce.skin ?? "classic";
  }
  var ownedFrames = /* @__PURE__ */ new WeakSet();
  var isDrinkSkinOwned = (node) => ownedFrames.has(node);
  var orderHomes = /* @__PURE__ */ new WeakMap();
  function layoutDrinkSkin(value, width, height) {
    const root = value, role = root.getChildByName("role"), rear = role?.getChildByName("order1"), front = role?.getChildByName("order0");
    if (!rear || !front)
      return;
    if (!orderHomes.has(rear))
      orderHomes.set(rear, rear.y);
    rear.y = front.opacity === 0 ? front.y : orderHomes.get(rear) - (height / width > 2 ? 55 : 0);
  }
  var skinWindows = [
    [30, 144, 310, 227],
    [367, 133, 328, 240],
    [711, 126, 331, 237],
    [1064, 112, 341, 268],
    [1422, 129, 335, 239],
    [13, 512, 342, 274],
    [369, 505, 319, 281],
    [710, 516, 332, 275],
    [1064, 501, 342, 291],
    [1419, 500, 346, 289],
    [649, 658, 262, 262],
    [1008, 647, 168, 282],
    [14, 956, 282, 278],
    [309, 1015, 315, 186],
    [641, 965, 284, 267],
    [936, 991, 302, 216]
  ];
  var sourceDrinkSizes = [[118, 95], [141, 117], [131, 125], [138, 140], [181, 194], [221, 208], [243, 261], [301, 296], [475, 400], [565, 589]];
  function fitDrinkPreview(node, tier) {
    const rect = skinWindows[tier], box = sourceDrinkSizes[tier];
    if (!rect || !box)
      return;
    const scale = Math.min(box[0] / rect[2], box[1] / rect[3]);
    node.width = rect[2] * scale;
    node.height = rect[3] * scale;
    node.x = 0;
  }
  function applyDrinkSkin(value, rootValue) {
    const cc = value, root = rootValue, images2 = window.drinkSkinImages;
    if (!images2)
      throw Error("Drink artwork was not decoded before scene startup.");
    const textures2 = images2.map((image) => {
      const texture = new cc.Texture2D();
      texture.initWithElement(image);
      texture.handleLoadedTexture();
      return texture;
    });
    const frame = (index) => {
      const [x, y, w, h] = skinWindows[index];
      return new cc.SpriteFrame(textures2[index < 10 ? 4 : 2], cc.rect(x, y, w, h), false, cc.v2(0, 0), cc.size(w, h));
    };
    const sprite2 = (node) => node.getComponent(cc.Sprite);
    const fit = (node, index) => {
      const component3 = sprite2(node);
      if (!component3)
        return;
      const [, , w, h] = skinWindows[index], scale = Math.min(node.width / w, node.height / h);
      component3.sizeMode = cc.Sprite.SizeMode.CUSTOM;
      component3.type = 0;
      component3.spriteFrame = frame(index);
      node.width = w * scale;
      node.height = h * scale;
    };
    const slice = (node, index, inset) => {
      const component3 = sprite2(node) ?? node.addComponent(cc.Sprite), art = frame(index);
      art.insetLeft = art.insetRight = art.insetTop = art.insetBottom = inset;
      component3.sizeMode = cc.Sprite.SizeMode.CUSTOM;
      component3.spriteFrame = art;
      component3.type = cc.Sprite.Type.SLICED;
    };
    const child4 = (parent, name, x, y, w, h) => {
      const node = new cc.Node(name);
      node.parent = parent;
      node.x = x;
      node.y = y;
      node.width = w;
      node.height = h;
      return node;
    };
    const icon = (parent, name, index, x, y, w, h) => {
      const node = child4(parent, name, x, y, w, h);
      node.addComponent(cc.Sprite);
      fit(node, index);
      return node;
    };
    const text = (parent, name, content, x, y, w, h, font) => {
      const node = child4(parent, name, x, y, w, h), label = node.addComponent(cc.Label);
      label.string = content;
      label.fontSize = font;
      label.lineHeight = font + 4;
      label.horizontalAlign = 1;
      label.verticalAlign = 1;
      label.overflow = 1;
      node.width = w;
      node.height = h;
      node.color = cc.color(64, 74, 69);
    };
    const panel = (parent, vertical, hud = false) => {
      const rect = hud ? [23, 137, 1211, 523] : [16, 889, 1223, 289], [x, y, w, h] = rect;
      const node = child4(parent, "cozy-panel", 0, 0, 0, 0), component3 = node.addComponent(cc.Sprite);
      const scale = Math.min((vertical ? parent.height : parent.width) / w, (vertical ? parent.width : parent.height) / h);
      component3.sizeMode = cc.Sprite.SizeMode.CUSTOM;
      component3.spriteFrame = new cc.SpriteFrame(textures2[3], cc.rect(x, y, w, h), false, cc.v2(0, 0), cc.size(w, h));
      node.width = w * scale;
      node.height = h * scale;
      if (vertical)
        node.angle = 90;
      sprite2(parent).enabled = false;
    };
    const walk = (node, path) => {
      const here = path + "/" + node.name;
      const label = node.getComponent(cc.Label);
      if (label && /^NEXT$/i.test(label.string)) {
        node.color = cc.color(64, 74, 69);
        const outline = node.getComponent(cc.LabelOutline);
        if (outline)
          outline.enabled = false;
      }
      if (node.name === "bg" || node.name === "bg1") {
        const index = node.name === "bg" ? 0 : 1, image = images2[index], ratio = node.width / node.height;
        let width = image.naturalWidth, height = image.naturalHeight;
        if (width / height > ratio)
          width = height * ratio;
        else
          height = width / ratio;
        const component3 = sprite2(node);
        component3.sizeMode = cc.Sprite.SizeMode.CUSTOM;
        component3.spriteFrame = new cc.SpriteFrame(textures2[index], cc.rect((image.naturalWidth - width) / 2, (image.naturalHeight - height) / 2, width, height), false, cc.v2(0, 0), cc.size(width, height));
      }
      const drink = /\/beike(\d+)\/sp$/.exec(here);
      if (drink) {
        fit(node, Number(drink[1]));
      }
      const light = /\/beike(\d+)\/light$/.exec(here);
      if (light) {
        const tier = Number(light[1]), art = node.parent?.getChildByName("sp");
        fit(node, tier);
        if (art) {
          fit(art, tier);
          Object.assign(node, { width: art.width, height: art.height, x: art.x, y: art.y });
        }
      }
      if (node.name === "beike9" && sprite2(node))
        sprite2(node).enabled = false;
      if (/\/(beikeTeach|toolNode|toolNode2)\/sp$/.test(here))
        fit(node, 0);
      if (node.name === "NextTool" || node.name === "NextToolH")
        slice(node, 12, 54);
      if (/\/coin(H)?\/coin(H)?$/.test(here)) {
        panel(node, false, true);
        icon(node, "cozy-coin", 10, -node.width / 2 + 48, 0, 67, 67);
      }
      if (node.name === "ic_coin")
        sprite2(node).enabled = false;
      if (node.name === "coinSp")
        fit(node, 10);
      if (node.name === "jiazi")
        fit(node, 11);
      if (node.name === "ok")
        fit(node, 14);
      if (/\/hand\/hand$/.test(here)) {
        fit(node, 15);
        node.angle = 75;
      }
      if (/\/ban\/(heng|veng)$/.test(here) || /\/tip1\/(heng|veng)$/.test(here)) {
        const vertical = node.name === "veng" && node.height > node.width;
        for (const entry of node.children)
          entry.active = false;
        panel(node, vertical);
        const count = 10, padding = vertical ? 18 : 20, available = (vertical ? node.height : node.width) - padding * 2, step = available / count;
        for (let i = 0; i < count; i++)
          icon(node, "cozy-tier-" + i, i, vertical ? 0 : -available / 2 + step * (i + 0.5), vertical ? available / 2 - step * (i + 0.5) : 0, vertical ? node.width * 0.72 : step * 0.8, vertical ? step * 0.84 : node.height * 0.72);
      }
      if (/\/role\/order[01]\/order[12]$/.test(here)) {
        ownedFrames.add(node);
        const second = here.includes("/order1/order2");
        slice(node, 12, 54);
        text(node, "cozy-order-title", "ORDER", 0, 190, 300, 70, 54);
        icon(node, "cozy-order-drink", second ? 9 : 7, 0, 8, 265, 290);
        icon(node, "cozy-order-reward", 10, -94, -201, 54, 54);
        text(node, "cozy-order-value", second ? "600" : "500", 40, -196, 190, 92, 80);
      }
      for (const entry of [...node.children])
        walk(entry, here);
    };
    walk(root, "");
    const align = (node) => {
      const match = /^beike([0-9])$/.exec(node.name), sp = node.getChildByName("sp"), shape = node.getComponent(cc.PhysicsPolygonCollider);
      if (match && sp && shape) {
        const hull = window.cakeCollisionHulls?.[Number(match[1])];
        if (!hull) throw Error("Missing cake silhouette.");
        const oldArea = cakePolygonArea(shape.points), points = hull.map((p) => ({ x: sp.x + (p.x - sp.anchorX) * sp.width, y: sp.y + (p.y - sp.anchorY) * sp.height })), area = cakePolygonArea(points);
        if (!(oldArea > 0 && area > 0)) throw Error("Invalid cake collider area.");
        shape.density *= oldArea / area;
        shape.offset = cc.v2(0, 0);
        shape.points = points.map((p) => cc.v2(p.x, p.y));
      }
      for (const child5 of node.children) align(child5);
    };
    align(root);
    kitchenHost.cakeKitchenBinding = { cc, root, serial: 0 };
    document.documentElement.dataset.cakeKitchen = cakeRuntime()?.profile.snapshot().commerce.skin ?? "classic";
    window.drinkSkinReady = true;
  }
  function updateCakeOrders(value, rootValue) {
    const runtime = cakeRuntime();
    if (!runtime) return;
    const cc = value, root = rootValue, role = root.getChildByName("role");
    if (!role) return;
    const state = runtime.session.snapshot();
    for (let slot = 0; slot < 2; slot++) {
      let find2 = function(node, name) {
        if (node.name === name) return node;
        for (const child4 of node.children) {
          const result = find2(child4, name);
          if (result) return result;
        }
        return null;
      };
      var find = find2;
      const card = role.getChildByName("order" + slot);
      if (!card) continue;
      const order = runtime.session.stage.orders[state.orderIndex + slot];
      card.active = !!order;
      if (!order) continue;
      const panel = card.getChildByName("order" + (slot + 1));
      if (!panel) continue;
      const icon = panel.getChildByName("cozy-order-drink"), reward = panel.getChildByName("cozy-order-value"), title = panel.getChildByName("cozy-order-title");
      const sample = find2(root, "cozy-tier-" + order.tier);
      if (icon && sample) {
        const a = icon.getComponent(cc.Sprite), b = sample.getComponent(cc.Sprite);
        a.spriteFrame = b.spriteFrame;
        const scale = Math.min(265 / sample.width, 290 / sample.height);
        icon.width = sample.width * scale;
        icon.height = sample.height * scale;
      }
      if (reward) reward.getComponent(cc.Label).string = String(order.tip);
      if (title) title.getComponent(cc.Label).string = state.orderIndex + slot + 1 + " / " + runtime.session.stage.orders.length;
      const check = card.getChildByName("ok");
      if (check) check.active = false;
    }
  }

  // projects/tasty-travels/src/editor/CakeArtwork.ts
  function cakeGraphic(tier) {
    const rect = skinWindows[tier];
    if (tier < 0 || tier > 9 || !rect) throw Error("Unknown cake.");
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"), image = document.createElementNS(svg.namespaceURI, "image");
    svg.setAttribute("viewBox", rect.join(" "));
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    svg.setAttribute("overflow", "hidden");
    svg.setAttribute("aria-hidden", "true");
    const defs = document.createElementNS(svg.namespaceURI, "defs"), clip = document.createElementNS(svg.namespaceURI, "clipPath"), box = document.createElementNS(svg.namespaceURI, "rect"), id = cakeGraphicId("cake-clip");
    clip.setAttribute("id", id);
    for (const [key, value] of Object.entries({ x: rect[0], y: rect[1], width: rect[2], height: rect[3] })) box.setAttribute(key, String(value));
    clip.append(box);
    defs.append(clip);
    image.setAttribute("clip-path", "url(#" + id + ")");
    image.setAttribute("href", "./assets/images/cakes/cake-tiers-v2.png");
    image.setAttribute("width", "1774");
    image.setAttribute("height", "887");
    svg.append(defs, image);
    return svg;
  }

  // projects/tasty-travels/src/editor/CakeLifeArt.ts
  function cakeLifeHeart(full) {
    const ns2 = "http://www.w3.org/2000/svg", svg = document.createElementNS(ns2, "svg"), image = document.createElementNS(ns2, "image"), defs = document.createElementNS(ns2, "defs"), clip = document.createElementNS(ns2, "clipPath"), rect = document.createElementNS(ns2, "rect"), id = cakeGraphicId("life-heart"), x = full ? 0 : 627;
    svg.setAttribute("viewBox", [x, 320, 627, 580].join(" "));
    svg.dataset.full = String(full);
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    svg.setAttribute("overflow", "hidden");
    svg.setAttribute("aria-hidden", "true");
    clip.id = id;
    for (const [key, value] of Object.entries({ x, y: 320, width: 627, height: 580 })) rect.setAttribute(key, String(value));
    clip.append(rect);
    defs.append(clip);
    image.setAttribute("href", "./assets/images/bakery/heart-lives-v1.png");
    image.setAttribute("width", "1254");
    image.setAttribute("height", "1254");
    image.setAttribute("clip-path", "url(#" + id + ")");
    svg.append(defs, image);
    return svg;
  }
  function cakeLifeMeter(lives, size = 44) {
    const row = document.createElement("div");
    row.style.cssText = "display:flex;justify-content:center;align-items:center;gap:6px;flex:none";
    row.setAttribute("role", "img");
    row.setAttribute("aria-label", lives + " Story lives available");
    row.dataset.storyLives = String(lives);
    for (let i = 0; i < 3; i++) {
      const heart = cakeLifeHeart(i < lives);
      heart.style.cssText = "width:" + size + "px;height:" + size + "px;flex:none";
      row.append(heart);
    }
    return row;
  }

  // projects/tasty-travels/src/platform/CakeFilmPlayer.ts
  async function playCakeFilmFrames(parent, status, finished, progress, reward = "250 coins") {
    const response = await fetch("./content/cake-film-frames.json");
    if (!response.ok) throw Error("Film frames unavailable.");
    const film = await response.json();
    if (!Number.isFinite(film.fps) || film.fps < 1 || !film.frames.length) throw Error("Invalid film.");
    const image = new Image();
    image.alt = "Bakery spotlight video";
    image.style.cssText = "width:100%;height:100%;min-height:0;object-fit:contain;flex:1";
    parent.prepend(image);
    image.dataset.filmPlayer = "frames";
    let closed = false, index = 0, raf = 0, last = 0, accumulated = 0, loading = false, frameURL;
    const display = async () => {
      loading = true;
      const blob = await (await fetch(film.frames[index])).blob();
      if (closed) return;
      const previous = frameURL;
      frameURL = URL.createObjectURL(blob);
      image.src = frameURL;
      try {
        await image.decode();
        if (!closed) progress?.(index / film.fps);
      } catch (error) {
        URL.revokeObjectURL(frameURL);
        throw error;
      } finally {
        if (previous) URL.revokeObjectURL(previous);
        loading = false;
      }
    };
    await display();
    const update = (time) => {
      if (closed) return;
      if (!document.hidden && !loading) {
        if (last) accumulated += Math.min(0.1, (time - last) / 1e3);
        if (accumulated >= 1 / film.fps) {
          accumulated = 0;
          index++;
          if (index >= film.frames.length) {
            finished();
            return;
          }
          void display().catch(() => {
            closed = true;
            status.textContent = "Film could not play. Close and try again.";
          });
        }
        status.textContent = "Advertisement \xB7 " + Math.ceil((film.frames.length - index) / film.fps) + " seconds \xB7 " + reward + " at the end";
        image.dataset.frame = String(index);
      }
      last = document.hidden ? 0 : time;
      raf = requestAnimationFrame(update);
    };
    raf = requestAnimationFrame(update);
    return () => {
      closed = true;
      cancelAnimationFrame(raf);
      if (frameURL) URL.revokeObjectURL(frameURL);
      image.remove();
    };
  }

  // projects/tasty-travels/src/editor/CakeShop.ts
  var rewardOpen = false;
  function showCakeRewardVideo(done, kind = "coins") {
    if (rewardOpen) return;
    rewardOpen = true;
    const reward = kind === "life" ? "1 extra life" : "250 coins";
    const runtime = cakeRuntime(), root = document.createElement("section");
    root.id = "cake-reward-video";
    root.dataset.drinkUi = "";
    root.style.zIndex = "10070";
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    root.setAttribute("aria-label", "Bakery film");
    cakeViewportRoot().append(root);
    const frame = bakeryFrame(root, "Bakery film"), video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    video.style.cssText = "width:100%;height:100%;min-height:0;object-fit:contain;flex:1";
    video.setAttribute("aria-label", "A tour of the Rose and Moonlight bakeries");
    frame.body.append(video);
    const status = bakeryText(frame.body, "Advertisement \xB7 watch to the end for " + reward + "."), receipt = "bakery-film-" + Array.from(crypto.getRandomValues(new Uint32Array(4)), (word) => word.toString(16).padStart(8, "0")).join("");
    let watched = 0, last = 0, ended = false, disposed = false, objectURL, stopFrames, fallbackStarted = false;
    const claim = bakeryButton("Collect " + reward, 10, () => {
      try {
        if (!ended) return;
        const awarded = runtime.profile.rewardVideo(receipt, (/* @__PURE__ */ new Date()).toISOString().slice(0, 10), kind);
        status.textContent = awarded ? reward + " added." : kind === "life" ? "Life already collected or your three lives are full." : "Reward already collected or today\u2019s three coin films are complete.";
        claim.disabled = true;
        frame.title.textContent = awarded ? "Reward collected" : kind === "life" ? "Lives full" : "Come back tomorrow";
      } catch (error) {
        status.textContent = "Could not save reward. " + (error instanceof Error ? error.message : String(error));
      }
    });
    claim.disabled = true;
    const close = () => {
      if (disposed) return;
      disposed = true;
      stopFrames?.();
      video.pause();
      video.removeAttribute("src");
      video.load();
      if (objectURL) URL.revokeObjectURL(objectURL);
      document.removeEventListener("visibilitychange", visibility);
      unregister();
      root.remove();
      rewardOpen = false;
      done();
    };
    frame.footer.append(claim, bakeryButton("Close video", 11, close, { variant: "secondary" }));
    const unregister = registerCakeDialog(root, close);
    const resume = bakeryButton("Play video", 1, () => {
      void video.play().then(() => resume.hidden = true).catch(() => {
        status.textContent = "Tap Play to start the film.";
        resume.hidden = false;
      });
    });
    resume.hidden = true;
    frame.body.append(resume);
    const filmTitle = (seconds) => {
      frame.title.textContent = seconds < 4 ? "Your bakery" : seconds < 8 ? "Rose Patisserie" : "Moonlight Bakery";
    };
    const visibility = () => {
      if (document.hidden) {
        video.pause();
        if (!fallbackStarted) resume.hidden = false;
      }
      last = video.currentTime;
    };
    document.addEventListener("visibilitychange", visibility);
    video.addEventListener("timeupdate", () => {
      const delta = video.currentTime - last;
      if (!document.hidden && delta > 0 && delta < 1) watched += delta;
      last = video.currentTime;
      filmTitle(video.currentTime);
      status.textContent = "Advertisement \xB7 " + Math.ceil(Math.max(0, video.duration - video.currentTime) || 0) + " seconds \xB7 " + reward + " at the end";
    });
    video.addEventListener("seeking", () => {
      last = video.currentTime;
    });
    video.addEventListener("ended", () => {
      ended = watched >= video.duration - 0.7;
      if (ended) {
        status.textContent = "Your " + reward + " is ready.";
        claim.disabled = false;
      } else {
        status.textContent = "Watch the full film to receive the reward.";
        resume.hidden = false;
        video.currentTime = 0;
        watched = 0;
        last = 0;
      }
    });
    const fallback = () => {
      if (disposed || fallbackStarted) return;
      fallbackStarted = true;
      video.pause();
      video.style.display = "none";
      resume.hidden = true;
      void playCakeFilmFrames(frame.body, status, () => {
        if (disposed) return;
        ended = true;
        status.textContent = "Your " + reward + " is ready.";
        claim.disabled = false;
      }, filmTitle, reward).then((stop) => {
        if (disposed) stop();
        else stopFrames = stop;
      }).catch(() => {
        status.textContent = "Film unavailable. Close and try again. No reward was used.";
      });
    };
    video.addEventListener("error", fallback);
    const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10), c = runtime.profile.snapshot().commerce;
    if (kind === "life" && (runtime.profile.snapshot().lives ?? 0) >= 3) {
      status.textContent = "Your three lives are full.";
      return;
    }
    if (kind === "coins" && c.adDay === today && c.adCount >= 3) {
      status.textContent = "Today\u2019s three coin rewards are complete. Come back tomorrow.";
      return;
    }
    void fetch("./content/resource-manifest.json").then((response) => response.json()).then(async (manifest) => {
      if (disposed) return;
      const key = video.canPlayType('video/webm; codecs="vp8"') ? "cake/reward-film-webm" : "cake/reward-film", src = manifest[key]?.data;
      if (!src) throw Error("Film missing.");
      const blob = await (await fetch(src)).blob();
      if (disposed) return;
      objectURL = URL.createObjectURL(blob);
      video.src = objectURL;
      video.load();
      return video.play();
    }).catch(() => {
      if (!disposed && !fallbackStarted) {
        status.textContent = "Tap Play to start the film.";
        resume.hidden = false;
      }
    });
    window.setTimeout(() => {
      if (!disposed && video.readyState === 0) fallback();
    }, 4e3);
  }

  // projects/tasty-travels/src/platform/CakeSettings.ts
  function cakeAudioAllowed(clip) {
    const settings = cakeRuntime()?.profile.snapshot().settings;
    if (!settings) return true;
    const name = typeof clip === "string" ? clip : clip?.name ?? "";
    const paused = globalThis.cc?.director.isPaused();
    const resultCue = /^(lose|upLevel)$/i.test(name) && typeof document !== "undefined" && !!document.getElementById("cake-result") && ![...document.querySelectorAll('[role="dialog"]')].some((node) => node.id !== "cake-result" && !node.hidden && node.getClientRects().length > 0);
    if (paused && !resultCue) return false;
    return /^bgm/i.test(name) ? settings.music : settings.effects;
  }
  function playCakeResultCue(name) {
    const host5 = globalThis;
    host5.__require?.("SoundManager").SoundManager.playEffect(name, false, false, false, 0.5);
  }
  function pauseCakeAudio() {
    window.cc?.audioEngine.pauseAll();
  }
  function reducedCakeMotion() {
    return cakeRuntime()?.profile.snapshot().settings.reducedMotion ?? false;
  }
  function applyCakeAudioSettings() {
    window.dispatchEvent(new Event("cake:motion-settings"));
    const globals2 = window;
    const manager = globals2.__require?.("SoundManager").SoundManager, engine2 = globals2.cc?.audioEngine;
    if (!manager || !engine2) return;
    const handles = manager.activeHandles?.() ?? [...manager.audioList, ...manager.effectList].map(([name, id]) => ({ name, id }));
    for (const { name, id } of handles) if (cakeAudioAllowed(name)) engine2.resume(id);
    else engine2.pause(id);
  }

  // projects/tasty-travels/src/model/CakeProgression.ts
  var decorationNames = { awning: "Striped awning", lanterns: "Lemon lanterns", bunting: "Berry bunting", bell: "Copper bell", canopy: "Star canopy" };

  // projects/tasty-travels/src/editor/CakeResult.ts
  function showCakeResult(failedTier) {
    const runtime = cakeRuntime();
    if (!runtime || document.getElementById("cake-result")) return;
    window.cc?.director.pause();
    pauseCakeAudio();
    const state = runtime.session.snapshot(), won = state.phase === "won", index = runtime.campaign.stages.findIndex((s) => s.id === state.stageId), tour = state.mode === "tour", milestone = won && tour && (index + 1) % (runtime.session.puzzle ? 20 : 10) === 0, final = won && tour && index === runtime.campaign.stages.length - 1;
    const root = document.createElement("section");
    root.id = "cake-result";
    root.dataset.drinkUi = "";
    root.style.zIndex = "10030";
    root.style.outline = "none";
    root.tabIndex = -1;
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    root.setAttribute("aria-label", won ? "Orders complete" : "Try again");
    cakeViewportRoot().append(root);
    const needsAnnouncement = () => milestone && !runtime.pendingWin && !runtime.profile.snapshot().announced.includes(state.stageId);
    let page = needsAnnouncement() ? 1 : final ? 2 : 0;
    const last = final ? 2 : milestone ? 1 : 0;
    const replay = () => tour ? navigateCake(state.stageId) : restartCake();
    function render(focus = true) {
      const compact = bakeryCompact(), pending = !!runtime.pendingWin, available = runtime.profile.snapshot().lives ?? 0, title = page === 2 ? "Festival" : page === 1 ? "Postcard" : won ? compact ? "Complete" : "Orders complete" : tour && !available ? "Out of lives" : "Try again";
      root.setAttribute("aria-label", won ? "Orders complete" : tour && !available ? "Out of lives" : "Try again");
      const frame = bakeryFrame(root, title, page > 0 ? () => {
        page--;
        render();
      } : void 0), body = frame.body;
      if (page < last) frame.header.append(bakeryButton(page === 0 ? "View postcard" : "View festival", 1, () => {
        page++;
        render();
      }, { iconOnly: true }));
      if (page === 0) {
        if (!compact && !pending) {
          const portrait = hostPicture(runtime.session.stage.destination, won);
          portrait.style.cssText = "width:80px;height:80px;flex:none;align-self:center";
          body.append(portrait);
        }
        if (!won) {
          if (failedTier !== void 0 && !compact) {
            const cake = cakeGraphic(failedTier);
            cake.setAttribute("aria-label", "This cake reached the line");
            cake.style.cssText = "width:64px;height:64px;flex:none;align-self:center";
            body.append(cake);
          }
          bakeryText(body, runtime.session.puzzle?.state.reason ?? "Keep cakes clear of the line.");
        }
        const cookies = runtime.session.puzzle?.definition.cookie;
        if (won || !compact) bakeryText(body, state.score + " coins \xB7 " + (cookies ? runtime.session.puzzle.state.turn : state.drops) + (cookies ? " placements" : " launches"));
        if (won && !pending) bakeryText(body, runtime.banked + " banked");
        if (won && !pending && runtime.session.puzzle && !compact) bakeryText(body, runtime.banked ? runtime.session.puzzle.definition.rewardCoins + " puzzle completion bonus included." : "Reward already earned. Try for your best!");
        if (pending) {
          const warning = bakeryText(body, "Progress could not save. Keep this page open and retry saving.");
          warning.setAttribute("role", "alert");
          body.append(bakeryButton("Retry save", 5, () => {
            window.dispatchEvent(new Event("cake:save-now"));
            render();
          }));
        } else if (runtime.profile.notice) {
          const warning = bakeryText(body, runtime.profile.notice.split(". ")[0] + ".");
          warning.setAttribute("role", "alert");
          body.append(bakeryButton("Retry save", 5, () => {
            window.dispatchEvent(new Event("cake:save-now"));
            render();
          }));
        }
        if (won && tour && !pending) {
          const row = document.createElement("div");
          row.className = "bakery-ticket";
          const emblem = cakeUIIcon(!state.revives && state.drops <= runtime.session.stage.goldDrops ? 14 : 13);
          emblem.style.cssText = "width:48px;height:48px;flex:none";
          const label = document.createElement("span");
          label.textContent = !state.revives && state.drops <= runtime.session.stage.goldDrops ? "Gold stamp earned" : "Stamp earned";
          row.append(emblem, label);
          body.append(row);
        }
        if (won && !pending && state.orderIndex && !cookies) {
          const row = document.createElement("div");
          row.className = "bakery-cake-row";
          row.setAttribute("aria-label", state.orderIndex + " orders served");
          for (const order of runtime.session.stage.orders.slice(0, state.orderIndex)) row.append(cakeGraphic(order.tier));
          body.append(row);
        }
        if (!won && (runtime.profile.snapshot().failures[state.stageId] ?? Number(sessionStorage.getItem("new01.cake.failures." + state.stageId) ?? 0)) >= 2) {
          const hint = bakeryText(body, runtime.session.puzzle?.definition.hint ?? runtime.campaign.destinations[runtime.session.stage.destination - 1].hint);
          hint.setAttribute("role", "status");
        }
        if (won && !pending && tour && !compact && !runtime.session.puzzle) {
          const remaining = runtime.session.stage.recipeCoins - (runtime.profile.snapshot().earned[state.stageId] ?? 0);
          if (remaining > 0) bakeryText(body, "Replay a stronger recipe to earn up to " + remaining + " more coins.");
        }
      } else if (page === 1) {
        if (!pending) {
          if (!compact) {
            const picture = destinationPicture(runtime.session.stage.destination);
            picture.alt = "Destination postcard";
            picture.className = "bakery-hero";
            body.append(picture);
          }
          const name = runtime.campaign.destinations[runtime.session.stage.destination - 1].name;
          bakeryText(body, name + " postcard collected");
          const next = runtime.campaign.destinations[runtime.session.stage.destination];
          if (next) bakeryText(body, next.name + " is now open");
          const item = cakeDecorations.find((item2) => item2.destination === runtime.session.stage.destination);
          bakeryText(body, decorationNames[item.id] + " available \xB7 " + item.price + " coins");
          const panorama = postcardPanorama(runtime.profile.snapshot().postcards);
          panorama.style.maxHeight = (compact ? 28 : 90) + "px";
          body.append(panorama);
        } else bakeryText(body, "Save progress before collecting this postcard.");
      } else {
        const celebration = document.createElement("img");
        celebration.src = "./assets/images/destinations/festival-ending-v1.png";
        celebration.alt = "Pip, Lulu, Bram and Nia share the Star Wedding Cake";
        celebration.style.cssText = "width:100%;height:" + (compact ? 132 : 250) + "px;object-fit:contain;flex:none";
        body.append(celebration);
        bakeryText(body, "Every bakery is ready to revisit.");
      }
      const actions2 = document.createElement("div");
      actions2.className = "bakery-footer";
      actions2.style.marginTop = "auto";
      actions2.append(bakeryButton("Map", 6, () => window.dispatchEvent(new Event("cake:open-map"))));
      if (won && tour) actions2.append(bakeryButton("Replay", 5, replay));
      if (!won) {
        if (tour) {
          const lives = runtime.profile.snapshot().lives ?? 0;
          body.append(cakeLifeMeter(lives, compact ? 28 : 44));
          bakeryText(body, lives + " " + (lives === 1 ? "life left" : "lives left"));
          if (!compact) bakeryText(body, lives ? "This batch used one life. Win the next batch to keep the rest." : "Watch an ad to get one life and start a fresh batch.");
          const saving = !!runtime.profile.notice;
          if (lives) frame.footer.append(bakeryButton("Try again", 5, replay, { disabled: saving }));
          else frame.footer.append(bakeryButton("Watch ad for 1 life", 1, () => showCakeRewardVideo(() => render(), "life"), { disabled: saving, caption: compact ? "Watch ad" : void 0 }));
        } else frame.footer.append(bakeryButton("Retry", 5, replay));
      } else if (needsAnnouncement()) frame.footer.append(bakeryButton(page === 1 ? "Keep postcard" : "View unlocked rewards", 10, () => {
        if (page !== 1) {
          page = 1;
          render();
          return;
        }
        try {
          runtime.profile.acknowledge(state.stageId);
          page = final ? 2 : 0;
          render();
        } catch (error) {
          bakeryText(body, "Could not save postcard acknowledgment. Try again.");
        }
      }, { disabled: pending }));
      else if (won && tour && !pending && runtime.profile.snapshot().story.enabled && pendingCakeStory(runtime.profile.snapshot().story, runtime.profile.snapshot().claimed.length)) frame.footer.append(bakeryButton("Continue story", 7, () => window.dispatchEvent(new Event("cake:open-story"))));
      else if (tour && index + 1 < runtime.campaign.stages.length) frame.footer.append(bakeryButton("Continue", 1, () => navigateCake(runtime.campaign.stages[index + 1].id), { disabled: pending }));
      else if (final) frame.footer.append(bakeryButton("Album", 7, () => window.dispatchEvent(new Event("cake:open-album"))));
      else frame.footer.append(bakeryButton("Replay", 5, replay));
      body.append(actions2);
      if (focus) root.focus({ preventScroll: true });
    }
    render();
    const unregister = registerCakeDialog(root, () => window.dispatchEvent(new Event("cake:open-map"))), resize = () => render(false);
    window.addEventListener("cake:viewport-resize", resize);
    window.addEventListener("cake:stage-changing", () => {
      unregister();
      root.remove();
      window.removeEventListener("cake:viewport-resize", resize);
    }, { once: true });
    if (!runtime.resultCuePlayed) {
      runtime.resultCuePlayed = true;
      if (!won) playCakeResultCue("lose");
      else if (milestone) playCakeResultCue("upLevel");
    }
  }

  // projects/tasty-travels/src/model/CakeBeltRules.ts
  function nextCakeBeltPosition(piece, others, walls) {
    const low = cakeTrayLimits(walls, piece.bottom), high = cakeTrayLimits(walls, piece.top), min = Math.max(-170, low.left - (piece.left - piece.x) + 4, high.left - (piece.left - piece.x) + 4), max = Math.min(170, low.right - (piece.right - piece.x) - 4, high.right - (piece.right - piece.x) - 4);
    if (min > max) return piece.x;
    const next = piece.x + 55 > max ? min : Math.max(min, piece.x + 55), dx = next - piece.x;
    const near = (c, shift, margin) => piece.left + shift < c.right + margin && piece.right + shift > c.left - margin && piece.bottom < c.top + margin && piece.top > c.bottom - margin;
    const blocked = others.some((c) => near(c, 0, 12) || near(c, dx, 4));
    return blocked ? piece.x : next;
  }

  // projects/tasty-travels/src/rendering/CakePuzzleArt.ts
  var puzzleArtBounds = [
    [43, 48, 426, 422],
    [542, 39, 451, 443],
    [1053, 117, 454, 307],
    [22, 650, 460, 226],
    [528, 626, 482, 256],
    [1235, 529, 95, 472],
    [39, 37, 447, 448],
    [543, 36, 448, 449],
    [1082, 36, 388, 454],
    [20, 575, 481, 391],
    [554, 548, 423, 430],
    [1064, 549, 426, 429]
  ];

  // projects/tasty-travels/src/content/DrinkLevels.ts
  function getDrinkLevel() {
    const level = globalThis.drinkLevel;
    if (!level) throw Error("Drink content is not ready.");
    return level;
  }

  // projects/tasty-travels/src/gameplay/CakeCheckpoint.ts
  var native = () => globalThis.cc;
  var elapsed = 0;
  var previewRemaining = 0;
  var installed = false;
  function resetCakeCheckpointClock() {
    elapsed = 0;
    previewRemaining = 0;
  }
  function markCakeRelease(node, id) {
    const n = node;
    n.cakeId = id;
    n.cakeArm = 1;
    previewRemaining = 0.5;
  }
  function markCakeMerged(node) {
    const runtime = cakeRuntime();
    if (runtime) {
      node.cakeId = runtime.session.allocatePieceId();
      node.cakeBusy = true;
    }
  }
  function saveCakeScene(host5, kind) {
    const runtime = cakeRuntime();
    if (!runtime || runtime.recoveryCommitted || runtime.checkpointSuperseded || !commitCakeWin()) return;
    if (host5.itemParent.children.some((n) => n.cakeBusy && !n.cakeDelivered)) return;
    const cc = native(), bodies = host5.itemParent.children.filter((n) => n !== host5.tool && n.active && !n.cakeBusy && n.cakeId !== void 0).map((n) => {
      const body = n.getComponent(cc.RigidBody), piece = n.getComponent(kind), collider = n.getComponent(cc.PhysicsPolygonCollider);
      return { id: n.cakeId, tier: piece.fruitNumber, x: n.x, y: n.y, angle: n.angle, vx: body.linearVelocity.x, vy: body.linearVelocity.y, angularVelocity: body.angularVelocity, awake: body.awake, contacted: piece.down, collider: collider.enabled, armRemaining: n.cakeArm ?? 0 };
    });
    const checkpoint = { banked: runtime.banked, definition: JSON.stringify({ sequence: runtime.session.stage.spawnSequence, orders: runtime.session.stage.orders, drop: getDrinkLevel().drop, puzzle: runtime.session.stage.puzzle }), revision: runtime.campaign.revision, session: runtime.session.snapshot(), bodies, heldPresent: !!host5.tool, heldX: host5.tool?.x ?? 0, previewRemaining, stage: runtime.session.snapshot().mode === "tour" ? void 0 : runtime.session.stage };
    try {
      runtime.profile.checkpointRun(checkpoint, checkpoint.session.mode === "tour" ? "tour" : "sandbox");
    } catch (error) {
      runtime.profile.notice = "Progress could not save. " + (error instanceof Error ? error.message : String(error));
    }
  }
  function updateCakeCheckpoint(host5, kind, dt) {
    previewRemaining = Math.max(0, previewRemaining - dt);
    for (const node of host5.itemParent.children) node.cakeArm = Math.max(0, (node.cakeArm ?? 0) - dt);
    elapsed += dt;
    if (elapsed > 0.25) {
      elapsed = 0;
      saveCakeScene(host5, kind);
    }
  }
  function restoreCakeScene(host5, kind, data) {
    const runtime = cakeRuntime();
    if (!runtime) return;
    if (!installed) {
      installed = true;
      window.addEventListener("cake:save-now", () => saveCakeScene(host5, kind));
      window.addEventListener("pagehide", () => saveCakeScene(host5, kind));
      document.addEventListener("visibilitychange", () => {
        const active = cakeRuntime();
        if (document.hidden) {
          saveCakeScene(host5, kind);
          active?.session.pause();
          native().director.pause();
          pauseCakeAudio();
        } else if (active?.session.phase === "paused") window.dispatchEvent(new Event("cake:resume-needed"));
      });
    }
    const saved = runtime.restore;
    runtime.restore = void 0;
    if (!saved) return;
    const cc = native();
    if (host5.tool) {
      host5.tool.parent = null;
      host5.tool.destroy();
    }
    host5.tool = null;
    for (const node of [...host5.itemParent.children]) if (node.name.startsWith("beike")) {
      node.parent = null;
      node.destroy();
    }
    data.ToolArray = [];
    host5.toolNum = runtime.session.snapshot().cursor;
    host5.isOnce = runtime.session.snapshot().drops > 0;
    host5.hand.active = false;
    host5.beikeTeach.active = false;
    for (const value of saved.bodies) {
      const node = cc.instantiate(host5.spTool[value.tier]);
      node.parent = host5.itemParent;
      node.active = true;
      node.x = value.x;
      node.y = value.y;
      node.angle = value.angle;
      node.cakeId = value.id;
      node.cakeArm = value.armRemaining;
      const sprite2 = node.getChildByName("sp");
      if (sprite2) sprite2.scale = 1;
      const guide = node.getChildByName("baixian");
      if (guide) guide.active = false;
      const body = node.getComponent(cc.RigidBody), piece = node.getComponent(kind), collider = node.getComponent(cc.PhysicsPolygonCollider);
      piece.fruitNumber = value.tier;
      piece.down = value.contacted;
      piece.isOnce = value.contacted;
      piece.isTool = value.armRemaining <= 0;
      collider.enabled = value.collider;
      collider.apply();
      body.active = true;
      body.linearVelocity = cc.v2(value.vx, value.vy);
      body.angularVelocity = value.angularVelocity;
      body.awake = value.awake;
      data.ToolArray.push(node);
      if (value.armRemaining > 0) host5.scheduleOnce(() => piece.isTool = true, value.armRemaining);
    }
    previewRemaining = saved.previewRemaining;
    if (saved.heldPresent) {
      host5.createTool();
      if (host5.tool) host5.tool.x = saved.heldX;
    } else if (runtime.session.phase === "playing" || runtime.session.phase === "paused") host5.scheduleOnce(() => host5.createTool(), saved.previewRemaining);
    const state = runtime.session.snapshot();
    data.all_Coin_Num = data.last_Coin_Num = state.score;
    for (const ui of [host5.coinUI, host5.coinUI2]) {
      const label = ui.getChildByName("New Label");
      if (label) label.getComponent(cc.Label).string = String(state.score);
    }
    updateCakeOrders(cc, host5.gameView);
    refreshCakeHUD(saved.heldPresent ? runtime.session.nextTier : runtime.session.heldTier);
    if (state.phase === "won" || state.phase === "lost") {
      host5.isEnd = true;
      host5.getDrinkInput().stop();
      showCakeResult(state.phase === "lost" && !runtime.session.puzzle?.state.reason ? saved.bodies.filter((body) => body.contacted).sort((a, b) => a.y - b.y)[0]?.tier : void 0);
    } else if (runtime.recovering) {
      host5.isEnd = false;
      host5.getDrinkInput().resume();
      runtime.recovering = false;
    } else {
      runtime.session.pause();
      cc.director.pause();
      window.dispatchEvent(new Event("cake:resume-needed"));
    }
  }

  // projects/tasty-travels/src/gameplay/CakePuzzleScene.ts
  var host3 = globalThis;
  var images = host3.cakePuzzleImages ??= [];
  var frames = host3.cakePuzzleFrames ??= [];
  var textures = host3.cakePuzzleTextures ??= [];
  function puzzleArtFrame(index) {
    if (frames[index]) return frames[index];
    const cc = host3.cc, sheet = Math.floor(index / 6), image = images[sheet];
    if (!image) throw Error("Puzzle artwork is unavailable.");
    const [x, y, w, h] = puzzleArtBounds[index];
    let texture = textures[sheet];
    if (!texture) {
      texture = new cc.Texture2D();
      texture.initWithElement(image);
      texture.handleLoadedTexture();
      textures[sheet] = texture;
    }
    frames[index] = new cc.SpriteFrame(texture, cc.rect(x, y, w, h), false, cc.v2(0, 0), cc.size(w, h));
    return frames[index];
  }
  function sprite(parent, name, index, x, y, w, h = w) {
    const cc = host3.cc, node = new cc.Node(name);
    node.parent = parent;
    node.x = x;
    node.y = y;
    const art = node.addComponent(cc.Sprite);
    art.spriteFrame = puzzleArtFrame(index);
    art.sizeMode = cc.Sprite.SizeMode.CUSTOM;
    const bounds = puzzleArtBounds[index], scale = Math.min(w / bounds[2], h / bounds[3]);
    node.width = bounds[2] * scale;
    node.height = bounds[3] * scale;
    return node;
  }
  function barrier(parent, name, index, x, y, w, h) {
    const cc = host3.cc, node = sprite(parent, name, index, x, y, w, h), art = node.getComponent(cc.Sprite);
    art.type = cc.Sprite.Type.SLICED;
    art.spriteFrame.insetLeft = art.spriteFrame.insetRight = Math.min(32, puzzleArtBounds[index][2] / 3);
    art.spriteFrame.insetTop = art.spriteFrame.insetBottom = 32;
    node.scale = w / puzzleArtBounds[index][2];
    node.width = w / node.scale;
    node.height = h / node.scale;
    node.addComponent(cc.RigidBody).type = 0;
    const collider = node.addComponent(cc.PhysicsBoxCollider);
    collider.size = cc.size(node.width, node.height * (index === 5 ? 0.95 : 0.7));
    collider.friction = 0.35;
    collider.restitution = 0;
    collider.apply();
    return node;
  }
  var pieceNode = (id) => host3.cakePuzzleScene?.host.itemParent.children.find((n) => n.cakeId === id && n.active);
  function finishPuzzle() {
    const ctx = host3.cakePuzzleScene;
    if (!ctx) return;
    ctx.host.isEnd = true;
    ctx.host.getDrinkInput().stop();
    saveCakeScene(ctx.host, ctx.kind);
    showCakeResult();
  }
  function cookieRender() {
    const ctx = host3.cakePuzzleScene, puzzle = cakeRuntime()?.session.puzzle, c = puzzle?.definition.cookie;
    if (!ctx || !puzzle || !c) return;
    for (const node of [...ctx.group.children]) if (node.name.startsWith("cookie-")) {
      node.active = false;
      node.parent = null;
      node.destroy();
    }
    const cell = Math.min(72, 370 / c.width), left = -c.width * cell / 2, top = 170;
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
      const key = String([x, y]), filled = puzzle.state.cookieCells.includes(key), placed = puzzle.state.cookiePlacements.find((move) => move.cells.includes(key)), tone = placed ? c.shapes[placed.index].tone : 1, node = sprite(ctx.group, "cookie-cell-" + x + "-" + y, filled ? 10 + tone : 6, left + (x + 0.5) * cell, top - (y + 0.5) * cell, cell * 0.96);
      node.opacity = filled ? 255 : 80;
    }
    const shape = puzzle.rotatedCells();
    for (const [x, y] of shape) {
      const node = sprite(ctx.group, "cookie-preview-" + x + "-" + y, 10 + (puzzle.shape()?.tone ?? 0), left + (ctx.cookieCursor.x + x + 0.5) * cell, top - (ctx.cookieCursor.y + y + 0.5) * cell, cell * 0.9);
      node.opacity = 150;
    }
  }
  function puzzleCookieAction(action, point) {
    const ctx = host3.cakePuzzleScene, run = cakeRuntime(), p = run?.session.puzzle, c = p?.definition.cookie;
    if (!ctx || !p || !c || !cakeInputAllowed()) return false;
    if (action === "rotate") p.rotateCookie();
    else if (action === "next") {
      for (let n = 1; n <= c.shapes.length; n++) if (p.selectCookie((p.state.cookieSelected + n) % c.shapes.length)) break;
    } else {
      const cell = Math.min(72, 370 / c.width);
      if (point) ctx.cookieCursor = { x: Math.floor((point.x + c.width * cell / 2) / cell), y: Math.floor((170 - point.y) / cell) };
      if (action !== "preview" && !p.placeCookie(ctx.cookieCursor.x, ctx.cookieCursor.y)) {
        p.state.reason = "This shape does not fit here. Try turning it.";
        refreshCakeHUD();
        return false;
      }
      p.state.reason = null;
    }
    cookieRender();
    refreshCakeHUD();
    if (run.session.evaluatePuzzle()) {
      run.pendingWin = true;
      commitCakeWin();
      finishPuzzle();
    } else if (!p.hasCookieMove()) {
      p.state.reason = "No remaining shape fits. Retry, or move your last cookie with a life.";
      failCake();
      finishPuzzle();
    }
    return true;
  }
  function puzzleKeyboard(event) {
    if (event.target instanceof HTMLElement && event.target.closest("input,textarea,select,[data-drink-ui]")) return false;
    const ctx = host3.cakePuzzleScene, p = cakeRuntime()?.session.puzzle;
    if (!ctx || !cakeInputAllowed() || p?.definition.mechanic !== "cookies" || document.querySelector('[role="dialog"]:not([hidden])')) return false;
    const delta = { ArrowLeft: { x: -1, y: 0 }, ArrowRight: { x: 1, y: 0 }, ArrowUp: { x: 0, y: -1 }, ArrowDown: { x: 0, y: 1 } };
    if (delta[event.code]) {
      ctx.cookieCursor.x = Math.max(0, Math.min(p.definition.cookie.width - 1, ctx.cookieCursor.x + delta[event.code].x));
      ctx.cookieCursor.y = Math.max(0, Math.min(p.definition.cookie.height - 1, ctx.cookieCursor.y + delta[event.code].y));
      cookieRender();
    } else if (event.code === "KeyQ") puzzleCookieAction("rotate");
    else if (event.code === "KeyZ") puzzleCookieAction("next");
    else if (event.code === "Space") puzzleCookieAction("place");
    else return false;
    event.preventDefault();
    return true;
  }
  function puzzleCanMerge(node) {
    const p = cakeRuntime()?.session.puzzle;
    return !p || p.canMerge(node.cakeId);
  }
  function puzzleReadyForLaunch() {
    const p = cakeRuntime()?.session.puzzle, ctx = host3.cakePuzzleScene;
    return !p || !ctx || ctx.level !== p.definition.level || ctx.clock >= p.state.turn;
  }
  function puzzleConsume(first, second, point, tier) {
    const run = cakeRuntime(), p = run?.session.puzzle;
    if (!p) return;
    const order = run.session.snapshot().orderIndex, current = run.session.stage.orders[order], rescueAfterOrders = p.definition.mechanic === "rescue" && !current && run.session.stage.orders.some((goal) => goal.tier === tier), delivered = (current?.tier === tier || rescueAfterOrders) && p.allowsDelivery(order, point.x, point.y);
    p.consume([first.cakeId, second.cakeId], point, delivered);
    refreshCakeHUD();
  }
  function puzzleAttachMergedSupport(value, sourceIds) {
    const node = value, p = cakeRuntime()?.session.puzzle;
    if (!p || node.cakeId === void 0) return;
    p.attachMergedSupport(sourceIds, node.cakeId);
  }
  function installCakePuzzleScene(scene, kind) {
    const cc = host3.cc, run = cakeRuntime(), p = run?.session.puzzle, previous = scene.itemParent.getChildByName("CakePuzzle");
    if (previous) {
      previous.active = false;
      previous.parent = null;
      previous.destroy();
    }
    delete host3.cakePuzzleScene;
    if (!p) return;
    const group = new cc.Node("CakePuzzle");
    group.parent = scene.itemParent;
    group.zIndex = -50;
    const ctx = host3.cakePuzzleScene = { host: scene, kind, group, clock: p.state.resolvedTurn, level: p.definition.level, quiet: 0, gate: void 0, cookieCursor: { x: 0, y: 0 }, artKey: "" };
    if (!p.state.initialized) {
      for (const initial of p.definition.initial) {
        const node = cc.instantiate(scene.spTool[initial.tier]);
        node.parent = scene.itemParent;
        node.active = true;
        node.x = initial.x;
        node.y = initial.y;
        node.cakeId = run.session.allocatePieceId();
        const art = node.getChildByName("sp");
        if (art) art.scale = 1;
        const guide = node.getChildByName("baixian");
        if (guide) guide.active = false;
        const body = node.getComponent(cc.RigidBody);
        body.type = 0;
        body.active = true;
        const collider = node.getComponent(cc.PhysicsPolygonCollider);
        collider.enabled = true;
        collider.apply();
        const component3 = node.getComponent(kind);
        component3.fruitNumber = initial.tier;
        component3.isTool = true;
        component3.down = false;
        p.register({ id: node.cakeId, tier: initial.tier, x: initial.x, y: initial.y, status: initial.status ?? "none", layers: initial.layers ?? 0, anchored: true, belt: !!initial.belt, fruit: false });
        if (initial.fruit) p.register({ id: run.session.allocatePieceId(), tier: 0, x: initial.x, y: initial.y + 95, status: "none", layers: 0, anchored: true, belt: false, fruit: true, support: node.cakeId });
      }
      p.state.initialized = true;
    }
    for (const piece of p.state.pieces.filter((piece2) => !piece2.fruit)) {
      const node = pieceNode(piece.id);
      if (node) node.getComponent(cc.RigidBody).type = 0;
    }
    const mechanic = p.definition.mechanic;
    if (mechanic === "split" || mechanic === "gates") barrier(group, "cake-puzzle-divider", 5, 0, mechanic === "split" ? -30 : 100, 20, mechanic === "split" ? 740 : 250);
    if (mechanic === "gates") ctx.gate = barrier(group, "cake-puzzle-gate", 3, p.state.gate === "left" ? 122 : -122, -110, 230, 36);
    if (mechanic === "conveyor") sprite(group, "conveyor", 4, 0, -80, 460, 130);
    for (const pocket of p.state.jamPockets) sprite(group, "jam-pocket-" + pocket.id, 2, pocket.x, pocket.y, pocket.radius * 2);
    if (mechanic === "plates") for (const side of [-1, 1]) sprite(group, "target-plate-" + side, side < 0 ? 6 : 7, side * 120, 35, 235);
    if (mechanic === "rescue") for (const x of [-145, 0, 145]) sprite(group, "fruit-basket-" + x, 9, x, -220, 115);
    if (mechanic === "cookies") cookieRender();
    renderStatuses();
  }
  function renderStatuses() {
    const ctx = host3.cakePuzzleScene, p = cakeRuntime()?.session.puzzle;
    if (!ctx || !p) return;
    const key = JSON.stringify([p.state.pieces.map(({ id, status, layers, fruit }) => [id, status, layers, fruit]), p.state.jamPockets.map((j) => [j.id, j.cleared])]);
    if (key === ctx.artKey) return;
    ctx.artKey = key;
    for (const pocket of p.state.jamPockets) {
      const node = ctx.group.getChildByName("jam-pocket-" + pocket.id);
      if (node) node.active = !pocket.cleared;
    }
    for (const node of [...ctx.group.children]) if (node.name.startsWith("status-")) {
      node.active = false;
      node.parent = null;
      node.destroy();
    }
    for (const piece of p.state.pieces) {
      if (piece.fruit) {
        let node2 = ctx.group.getChildByName("fruit-" + piece.id);
        if (!node2) {
          node2 = sprite(ctx.group, "fruit-" + piece.id, 8, piece.x, piece.y, 67);
          const body = node2.addComponent(host3.cc.RigidBody);
          body.type = piece.anchored ? 0 : 2;
          body.gravityScale = 0.8;
          body.active = true;
          body.linearVelocity = host3.cc.v2(piece.vx ?? 0, piece.vy ?? 0);
          const collider = node2.addComponent(host3.cc.PhysicsBoxCollider);
          collider.size = host3.cc.size(42, 48);
          collider.restitution = 0;
          collider.friction = 0.4;
          collider.apply();
        }
        continue;
      }
      if (piece.status === "none") continue;
      const node = pieceNode(piece.id);
      if (!node) continue;
      const art = node.getChildByName("sp"), size = Math.max(90, (art?.width ?? 100) * node.scale * 1.55);
      const overlay = sprite(ctx.group, "status-" + piece.id, piece.status === "ice" ? 0 : piece.status === "shell" ? 1 : 2, node.x + (art?.x ?? 0) * node.scale, node.y + (art?.y ?? 0) * node.scale, size);
      overlay.zIndex = 200;
      if (piece.layers > 0 && piece.status !== "jam") {
        const counter = new host3.cc.Node("layers");
        counter.parent = overlay;
        counter.x = size * 0.28;
        counter.y = size * 0.28;
        counter.width = 30;
        counter.height = 30;
        const label = counter.addComponent(host3.cc.Label);
        label.string = String(piece.layers);
        label.fontSize = 26;
        label.lineHeight = 30;
      }
    }
  }
  function renderBeltForecast() {
    const ctx = host3.cakePuzzleScene, p = cakeRuntime()?.session.puzzle;
    if (!ctx || p?.definition.mechanic !== "conveyor") return;
    const live = /* @__PURE__ */ new Set();
    for (const piece of p.state.pieces.filter((piece2) => piece2.belt)) {
      const source = pieceNode(piece.id), art = source?.getChildByName("sp");
      if (!source || !art) continue;
      const name = "belt-next-" + piece.id;
      live.add(name);
      let node = ctx.group.getChildByName(name);
      if (!node) {
        node = new host3.cc.Node(name);
        node.parent = ctx.group;
        node.addComponent(host3.cc.Sprite);
        node.opacity = 85;
      }
      const sprite2 = node.getComponent(host3.cc.Sprite), original = art.getComponent(host3.cc.Sprite);
      sprite2.spriteFrame = original.spriteFrame;
      sprite2.sizeMode = host3.cc.Sprite.SizeMode.CUSTOM;
      node.width = art.width;
      node.height = art.height;
      node.scale = source.scale * art.scale;
      node.x = nextBeltX(piece) + art.x * source.scale;
      node.y = piece.y + art.y * source.scale;
      node.active = true;
    }
    for (const node of [...ctx.group.children]) if (node.name.startsWith("belt-next-") && !live.has(node.name)) {
      node.active = false;
      node.parent = null;
      node.destroy();
    }
  }
  function nextBeltX(piece) {
    const ctx = host3.cakePuzzleScene, node = pieceNode(piece.id);
    if (!ctx || !node) return piece.x;
    const footprint = (cake) => {
      const art = cake.getChildByName("sp");
      if (!art) throw Error("Belt cake artwork is missing.");
      const corners = [[-art.anchorX, -art.anchorY], [1 - art.anchorX, -art.anchorY], [1 - art.anchorX, 1 - art.anchorY], [-art.anchorX, 1 - art.anchorY]].map(([x, y]) => ctx.host.itemParent.convertToNodeSpaceAR(art.convertToWorldSpaceAR(host3.cc.v2(x * art.width, y * art.height))));
      if (corners.some((p) => !Number.isFinite(p.x + p.y))) throw Error("Invalid belt footprint.");
      return { x: cake.x, y: cake.y, left: Math.min(...corners.map((p) => p.x)), right: Math.max(...corners.map((p) => p.x)), bottom: Math.min(...corners.map((p) => p.y)), top: Math.max(...corners.map((p) => p.y)) };
    };
    const others = ctx.host.itemParent.children.filter((other) => other !== node && other !== ctx.host.tool && other.cakeId !== void 0 && other.active && !other.cakeDelivered && !other.cakeBusy).map(footprint);
    return nextCakeBeltPosition(footprint(node), others, measureCakeTrayWalls(ctx.host));
  }
  function updateCakePuzzleScene(dt) {
    const ctx = host3.cakePuzzleScene, run = cakeRuntime(), p = run?.session.puzzle;
    if (!ctx || !p || run?.session.phase !== "playing") return;
    const cc = host3.cc;
    renderStatuses();
    renderBeltForecast();
    if (ctx.pendingLoss) {
      if (ctx.host.itemParent.children.some((node) => node.cakeBusy && !node.cakeDelivered)) return;
      p.state.reason = ctx.pendingLoss;
      failCake();
      finishPuzzle();
      return;
    }
    for (const fruit of p.state.pieces.filter((piece) => piece.fruit && piece.anchored)) {
      const support = fruit.support === void 0 ? void 0 : pieceNode(fruit.support), node = ctx.group.getChildByName("fruit-" + fruit.id);
      if (support && node) {
        const art = support.getChildByName("sp");
        fruit.x = support.x + (art?.x ?? 0) * support.scale;
        fruit.y = support.y + ((art?.y ?? 0) + (art?.height ?? 80) / 2) * support.scale + 30;
        node.x = fruit.x;
        node.y = fruit.y;
      }
    }
    for (const pocket of p.state.jamPockets.filter((j) => !j.cleared && j.occupied === null)) {
      const node = ctx.host.itemParent.children.find((node2) => node2 !== ctx.host.tool && node2.active && !node2.cakeBusy && node2.cakeId !== void 0 && !p.state.pieces.some((piece) => piece.id === node2.cakeId) && Math.hypot(node2.x - pocket.x, node2.y - pocket.y) < pocket.radius);
      if (node) {
        const body = node.getComponent(cc.RigidBody);
        body.type = 0;
        body.linearVelocity = cc.v2(0, 0);
        pocket.occupied = node.cakeId;
        p.register({ id: node.cakeId, tier: node.getComponent(ctx.kind).fruitNumber, x: node.x, y: node.y, status: "jam", layers: 1, anchored: true, belt: false, fruit: false });
        ctx.artKey = "";
      }
    }
    for (const fruit of p.state.pieces.filter((piece) => piece.fruit && !piece.anchored)) {
      const node = ctx.group.getChildByName("fruit-" + fruit.id);
      if (!node) continue;
      const body = node.getComponent(cc.RigidBody);
      if (body.type === 0) {
        body.type = 2;
        body.awake = true;
        body.linearVelocity = cc.v2(0, 0);
      }
      fruit.x = node.x;
      fruit.y = node.y;
      fruit.vx = body.linearVelocity.x;
      fruit.vy = body.linearVelocity.y;
      if (fruit.y - 24 <= -185 && fruit.y + 24 >= -245 && [-145, 0, 145].some((x) => Math.abs(fruit.x - x) <= 43 + 21)) {
        p.collectFruit(fruit.id);
        body.active = false;
        node.active = false;
        node.parent = null;
        node.destroy();
        ctx.artKey = "";
      } else if (fruit.y < -300) {
        ctx.pendingLoss = "A strawberry missed the basket. Try another support first.";
        return;
      }
    }
    if (run.session.evaluatePuzzle() && !ctx.host.isEnd) {
      run.pendingWin = true;
      commitCakeWin();
      finishPuzzle();
      return;
    }
    const turns = run.session.snapshot().drops;
    if (turns <= ctx.clock) return;
    ctx.quiet += dt;
    if (p.state.pieces.some((piece) => {
      if (!piece.fruit || piece.anchored) return false;
      const node = ctx.group.getChildByName("fruit-" + piece.id);
      if (!node) return false;
      const body = node.getComponent(cc.RigidBody);
      return Math.hypot(body.linearVelocity.x, body.linearVelocity.y) > 8;
    })) return;
    if (ctx.quiet < 1.35 || ctx.host.itemParent.children.some((node) => node.cakeBusy && !node.cakeDelivered)) return;
    const flying = ctx.host.itemParent.children.some((node) => node !== ctx.host.tool && node.cakeId !== void 0 && node.active && !node.cakeDelivered && !p.state.pieces.some((piece) => piece.id === node.cakeId && piece.anchored) && !node.getComponent(ctx.kind)?.down);
    if (flying) return;
    const moving = ctx.host.itemParent.children.some((node) => {
      if (node === ctx.host.tool || node.cakeId === void 0 || !node.active || node.cakeDelivered) return false;
      const body = node.getComponent(cc.RigidBody);
      return body.active && body.type !== 0 && (Math.hypot(body.linearVelocity.x, body.linearVelocity.y) > 8 || Math.abs(body.angularVelocity) > 8);
    });
    if (moving) return;
    if (p.definition.mechanic === "gates" && ctx.gate) {
      const next = p.state.gate === "left" ? "right" : "left", x = next === "left" ? 122 : -122;
      const blocked = ctx.host.itemParent.children.some((node) => node !== ctx.host.tool && node.cakeId !== void 0 && node.active && !node.cakeDelivered && Math.abs(node.x - x) < 135 && Math.abs(node.y + 110) < 65);
      p.state.pendingGate = blocked;
      if (!blocked) {
        p.state.gate = next;
        ctx.gate.x = x;
        ctx.gate.getComponent(cc.PhysicsBoxCollider).apply();
      }
    }
    if (p.definition.mechanic === "conveyor") for (const piece of p.state.pieces.filter((piece2) => piece2.belt)) {
      const node = pieceNode(piece.id);
      if (!node) continue;
      piece.x = nextBeltX(piece);
      node.x = piece.x;
      const collider = node.getComponent(cc.PhysicsPolygonCollider);
      collider.apply();
    }
    const snapshot = run.session.snapshot(), remaining = run.session.stage.orders.slice(snapshot.orderIndex), boardTiers = ctx.host.itemParent.children.filter((node) => node !== ctx.host.tool && node.cakeId !== void 0 && node.active && !node.cakeDelivered && !node.cakeBusy).map((node) => node.getComponent(ctx.kind).fruitNumber), availability = checkCakeRecipeInventory([...boardTiers, ...unlaunchedCakeIngredients(p)], remaining.map((order) => order.tier));
    if (!availability.possible) {
      const parent = run.campaign.tiers[availability.missingTier].name, target = run.campaign.tiers[remaining[availability.orderIndex].tier].name;
      p.state.reason = "No " + parent + " pair remains for " + target + ". Retry this tray.";
      failCake();
      finishPuzzle();
      return;
    }
    ctx.clock = turns;
    p.state.resolvedTurn = turns;
    ctx.quiet = 0;
    ctx.host.createTool();
    refreshCakeHUD();
    if (p.held === null && p.state.reserve === null && !ctx.host.itemParent.children.some((node) => node.cakeBusy && !node.cakeDelivered)) {
      p.state.reason = "The batch is finished. Try a different plan.";
      failCake();
      finishPuzzle();
    }
  }

  // projects/tasty-travels/src/editor/CakeBoardView.ts
  var engine = () => window.cc;
  function cakeBoardView() {
    return engine()?.director?.getScene()?.getChildByName("Canvas")?.getComponent("GameScript");
  }
  function cakeBoardPoint(node, x = 0, y = 0) {
    const cc = engine(), board = cakeBoardView();
    if (!cc || !board) return;
    const camera = board.camera.getComponent(cc.Camera), point = camera.getWorldToScreenPoint(node.convertToWorldSpaceAR(cc.v2(x, y))), rect = cc.game.canvas.getBoundingClientRect(), view = cc.view.getViewportRect(), v = cakeViewport(), root = cakeViewportRoot().getBoundingClientRect(), dpr = cc.view._devicePixelRatio;
    return { x: (rect.left + (point.x * cc.view.getScaleX() + view.x) / dpr * v.scale - root.left) / v.scale, y: (rect.bottom - (point.y * cc.view.getScaleY() + view.y) / dpr * v.scale - root.top) / v.scale };
  }
  function cakeViewTier(node) {
    return node.getComponent("ToolScript").fruitNumber;
  }

  // projects/tasty-travels/src/editor/CakePlayClarity.ts
  function puzzleHoldVisible(p) {
    return p.definition.reserve && (p.state.reserve !== null || p.definition.stage !== 1 || p.definition.withinStage >= 9);
  }
  function matchingPlayCakes(p, orderTier, side = "any") {
    const board = cakeBoardView(), tier = p.held;
    if (!board || tier === null) return [];
    if (p.definition.mechanic === "gates" && side !== "any" && p.state.gate !== side) return [];
    const matches = board.itemParent.children.filter((node) => node !== board.tool && node.active && !node.cakeBusy && !node.cakeDelivered && node.cakeId !== void 0 && cakeViewTier(node) === tier && p.canMerge(node.cakeId) && (side === "any" || side === "left" && node.x < 0 || side === "right" && node.x > 0));
    if (orderTier === void 0) return matches;
    return matches.filter((node) => {
      const art = node.getChildByName("sp");
      if (!art) return false;
      const x = node.x + art.x * node.scale, y = node.y + art.y * node.scale;
      if (tier + 1 === orderTier) return p.definition.mechanic !== "plates" || side === "any" || Math.hypot(x - (side === "left" ? -120 : 120), y - 35) <= 100;
      if (tier + 1 > orderTier) return false;
      const coatings = p.state.pieces.filter((piece) => (piece.status === "ice" || piece.status === "shell") && piece.tier < orderTier);
      if (coatings.some((piece) => Math.hypot(piece.x - x, piece.y - y) < 145)) return true;
      const parents = board.itemParent.children.filter((parent) => parent !== board.tool && parent.active && !parent.cakeBusy && !parent.cakeDelivered && parent.cakeId !== void 0 && cakeViewTier(parent) > tier && cakeViewTier(parent) < orderTier && (side === "any" || side === "left" && parent.x < 0 || side === "right" && parent.x > 0));
      return parents.length === 0 || parents.some((parent) => Math.hypot(parent.x - x, parent.y - y) < 145);
    });
  }
  function holdIntroductionInstruction(p, orderTier) {
    if (p.definition.level !== 9 || !p.definition.reserve || p.state.reason || p.held === null) return null;
    if (p.state.thawed === 0) return "Match vanilla beside the ice.";
    if (orderTier === 2 && p.held === 0 && p.next === 1 && p.state.reserve === null && !p.state.swapped) return "HOLD vanilla. Use cocoa next.";
    if (orderTier === 2 && p.held === 1) return "Match cocoa for the lemon.";
    if (orderTier === 1 && p.held === 0) return "Finish the vanilla pair.";
    return null;
  }
  function compactPlayInstruction(p, orderTier) {
    const lesson = holdIntroductionInstruction(p, orderTier);
    if (lesson) return lesson;
    const copy = { batch: "Plan first. Match equal cakes.", ice: "Merge nearby to melt the ice.", shell: "Merge nearby to crack shells.", jam: "Merge nearby to clear jam.", split: "Prepare both sides of the tray.", plates: "Make the cake on its plate.", gates: "Prepare for the next open side.", conveyor: "Plan where the belt moves next.", cookies: "Rotate. Preview. Place.", rescue: "Catch fruit. Keep cake partners." };
    return copy[p.definition.mechanic] ?? "Plan first. Match equal cakes.";
  }

  // projects/tasty-travels/src/editor/CakeHUD.ts
  var host4 = globalThis;
  var shared3 = host4.cakeHUDState ??= {};
  function refreshCakeHUD(nextTier) {
    if (nextTier !== void 0) shared3.nextTier = nextTier;
    shared3.render?.();
  }
  function showCakeHint(text) {
    shared3.hint = text;
    shared3.render?.();
  }

  // projects/tasty-travels/src/editor/CakeTutorial.ts
  var cakeGuideKey = (id, outcome) => id + (id === "cake-07" ? "@obstacle-auto-v2:" : "@launch-v2:") + outcome;
  function showCakeTutorial(force = false) {
    const runtime = cakeRuntime();
    if (!runtime) return;
    force = force || sessionStorage.getItem("new01.cake.guide") === "1";
    sessionStorage.removeItem("new01.cake.guide");
    const state = runtime.session.snapshot(), id = state.stageId, profile = runtime.profile.snapshot();
    if (runtime.session.puzzle?.definition.mechanic === "cookies") return;
    if (!["playing", "paused"].includes(state.phase) || !force && (state.mode !== "tour" || id !== "cake-01" || !!profile.progress[id] || profile.tutorials.some((key) => key === cakeGuideKey(id, "done") || key === cakeGuideKey(id, "skipped")))) return;
    if (document.getElementById("cake-teaching")) return;
    const root = document.createElement("aside");
    root.id = "cake-teaching";
    root.dataset.drinkUi = "";
    root.setAttribute("aria-label", "Live launch guide");
    root.style.cssText = "position:absolute;inset:0;z-index:10003;pointer-events:none";
    const hand = document.createElementNS("http://www.w3.org/2000/svg", "svg"), image = document.createElementNS(hand.namespaceURI, "image");
    hand.classList.add("cake-guide-hand");
    hand.setAttribute("viewBox", "936 991 302 216");
    hand.setAttribute("overflow", "hidden");
    hand.setAttribute("aria-hidden", "true");
    image.setAttribute("href", "./assets/images/skin/cozy-drinks-ui-atlas-v1.png");
    image.setAttribute("width", "1254");
    image.setAttribute("height", "1254");
    hand.append(image);
    hand.style.cssText = "position:absolute;pointer-events:none";
    const skip = bakeryButton("Skip teaching", 11, () => finish(false), { caption: "Skip", variant: "secondary" });
    skip.title = "Skip guide";
    skip.style.cssText = "position:absolute;right:6px;top:28%;width:max(132px,calc(var(--cake-touch)*2.2));white-space:nowrap;pointer-events:auto";
    root.append(hand, skip);
    cakeViewportRoot().append(root);
    window.dispatchEvent(new Event("cake:dialog-changed"));
    let stopped = false, aiming = false, lastRead = 0, lastMessage = "", animation, frame = 0, completionAt = 0;
    const initialOrder = state.orderIndex, initialMerges = state.processedMerges.length;
    let lastTier;
    function visibility() {
      root.hidden = !!document.querySelector("[role=dialog]:not([hidden])");
      if (root.hidden || document.hidden) animation?.pause();
      else animation?.play();
    }
    function motion() {
      animation?.cancel();
      animation = void 0;
      if (!runtime.profile.snapshot().settings.reducedMotion) animation = hand.animate([{ opacity: 0.45 }, { opacity: 1 }, { opacity: 0.45 }], { duration: 1400, iterations: Infinity });
      visibility();
    }
    function finish(done, remember = true) {
      if (stopped) return;
      stopped = true;
      cancelAnimationFrame(frame);
      animation?.cancel();
      root.remove();
      showCakeHint();
      window.removeEventListener("cake:released", released);
      window.removeEventListener("cake:aimed", aimed);
      window.removeEventListener("cake:motion-settings", motion);
      window.removeEventListener("cake:dialog-changed", visibility);
      window.removeEventListener("cake:stage-changing", changing);
      document.removeEventListener("visibilitychange", visibility);
      if (remember) try {
        runtime.profile.learn(cakeGuideKey(id, done ? "done" : "skipped"));
      } catch {
      }
    }
    const released = () => {
      aiming = false;
      lastRead = 0;
    };
    const aimed = () => {
      aiming = true;
      lastRead = 0;
    };
    const changing = () => finish(false, false);
    function tick(now) {
      if (stopped) return;
      frame = requestAnimationFrame(tick);
      const board = cakeBoardView();
      if (!board) return;
      const s = runtime.session.snapshot();
      if (s.stageId !== id || s.phase === "lost") {
        finish(false);
        return;
      }
      const advanced = id === "cake-42" ? s.orderIndex > runtime.session.stage.orders.findIndex((order) => order.tier === 9) : s.orderIndex > initialOrder;
      if (advanced && !completionAt) {
        completionAt = now;
        try {
          runtime.profile.learn(cakeGuideKey(id, "done"));
        } catch {
        }
      }
      if (s.phase === "won" || completionAt && now - completionAt > 2300) {
        finish(advanced);
        return;
      }
      const pieces = board.itemParent.children.filter((node) => node.active && node !== board.tool && !node.cakeBusy && !node.cakeDelivered && node.name.startsWith("beike"));
      const held = board.tool, tier = held ? cakeViewTier(held) : void 0, puzzle = runtime.session.puzzle, match = tier === void 0 ? void 0 : puzzle ? matchingPlayCakes(puzzle, runtime.session.stage.orders[s.orderIndex]?.tier, puzzle.definition.zones[s.orderIndex] ?? "any")[0] : pieces.find((node) => cakeViewTier(node) === tier);
      let target = held ?? void 0, kind = "held", message = "", short = "";
      if (advanced) {
        message = s.orderIndex >= runtime.session.stage.orders.length ? "Orders served. Finish the remaining puzzle goal." : "Order served automatically. The following order is now the front ticket.";
        short = s.orderIndex >= runtime.session.stage.orders.length ? "Finish the puzzle goal." : "Next order ready.";
        kind = "ticket";
      } else if (!held) {
        message = "Your cake is moving upward. Wait for the next cake at the bottom.";
        short = "Wait next cake.";
        target = pieces.at(-1);
        kind = "launched";
      } else if (id === "cake-07" && s.drops === 0 && !puzzle) {
        const lane = currentCakeObstacleBoard()?.lane ?? "middle";
        message = "Equipment takes side space. Aim through the clear " + lane + " lane. Cakes stopped underneath can still merge.";
        short = "Clear lane: " + lane;
        kind = "obstacle";
      } else if (aiming) {
        message = "Let go to shoot along the aiming line toward the matching cake.";
        short = "Release along the line.";
      } else if (runtime.session.puzzle && id !== "cake-01") {
        const p = runtime.session.puzzle, order = runtime.session.stage.orders[s.orderIndex]?.tier, lesson = holdIntroductionInstruction(p, order);
        message = lesson ?? p.definition.hint;
        short = compactPlayInstruction(p, order);
        target = match ?? held ?? void 0;
        kind = lesson?.startsWith("HOLD ") ? "hold" : match ? "match" : "held";
      } else if (id === "cake-05" && s.drops === 0) {
        message = "Launch the larger cake to one side. Leave room to merge the two smaller cakes.";
        short = "Leave pair space.";
      } else if (match) {
        message = "Aim at the matching cake in the tray. Release to launch into it; matching cakes merge on contact.";
        short = "Aim at its match.";
        target = match;
        kind = "match";
      } else if (id === "cake-04" && s.processedMerges.length > initialMerges) {
        message = "Keep the larger cake in the tray. Make another matching cake from the small pair.";
        short = "Make next pair.";
      } else if (id === "cake-05" && s.drops > 0) {
        message = "Different sizes do not merge. Match the small cakes first, then match the larger pair.";
        short = "Match small pair.";
      } else if (id === "cake-07") {
        message = "Make the cake pictured in BAKE THIS by merging. NEXT CAKE is the next launch, not the next order.";
        short = "Serve BAKE THIS.";
      } else if (id === "cake-23") {
        message = "Launch matching cakes to merge. Some larger merges earn coins; serving the pictured order adds its tip.";
        short = "Merge, then serve.";
      } else if (id === "cake-42") {
        const final = runtime.session.stage.orders[s.orderIndex]?.tier === 9;
        message = final ? "Build and match two Rose Towers in the tray. They merge into the final Star Wedding Cake." : "Serve the pictured front cake first. The final Star Wedding Cake comes later in this service.";
        short = final ? "Match two towers." : "Serve the front cake.";
      } else if (s.drops > 0) {
        message = "Watch NEXT CAKE. Launch matching cakes together and leave space above the dashed line.";
        short = "Keep match space.";
      } else {
        message = "Drag from the cake at the BOTTOM toward an UPWARD target. Release to shoot along the line. Tap a lane for a straight shot.";
        short = "Drag from cake. Aim up. Release.";
      }
      if (now - lastRead > 100 || tier !== lastTier) {
        lastRead = now;
        lastTier = tier;
        const p = runtime.session.puzzle, constrained = cakeViewport().height * cakeViewport().scale < 650 || !!p && puzzleHoldVisible(p), text = constrained ? short : message;
        if (text !== lastMessage) {
          lastMessage = text;
          showCakeHint(text);
        }
        root.dataset.step = kind;
        root.dataset.instruction = message;
        root.dataset.launches = String(s.drops);
        root.dataset.merges = String(s.processedMerges.length - initialMerges);
        root.dataset.target = kind;
        visibility();
      }
      const v = cakeViewport(), size = Math.max(44, 32 / v.scale), compact = v.height * v.scale < 420;
      if (root.dataset.compact !== String(compact)) {
        root.dataset.compact = String(compact);
        skip.style.width = compact ? "var(--cake-touch)" : "max(132px,calc(var(--cake-touch)*2.2))";
        skip.style.padding = compact ? "4px" : "";
        const label = skip.querySelector("span");
        if (label) label.style.display = compact ? "none" : "";
      }
      hand.style.width = size + "px";
      hand.style.height = size * 0.72 + "px";
      if (kind === "ticket") {
        const box = document.querySelector(".cake-hud-order")?.getBoundingClientRect(), r = cakeViewportRoot().getBoundingClientRect();
        if (box) {
          hand.style.left = (box.left - r.left) / v.scale + 8 + "px";
          hand.style.top = (box.bottom - r.top) / v.scale - 12 + "px";
        }
        hand.style.visibility = "visible";
        return;
      }
      if (kind === "hold") {
        const box = document.querySelector('[data-puzzle-action="hold"]')?.getBoundingClientRect(), r = cakeViewportRoot().getBoundingClientRect();
        if (box && box.width > 0 && box.height > 0) {
          hand.style.transform = "";
          hand.style.left = (box.right - r.left) / v.scale - size * 0.7 + "px";
          hand.style.top = (box.top - r.top) / v.scale - size * 0.35 + "px";
          hand.style.visibility = "visible";
        } else hand.style.visibility = "hidden";
        return;
      }
      const art = target?.getChildByName("sp") ?? target, equipment = currentCakeObstacleBoard(), point = kind === "obstacle" && equipment && held ? cakeBoardPoint(board.itemParent, equipment.aimX, held.y) : art ? cakeBoardPoint(art, (0.5 - art.anchorX) * art.width, (0.5 - art.anchorY) * art.height) : void 0;
      hand.style.visibility = point ? "visible" : "hidden";
      if (point) {
        const left = point.x < v.width / 2;
        hand.style.transform = left ? "scaleX(-1)" : "";
        hand.style.left = Math.max(0, Math.min(v.width - size, point.x + (left ? 3 : -size * 0.9))) + "px";
        hand.style.top = Math.max(0, Math.min(v.height - size * 0.72, point.y - size * 0.36)) + "px";
        root.dataset.targetX = String(point.x);
        root.dataset.targetY = String(point.y);
      }
    }
    window.addEventListener("cake:released", released);
    window.addEventListener("cake:aimed", aimed);
    window.addEventListener("cake:motion-settings", motion);
    window.addEventListener("cake:dialog-changed", visibility);
    window.addEventListener("cake:stage-changing", changing);
    document.addEventListener("visibilitychange", visibility);
    motion();
    frame = requestAnimationFrame(tick);
  }

  // projects/tasty-travels/src/gameplay/CakePhysicalBounds.ts
  function cakePhysicalBottom(value, kind, point) {
    const node = value, shape = node.getComponent(kind);
    if (!shape?.enabled || !shape.getAABB || !node.parent) return node.y;
    const box = shape.getAABB();
    if (!Number.isFinite(box.y) || box.height <= 0 || box.height > 1e5) return node.y;
    const bottom = node.parent.convertToNodeSpaceAR(point(box.x + box.width / 2, box.y)).y;
    if (!Number.isFinite(bottom)) throw Error("Cake failure-line coordinate conversion failed.");
    return bottom;
  }

  // projects/tasty-travels/src/input/DrinkDropInput.ts
  var DrinkDropInput = class {
    stopped = false;
    disposed = false;
    released = false;
    paused = false;
    pending = /* @__PURE__ */ new Set();
    ports;
    gesture;
    constructor(ports) {
      this.ports = ports;
    }
    deferred = [];
    current() {
      return this.stopped || this.disposed || this.paused || this.ports.ended() || this.ports.blocked?.() ? null : this.ports.piece();
    }
    pause() {
      this.cancel();
      this.paused = true;
    }
    resume() {
      if (!this.disposed && !this.stopped) {
        this.paused = false;
        const pending = this.deferred.splice(0);
        for (const callback of pending) if (!this.ports.ended()) callback();
      }
    }
    place(piece, x, angle) {
      const bounds = this.ports.bounds(), geometry = this.ports.geometry(piece), tuning = this.ports.tuning(), left = bounds.left + (geometry.leftExtent ?? geometry.width / 2), right = bounds.right - (geometry.rightExtent ?? geometry.width / 2), position = geometry.leftExtent === void 0 ? clampDropX(x, geometry.width, bounds.left, bounds.right) : left > right ? (left + right) / 2 : Math.max(left, Math.min(right, x));
      this.ports.place(piece, position, angle ?? 180 + position / tuning.halfWidth * 9);
    }
    begin(x, y) {
      const piece = this.current();
      if (piece === null) return false;
      const before = this.ports.geometry(piece), aimX = before.aimX ?? before.x, aimY = before.aimY ?? before.y;
      const width = (before.leftExtent ?? before.width / 2) + (before.rightExtent ?? before.width / 2), fromCake = y !== void 0 && aimY !== void 0 && Math.abs(x - aimX) <= width / 2 + 16 && Math.abs(y - aimY) <= (before.height ?? width) / 2 + 16;
      this.ports.begin(piece, this.released);
      this.place(piece, fromCake ? before.x : x);
      const placed = this.ports.geometry(piece);
      this.gesture = { piece, startX: x, startY: y, originX: placed.x, aimX: placed.aimX ?? placed.x, aimY: placed.aimY ?? placed.y, fromCake };
      return true;
    }
    move(x, y) {
      const piece = this.current(), g = this.gesture;
      if (piece === null || !g || g.piece !== piece) return false;
      if (y !== void 0 && g.startY !== void 0 && g.aimY !== void 0) {
        const distance = Math.hypot(x - g.startX, y - g.startY), upward = y - g.startY;
        if (g.direction || g.fromCake && distance >= 12 || upward >= 20) {
          if (y < g.aimY - 16) {
            this.cancel();
            return false;
          }
          const angle = Math.max(-65 * Math.PI / 180, Math.min(65 * Math.PI / 180, Math.atan2(x - g.aimX, Math.max(0.01, y - g.aimY))));
          g.direction = { x: Math.sin(angle), y: Math.cos(angle) };
          this.place(piece, g.originX, 180 - angle * 180 / Math.PI);
          return true;
        }
      }
      this.place(piece, g.fromCake ? g.originX : x);
      return true;
    }
    cancel() {
      const g = this.gesture;
      this.gesture = void 0;
      if (g && this.ports.piece() === g.piece && !this.ports.ended()) {
        this.place(g.piece, g.originX);
        this.ports.cancel?.(g.piece);
      }
    }
    end() {
      const piece = this.current(), gesture = this.gesture;
      this.gesture = void 0;
      if (piece === null || !gesture || gesture.piece !== piece) {
        if (gesture) this.ports.cancel?.(gesture.piece);
        return false;
      }
      if (!this.released) {
        this.released = true;
        this.ports.firstRelease(piece);
      }
      const point = this.ports.geometry(piece);
      this.ports.release(piece, dropImpulse(point.x, this.ports.mass(piece), this.ports.tuning()), gesture.direction);
      this.ports.clear(piece);
      this.after(1, () => this.ports.arm(piece));
      this.after(0.5, () => this.ports.createNext());
      this.ports.playDrop();
      return true;
    }
    after(seconds, callback) {
      let cancel = () => {
      };
      cancel = this.ports.schedule(seconds, () => {
        this.pending.delete(cancel);
        if (this.stopped || this.disposed || this.ports.ended()) return;
        if (this.paused) this.deferred.push(callback);
        else callback();
      });
      this.pending.add(cancel);
    }
    stop() {
      if (this.stopped) return;
      this.cancel();
      this.stopped = true;
      for (const cancel of this.pending) cancel();
      this.pending.clear();
      this.deferred.length = 0;
    }
    dispose() {
      if (this.disposed) return;
      this.disposed = true;
      this.stop();
    }
  };

  // projects/tasty-travels/src/gameplay/DrinkDropBinding.ts
  var child2 = (parent, name) => {
    const node = parent.getChildByName(name);
    if (!node) throw Error("Missing drop node: " + name);
    return node;
  };
  var component = (node, kind) => node.getComponent(kind);
  function bindDrinkDropInput(host5, toolKind, position, play) {
    const engine2 = globalThis.cc;
    return new DrinkDropInput({
      piece: () => host5.tool,
      ended: () => host5.isEnd,
      blocked: () => !cakeInputAllowed() || !!globalThis.drinkUiInput,
      geometry: (piece) => {
        const sp = child2(piece, "sp");
        return { x: piece.x, y: piece.y, width: piece.width, height: sp.height * piece.scale, aimX: piece.x + (sp.x + (0.5 - sp.anchorX) * sp.width) * piece.scale, aimY: piece.y + (sp.y + (0.5 - sp.anchorY) * sp.height) * piece.scale, leftExtent: (sp.width * sp.anchorX - sp.x) * piece.scale, rightExtent: (sp.width * (1 - sp.anchorX) + sp.x) * piece.scale };
      },
      mass: (piece) => component(piece, engine2.RigidBody).getMass?.() ?? 1,
      bounds: () => {
        const piece = host5.tool;
        if (!piece) throw Error("No waiting cake to aim.");
        const art = child2(piece, "sp"), top = piece.y + (art.y + art.height * (1 - art.anchorY)) * piece.scale, bottom = piece.y + (art.y - art.height * art.anchorY) * piece.scale, walls = measureCakeTrayWalls(host5), a = cakeTrayLimits(walls, top), b = cakeTrayLimits(walls, bottom);
        return { left: Math.max(a.left, b.left), right: Math.min(a.right, b.right) };
      },
      tuning: () => getDrinkLevel().drop,
      place: (piece, x, angle) => {
        piece.x = x;
        const guide = child2(piece, "baixian"), sp = child2(piece, "sp");
        guide.x = sp.x + (0.5 - sp.anchorX) * sp.width;
        guide.y = sp.y + (0.5 - sp.anchorY) * sp.height;
        guide.angle = angle;
        window.dispatchEvent(new Event("cake:aimed"));
      },
      begin: (piece, released) => {
        child2(piece, "baixian").active = true;
        if (released) host5.beikeTeach.active = false;
        host5.hand.active = false;
        piece.zIndex = host5.itemParent.childrenCount;
      },
      cancel: (piece) => {
        child2(piece, "baixian").active = false;
      },
      firstRelease: () => {
        host5.isOnce = true;
        host5.beikeTeach.active = false;
        host5.hand.active = false;
      },
      release: (piece, impulse, direction) => {
        const released = cakeRuntime()?.session.release();
        if (released) {
          markCakeRelease(piece, released.id);
          window.dispatchEvent(new Event("cake:released"));
        }
        host5.consecutiveMergeCount = 0;
        child2(piece, "baixian").active = false;
        const body = component(piece, engine2.RigidBody);
        body.awake = true;
        component(piece, engine2.PhysicsPolygonCollider).enabled = true;
        body.applyLinearImpulse(engine2.v2(impulse.x, impulse.y), body.getWorldCenter(), true);
        if (direction) {
          const a = host5.itemParent.convertToWorldSpaceAR(engine2.v2(0, 0)), b = host5.itemParent.convertToWorldSpaceAR(engine2.v2(direction.x, direction.y)), dx = b.x - a.x, dy = b.y - a.y, length = Math.hypot(dx, dy), speed = Math.hypot(body.linearVelocity.x, body.linearVelocity.y);
          if (length > 0 && Number.isFinite(speed)) body.linearVelocity = engine2.v2(dx / length * speed, dy / length * speed);
        }
      },
      clear: (piece) => {
        if (host5.tool === piece) host5.tool = null;
      },
      arm: (piece) => {
        component(piece, toolKind()).isTool = true;
      },
      createNext: () => host5.createTool(),
      playDrop: play,
      schedule: (seconds, callback) => {
        host5.scheduleOnce(callback, seconds);
        return () => host5.unschedule(callback);
      }
    });
  }

  // projects/tasty-travels/src/gameplay/CakeSceneController.ts
  var read = (node, kind) => node.getComponent(kind);
  function registerCakeScene(require2, module, exports) {
    const cc = globalThis.cc;
    const data = require2("./DataScript").default;
    const pieceModule = require2("./ToolScript");
    const sound = require2("./Manager/SoundManager").SoundManager;
    const manager = require2("./Manager/GameManager").GameManager;
    cc._RF.push(module, "8495aGo165L3J5PCFH/6bNt", "GameScript");
    class CakeScene extends cc.Component {
      canvas;
      bg;
      bg1;
      coin;
      role;
      gameView;
      itemParent;
      mask;
      tip1;
      tip2;
      maskHeiDi;
      coinUI;
      coinUI2;
      bronPoint;
      toolNode;
      toolNode2;
      nextToolSp;
      nextToolSp2;
      downLoadBtn;
      downLoadBtnH;
      logo;
      hand;
      beikeTeach;
      dikuang;
      camera;
      tipLab1_1;
      tipLab1_2;
      tipLab2_1;
      tipLab2_2;
      tipLab3_1;
      tipLab3_2;
      tipLab4_1;
      tipLab4_2;
      NextLab;
      NextLab2;
      spTool = [];
      tool = null;
      toolNum = 0;
      isOnce = false;
      isEnd = false;
      consecutiveMergeCount = 0;
      input;
      alive = true;
      keys = (event) => {
        if (puzzleKeyboard(event)) return;
        if (event.ctrlKey || event.metaKey || event.altKey || this.isEnd || this.failurePending || !this.tool) return;
        if (event.target instanceof HTMLElement && event.target.closest("input,textarea,select,[data-drink-ui]")) return;
        if (document.querySelector('[role="dialog"]:not([hidden])')) return;
        if (event.code !== "Space" && event.code !== "ArrowLeft" && event.code !== "ArrowRight") return;
        event.preventDefault();
        globalThis.drinkUiInput = false;
        if (event.code === "Space") {
          if (!event.repeat) {
            this.getDrinkInput().begin(this.tool.x);
            this.getDrinkInput().end();
          }
        } else this.getDrinkInput().begin(this.tool.x + (event.code === "ArrowLeft" ? -20 : 20));
      };
      failurePending = false;
      waitingHomeY;
      pendingMerges = [];
      deliveryQueue = [];
      deliveryActive = false;
      coinGeneration = 0;
      motionSettings = () => {
        if (reducedCakeMotion()) {
          cc.Tween.stopAllByTarget(this.hand);
          cc.Tween.stopAllByTarget(this.beikeTeach);
          this.hand.scale = 1;
          this.beikeTeach.active = false;
        }
      };
      playNextDelivery() {
        if (this.deliveryActive || !this.alive) return;
        const flight = this.deliveryQueue.shift();
        if (!flight) return;
        this.deliveryActive = true;
        flight();
      }
      get kind() {
        return pieceModule.default;
      }
      onLoad() {
        globalThis.cakeSwitchStage = (next, level) => this.switchStage(next, level);
        cc.director.getPhysicsManager().enabled = true;
        cc.director.getCollisionManager().enabled = true;
        this.downLoadBtn.active = this.downLoadBtnH.active = this.logo.active = false;
        this.setLanguage();
        applyDrinkSkin(cc, this.gameView);
        this.changeLV();
        cc.view.setResizeCallback(() => {
          if (this.alive) this.changeLV();
        });
        this.gameStart();
        installCakeObstacles(this, cakeRuntime().session.stage, cakeRuntime().campaign, cakeRuntime().session.snapshot().obstacleSeed ?? 0, cakeRuntime().session.snapshot().mode === "tour" && !cakeRuntime().session.puzzle);
        installCakePuzzleScene(this, this.kind);
        refreshCakeHUD();
        document.addEventListener("keydown", this.keys, true);
        window.addEventListener("cake:motion-settings", this.motionSettings);
        const canvas = document.getElementById("GameCanvas");
        if (canvas) {
          canvas.tabIndex = 0;
          canvas.setAttribute("aria-label", "Cake tray. Aim the bottom cake. Arrow keys aim. Space launches upward.");
        }
        window.dispatchEvent(new Event("cake:engine-ready"));
      }
      start() {
        this.node.on(cc.Node.EventType.TOUCH_START, this.playBgm, this);
      }
      async switchStage(next, level) {
        const skin = next.profile.snapshot().commerce.skin, file = skin === "classic" ? destinationScene(next.session.stage.destination, "portrait") : cakeSkinFiles[skin], changed = file !== activeCakeKitchen();
        let prepared;
        if (changed) {
          prepared = new Image();
          prepared.src = file;
          await prepared.decode();
        }
        if (!next.recovering) saveCakeScene(this, this.kind);
        window.dispatchEvent(new Event("cake:stage-changing"));
        cc.director.pause();
        this.isEnd = true;
        this.input?.dispose();
        this.input = void 0;
        this.unscheduleAllCallbacks();
        this.coinGeneration++;
        const stop = (node) => {
          cc.Tween.stopAllByTarget(node);
          for (const child4 of [...node.children]) stop(child4);
        };
        for (const node of [...this.itemParent.children]) {
          stop(node);
          node.cakeBusy = true;
          const piece = read(node, this.kind);
          if (piece) piece.isEnd = true;
          const collider = read(node, cc.PhysicsPolygonCollider);
          if (collider) collider.enabled = false;
          const body = read(node, cc.RigidBody);
          if (body) body.active = false;
          node.active = false;
          node.parent = null;
          node.destroy();
        }
        for (const parent of [this.coinUI, this.coinUI2]) for (const node of [...parent.children]) {
          stop(node);
          node.active = false;
          if (node.cakeAward) {
            node.parent = null;
            node.destroy();
          }
        }
        data.ToolArray = [];
        this.tool = null;
        this.toolNum = 0;
        this.isOnce = false;
        this.consecutiveMergeCount = 0;
        this.pendingMerges = [];
        this.deliveryQueue = [];
        this.deliveryActive = false;
        this.failurePending = false;
        resetCakeCheckpointClock();
        activateCakeRun(next, level);
        if (changed) await refreshCakeKitchen(prepared);
        this.isEnd = false;
        this.hand.active = false;
        this.beikeTeach.active = false;
        this.changeLV();
        installCakeObstacles(this, next.session.stage, next.campaign, next.session.snapshot().obstacleSeed ?? 0, next.session.snapshot().mode === "tour" && !next.session.puzzle);
        this.createTool();
        this.showOrder();
        this.refreshCoins();
        restoreCakeScene(this, this.kind, data);
        installCakePuzzleScene(this, this.kind);
        showCakeTutorial();
        saveCakeScene(this, this.kind);
        if (next.session.phase === "playing") {
          cc.director.resume();
          applyCakeAudioSettings();
        }
        window.dispatchEvent(new Event("cake:stage-changed"));
      }
      gameStart() {
        this.mask.active = false;
        this.toolNode.active = false;
        this.hand.active = false;
        this.beikeTeach.active = false;
        this.tip1.active = false;
        for (const ui of [this.coinUI, this.coinUI2]) for (const child4 of ui.children) child4.active = false;
        const lineParts = [this.gameView.getChildByName("hongxian")];
        for (let i = 0; i < lineParts.length; i++) {
          lineParts[i].color = cc.color(156, 67, 46);
          lineParts.push(...lineParts[i].children);
        }
        this.createTool();
        for (const [type, fn] of [[cc.Node.EventType.TOUCH_START, this.game1_Start], [cc.Node.EventType.TOUCH_MOVE, this.game1_Move], [cc.Node.EventType.TOUCH_END, this.game1_End], [cc.Node.EventType.TOUCH_CANCEL, this.game1_Cancel]]) this.gameView.on(type, fn, this);
        this.showOrder();
        const align = (node) => {
          node.getComponent(cc.Widget)?.updateAlignment();
          for (const child4 of node.children) align(child4);
        };
        align(this.node);
        restoreCakeScene(this, this.kind, data);
        showCakeTutorial();
      }
      getDrinkInput() {
        return this.input ??= bindDrinkDropInput(this, () => this.kind, (node, parent) => {
          const utils = require2("./Tool/Utils").default;
          return utils.getNodePos(node, parent);
        }, () => sound.playEffect("move", false, false, false, 1));
      }
      game1_Start(event) {
        if (this.failurePending) return false;
        if (cakeRuntime()?.session.puzzle?.definition.mechanic === "cookies") {
          if (globalThis.drinkUiInput) return false;
          return puzzleCookieAction("preview", this.itemParent.convertToNodeSpaceAR(event.touch.getLocation()));
        }
        const point = this.itemParent.convertToNodeSpaceAR(event.touch.getLocation());
        return this.getDrinkInput().begin(point.x, point.y);
      }
      game1_Move(event) {
        if (this.failurePending) return false;
        const point = this.itemParent.convertToNodeSpaceAR(event.touch.getLocation());
        return this.getDrinkInput().move(point.x, point.y);
      }
      game1_End() {
        if (this.failurePending) return false;
        return this.getDrinkInput().end();
      }
      game1_Cancel() {
        this.getDrinkInput().cancel();
      }
      createTool() {
        if (this.isEnd || this.tool) return;
        const puzzle = cakeRuntime()?.session.puzzle;
        if (puzzle && (puzzle.held === null || puzzle.definition.mechanic === "cookies" || !puzzleReadyForLaunch())) return;
        const sequence = getDrinkLevel().spawnSequence;
        this.toolNum %= sequence.length;
        const tier = puzzle ? puzzle.held : sequence[this.toolNum], node = cc.instantiate(this.spTool[tier]);
        this.tool = node;
        this.toolNum++;
        const guide = node.getChildByName("baixian");
        guide.active = false;
        guide.color = cc.color(150, 97, 50);
        read(node, cc.RigidBody).awake = false;
        read(node, cc.PhysicsPolygonCollider).enabled = false;
        read(node, this.kind).fruitNumber = tier;
        node.x = this.bronPoint.x;
        node.y = this.bronPoint.y;
        node.parent = this.itemParent;
        node.active = true;
        data.ToolArray.push(node);
        const image = node.getChildByName("sp");
        image.scale = 0;
        cc.tween(image).to(0.2, { scale: 1 }, { easing: "bounceOut" }).start();
        const next = puzzle ? puzzle.next ?? tier : sequence[this.toolNum % sequence.length], frame = read(this.spTool[next].getChildByName("sp"), cc.Sprite).spriteFrame;
        refreshCakeHUD(next);
        for (const preview of [this.nextToolSp, this.nextToolSp2]) {
          read(preview, cc.Sprite).spriteFrame = frame;
          fitDrinkPreview(preview, next);
          preview.scale = 0;
          cc.tween(preview).to(0.2, { scale: data.nextIconScale[next] ?? 1 }, { easing: "bounceOut" }).start();
        }
      }
      createTool2(tier, point, _first, _second, sourceIds = []) {
        if (this.isEnd) return;
        const node = cc.instantiate(this.spTool[tier]);
        node.parent = this.itemParent;
        const mergedArt = node.getChildByName("sp");
        node.x = point.x - mergedArt.x * node.scale;
        node.y = point.y - mergedArt.y * node.scale;
        node.active = true;
        node.getChildByName("baixian").active = false;
        const collider = read(node, cc.PhysicsPolygonCollider);
        collider.enabled = false;
        const mergedPiece = read(node, this.kind);
        mergedPiece.fruitNumber = tier;
        mergedPiece.down = true;
        markCakeMerged(node);
        puzzleAttachMergedSupport(node, sourceIds);
        data.ToolArray.push(node);
        const image = node.getChildByName("sp");
        image.scale = 0;
        cc.tween(image).to(0.1, { scale: 1 }, { easing: "bounceOut" }).call(() => {
          if (!this.alive) return;
          this.pendingMerges.push({ id: node.cakeId, run: () => {
            if (!this.alive) return;
            node.cakeBusy = false;
            const result = mergeCake(tier, point.x, point.y);
            this.refreshCoins();
            if (result?.accepted) {
              this.animateAward(result.bonus, node);
              if (result.tip) this.animateAward(result.tip, this.role.getChildByName("order0"));
            }
            this.showOrder();
            if (result?.delivered) {
              node.cakeBusy = true;
              node.cakeDelivered = true;
              collider.enabled = false;
              read(node, cc.RigidBody).active = false;
              const index = data.ToolArray.indexOf(node);
              if (index >= 0) data.ToolArray.splice(index, 1);
              sound.playEffect("success", false, false, false, 0.5);
              let receiptFinished = false;
              const finish = () => {
                if (receiptFinished) return;
                receiptFinished = true;
                node.parent = null;
                node.destroy();
                this.deliveryActive = false;
                this.playNextDelivery();
                if (result.won) showCakeResult();
              };
              if (result.won) {
                this.isEnd = true;
                this.input?.stop();
              }
              this.deliveryQueue.push(() => {
                if (!this.alive) return;
                this.scheduleOnce(finish, 1.2);
                if (reducedCakeMotion()) finish();
                else {
                  const utils = require2("./Tool/Utils").default;
                  const destination = utils.getNodePos(this.role.getChildByName("order0"), this.itemParent);
                  cc.tween(node).to(0.8, { x: destination.x, y: destination.y, scale: 0.35 }).call(finish).start();
                }
              });
              this.playNextDelivery();
              return;
            }
            this.scheduleOnce(() => {
              if (!this.alive) return;
              collider.enabled = true;
              const body = read(node, cc.RigidBody);
              body.awakeOnLoad = true;
              body.linearVelocity = cc.v2(0, 200);
              collider.apply();
            }, 0);
          } });
        }).start();
        const glow = node.getChildByName("light");
        glow.opacity = 255;
        cc.tween(glow).to(1.5, { opacity: 0 }).start();
      }
      showOrder() {
        updateCakeOrders(cc, this.gameView);
        refreshCakeHUD();
      }
      animateAward(amount, origin) {
        if (!amount || reducedCakeMotion()) return;
        const parent = data.setLV === 0 ? this.coinUI2 : this.coinUI;
        const utils = require2("./Tool/Utils").default;
        const point = utils.getNodePos(origin, parent), count = Math.min(5, Math.ceil(amount / 100));
        sound.playEffect("coinPop", false, false, false, 0.5);
        for (let i = 0; i < count; i++) {
          const coin = cc.instantiate(this.coin);
          coin.cakeAward = true;
          coin.parent = parent;
          coin.x = point.x;
          coin.y = point.y;
          coin.scale = 0.65;
          coin.opacity = 255;
          coin.active = true;
          cc.tween(coin).to(0.12, { x: point.x + (i - (count - 1) / 2) * 24, y: point.y + 20 }).to(0.4, { x: 0, y: 0, scale: 0.3 }).call(() => {
            coin.parent = null;
            coin.destroy();
          }).start();
        }
      }
      refreshCoins() {
        refreshCakeHUD();
        const score = cakeRuntime()?.session.snapshot().score ?? 0;
        data.all_Coin_Num = data.last_Coin_Num = score;
        const labels = [this.coinUI, this.coinUI2].map((ui) => read(ui.getChildByName("New Label"), cc.Label)), generation = ++this.coinGeneration;
        const start = Number(labels[0].string) || 0;
        if (reducedCakeMotion()) {
          for (const label of labels) label.string = String(score);
          return;
        }
        const value = { amount: start };
        cc.tween(value).to(0.5, { amount: score }, { progress: (from, to, _current, fraction) => {
          const amount = from + (to - from) * fraction;
          if (this.alive && generation === this.coinGeneration) for (const label of labels) label.string = String(Math.round(amount));
          return amount;
        } }).start();
      }
      EndStep() {
        if (!this.isEnd) this.failurePending = true;
      }
      lateUpdate() {
        const ready = this.pendingMerges.splice(0).sort((a, b) => a.id - b.id);
        for (const event of ready) event.run();
        if (!this.failurePending || this.isEnd) return;
        if (this.itemParent.children.some((n) => n.cakeBusy && !n.cakeDelivered)) return;
        const utils = require2("./Tool/Utils").default, line = utils.getNodePos(this.gameView.getChildByName("hongxian"), this.itemParent);
        const failed = this.itemParent.children.find((n) => n !== this.tool && n.active && !n.cakeBusy && read(n, this.kind)?.down && cakePhysicalBottom(n, cc.PhysicsPolygonCollider, cc.v2) <= line.y);
        this.failurePending = false;
        if (failed) {
          this.gameView.getChildByName("hongxian").opacity = 255;
          failed.getChildByName("light").opacity = 255;
          failCake();
          this.isEnd = true;
          this.input?.stop();
          saveCakeScene(this, this.kind);
          showCakeResult(read(failed, this.kind).fruitNumber);
        }
      }
      playBgm() {
        manager.canPlayAudio = true;
        this.node.off(cc.Node.EventType.TOUCH_START, this.playBgm, this);
        sound.playEffect("bgm2", true, false, false, 1.5);
        sound.playEffect("bgm", true, false, false, 1);
      }
      update(dt) {
        updateCakePuzzleScene(dt);
        updateCakeCheckpoint(this, this.kind, dt);
      }
      changeLV() {
        const { width, height } = cc.view.getCanvasSize();
        data.setLV = 1;
        this.bg.active = true;
        this.bg1.active = false;
        const board = this.dikuang.getChildByName("shu").getChildByName("ban");
        board.getChildByName("veng").active = false;
        board.getChildByName("heng").active = false;
        this.tip1.getChildByName("veng").active = false;
        this.tip1.getChildByName("heng").active = true;
        const camera = read(this.camera, cc.Camera);
        camera.zoomRatio = 1;
        this.camera.y = 0;
        this.waitingHomeY ??= this.bronPoint.y;
        this.bronPoint.y = this.waitingHomeY - cakeLowerRailExtension;
        this.gameView.getChildByName("hongxian").y = -248 - cakeLowerRailExtension;
        if (this.nextToolSp.parent) this.nextToolSp.parent.active = false;
        if (this.nextToolSp2.parent) this.nextToolSp2.parent.active = false;
        this.coinUI.active = true;
        this.coinUI2.active = false;
        this.itemParent.y = 0;
        this.toolNode.x = this.bronPoint.x;
        this.toolNode.y = -280 - cakeLowerRailExtension;
        this.role.scale = 1;
        this.role.active = false;
        layoutDrinkSkin(this.gameView, width, height);
      }
      setLanguage() {
        const next = "NEXT";
        this.NextLab.string = this.NextLab2.string = next;
        for (const suffix of ["1", "2"]) {
          this["tipLab1_" + suffix].string = "LAUNCH THE CAKES";
          this["tipLab2_" + suffix].string = "UPWARD TO MERGE";
          this["tipLab3_" + suffix].string = "KEEP LANDED CAKES";
          this["tipLab4_" + suffix].string = "ABOVE THE FAIL LINE";
        }
      }
      downLoad() {
      }
      downLoadApp() {
      }
      onDestroy() {
        this.alive = false;
        this.deliveryQueue.length = 0;
        this.pendingMerges.length = 0;
        this.input?.dispose();
        cc.view.setResizeCallback(null);
        document.removeEventListener("keydown", this.keys, true);
        window.removeEventListener("cake:motion-settings", this.motionSettings);
        for (const [type, fn] of [[cc.Node.EventType.TOUCH_START, this.game1_Start], [cc.Node.EventType.TOUCH_MOVE, this.game1_Move], [cc.Node.EventType.TOUCH_END, this.game1_End], [cc.Node.EventType.TOUCH_CANCEL, this.game1_Cancel]]) this.gameView.off(type, fn, this);
        this.node.off(cc.Node.EventType.TOUCH_START, this.playBgm, this);
      }
    }
    cc._decorator.property(cc.Node)(CakeScene.prototype, "canvas");
    cc._decorator.property(cc.Node)(CakeScene.prototype, "bg");
    cc._decorator.property(cc.Node)(CakeScene.prototype, "bg1");
    cc._decorator.property(cc.Node)(CakeScene.prototype, "coin");
    cc._decorator.property(cc.Node)(CakeScene.prototype, "role");
    cc._decorator.property(cc.Node)(CakeScene.prototype, "gameView");
    cc._decorator.property(cc.Node)(CakeScene.prototype, "itemParent");
    cc._decorator.property(cc.Node)(CakeScene.prototype, "mask");
    cc._decorator.property(cc.Node)(CakeScene.prototype, "tip1");
    cc._decorator.property(cc.Node)(CakeScene.prototype, "tip2");
    cc._decorator.property(cc.Node)(CakeScene.prototype, "maskHeiDi");
    cc._decorator.property(cc.Node)(CakeScene.prototype, "coinUI");
    cc._decorator.property(cc.Node)(CakeScene.prototype, "coinUI2");
    cc._decorator.property(cc.Node)(CakeScene.prototype, "bronPoint");
    cc._decorator.property(cc.Node)(CakeScene.prototype, "toolNode");
    cc._decorator.property(cc.Node)(CakeScene.prototype, "toolNode2");
    cc._decorator.property(cc.Node)(CakeScene.prototype, "nextToolSp");
    cc._decorator.property(cc.Node)(CakeScene.prototype, "nextToolSp2");
    cc._decorator.property(cc.Node)(CakeScene.prototype, "downLoadBtn");
    cc._decorator.property(cc.Node)(CakeScene.prototype, "downLoadBtnH");
    cc._decorator.property(cc.Node)(CakeScene.prototype, "logo");
    cc._decorator.property(cc.Node)(CakeScene.prototype, "hand");
    cc._decorator.property(cc.Node)(CakeScene.prototype, "beikeTeach");
    cc._decorator.property(cc.Node)(CakeScene.prototype, "dikuang");
    cc._decorator.property(cc.Node)(CakeScene.prototype, "camera");
    cc._decorator.property(cc.Label)(CakeScene.prototype, "tipLab1_1");
    cc._decorator.property(cc.Label)(CakeScene.prototype, "tipLab1_2");
    cc._decorator.property(cc.Label)(CakeScene.prototype, "tipLab2_1");
    cc._decorator.property(cc.Label)(CakeScene.prototype, "tipLab2_2");
    cc._decorator.property(cc.Label)(CakeScene.prototype, "tipLab3_1");
    cc._decorator.property(cc.Label)(CakeScene.prototype, "tipLab3_2");
    cc._decorator.property(cc.Label)(CakeScene.prototype, "tipLab4_1");
    cc._decorator.property(cc.Label)(CakeScene.prototype, "tipLab4_2");
    cc._decorator.property(cc.Label)(CakeScene.prototype, "NextLab");
    cc._decorator.property(cc.Label)(CakeScene.prototype, "NextLab2");
    cc._decorator.property(cc.Node)(CakeScene.prototype, "spTool");
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.default = cc._decorator.ccclass(CakeScene);
    cc._RF.pop();
  }

  // projects/tasty-travels/src/components/SetLabel.ts
  function registerLocalizedLabel(require2, module, exports) {
    const cc = globalThis.cc, flags = require2("./Manager/GameManager").GameManager;
    const helpers = require2("./Tool/Utils").default;
    cc._RF.push(module, "96d26gt5H9LzZoDjGVJviix", "SetLabel");
    class LocalizedLabel extends cc.Component {
      onLoad() {
        if (flags.isMultilingual) flags.curLanguage = cc.sys.languageCode.slice(0, 2);
        if (this.node.getComponent(cc.Label)) helpers.setLabelString(this.node, this.node.name);
        else if (this.node.getComponent(cc.Sprite)) helpers.setSpriteFrame(this.node, this.node.name + "-" + flags.curLanguage);
      }
    }
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.default = cc._decorator.ccclass(LocalizedLabel);
    cc._RF.pop();
  }

  // projects/tasty-travels/src/platform/CakeAudio.ts
  var CakeAudioManager = class {
    audioClipMap = /* @__PURE__ */ new Map();
    audioList = /* @__PURE__ */ new Map();
    effectList = /* @__PURE__ */ new Map();
    referenceList = /* @__PURE__ */ new Map();
    loads = /* @__PURE__ */ new Map();
    handles = /* @__PURE__ */ new Map();
    generation = { audio: 0, effect: 0 };
    namedGeneration = /* @__PURE__ */ new Map();
    ports;
    constructor(ports) {
      this.ports = ports;
    }
    async preLoadResAudioClip(done) {
      try {
        for (const clip of await this.ports.loadAll()) {
          this.audioClipMap.set(clip.name, clip);
          this.referenceList.set(clip.name, 0);
        }
        done(true);
      } catch {
        done(false);
      }
    }
    preLoadAllAudioClips(done) {
      void this.preLoadResAudioClip(done);
    }
    preLoadAudioClip(name, done) {
      void this.load(name).then((clip) => {
        if (clip) done();
      });
    }
    getAudioClip(name) {
      return this.audioClipMap.get(name) ?? null;
    }
    load(name) {
      const found = this.getAudioClip(name);
      if (found) return Promise.resolve(found);
      let pending = this.loads.get(name);
      if (!pending) {
        pending = this.ports.load(name).then((clip) => {
          if (clip) this.audioClipMap.set(name, clip);
          return clip;
        }).catch(() => null).finally(() => this.loads.delete(name));
        this.loads.set(name, pending);
      }
      return pending;
    }
    playAudio(clip, loop = false, stopAudio = false, stopEffects = false, volume = 1, done = null) {
      if (stopAudio) this.stopAllAudio();
      if (stopEffects) this.stopAllEffect();
      this.play(clip, "audio", loop, volume, done);
    }
    playEffect(clip, loop = false, stopEffects = false, stopAudio = false, volume = 1, done = null) {
      if (stopEffects) this.stopAllEffect();
      if (stopAudio) this.stopAllAudio();
      this.play(clip, "effect", loop, volume, done);
    }
    play(source, channel, loop, volume, done) {
      if (!source || this.ports.muted() || !this.ports.allowed(source)) return;
      const name = typeof source === "string" ? source : source.name, token = this.generation[channel], named = this.namedGeneration.get(name) ?? 0;
      const start = (clip) => {
        if (!clip || token !== this.generation[channel] || named !== (this.namedGeneration.get(name) ?? 0) || this.ports.muted() || !this.ports.allowed(clip)) return;
        const bank = channel === "audio" ? this.audioList : this.effectList;
        if (loop && bank.has(name)) return;
        if (!loop && [...this.handles.values()].filter((h) => h.name === name).length >= 4) return;
        const level = Math.max(0, Math.min(1.5, volume));
        const id = channel === "audio" ? this.ports.engine.play(clip, loop, level) : this.ports.engine.playEffect(clip, loop);
        if (id < 0) return;
        if (channel === "effect") this.ports.engine.setVolume(id, level);
        bank.set(name, id);
        this.handles.set(id, { name, channel });
        this.referenceList.set(name, (this.referenceList.get(name) ?? 0) + 1);
        this.ports.engine.setFinishCallback(id, () => {
          if (!this.handles.has(id)) return;
          this.forget(id);
          if (token === this.generation[channel] && named === (this.namedGeneration.get(name) ?? 0)) done?.();
        });
      };
      const cached = typeof source === "string" ? this.getAudioClip(source) : source;
      if (cached) start(cached);
      else void this.load(name).then(start);
    }
    forget(id) {
      const handle = this.handles.get(id);
      if (!handle) return;
      this.handles.delete(id);
      const bank = handle.channel === "audio" ? this.audioList : this.effectList;
      if (bank.get(handle.name) === id) bank.delete(handle.name);
      this.referenceList.set(handle.name, Math.max(0, (this.referenceList.get(handle.name) ?? 1) - 1));
    }
    stopChannel(channel) {
      this.generation[channel]++;
      for (const [id, h] of this.handles) if (h.channel === channel) {
        this.ports.engine.stop(id);
        this.forget(id);
      }
    }
    stopAllAudio() {
      this.stopChannel("audio");
    }
    stopAllEffect() {
      this.stopChannel("effect");
    }
    stopAll() {
      this.stopAllAudio();
      this.stopAllEffect();
    }
    stopSoundByName(name) {
      this.namedGeneration.set(name, (this.namedGeneration.get(name) ?? 0) + 1);
      for (const [id, h] of this.handles) if (h.name === name) {
        this.ports.engine.stop(id);
        this.forget(id);
      }
    }
    isPlaying(name) {
      return [...this.handles.values()].some((h) => h.name === name);
    }
    activeHandles() {
      return [...this.handles].map(([id, h]) => ({ id, name: h.name }));
    }
  };

  // projects/tasty-travels/src/components/SoundManager.ts
  function registerAudio(require2, module, exports) {
    const cc = globalThis.cc, flags = require2("./GameManager").GameManager;
    const directory = require2("../Data/ConstValue").ConstValue.AUDIO_DIR;
    cc._RF.push(module, "a4e8die0IRN1qx2GFIiTCWx", "SoundManager");
    const manager = new CakeAudioManager({
      engine: cc.audioEngine,
      allowed: cakeAudioAllowed,
      muted: () => flags.isMute,
      load: (name) => new Promise((resolve) => cc.loader.loadRes(directory + name, cc.AudioClip, (error, clip) => resolve(error ? null : clip))),
      loadAll: () => new Promise((resolve, reject) => cc.loader.loadResDir(directory, cc.AudioClip, (error, clips) => error ? reject(error) : resolve(clips)))
    });
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.SoundManager = manager;
    cc._RF.pop();
  }

  // projects/tasty-travels/src/components/SyncPostion.ts
  function registerTransformSync(_require, module, exports) {
    const cc = globalThis.cc;
    cc._RF.push(module, "f0b6ad4qMJNGYSJSHk0imbD", "SyncPostion");
    class TransformSync extends cc.Component {
      isPos = false;
      isAngle = false;
      initNodeScale = 1;
      customPos = null;
      customAngle = 0;
      start() {
        if (this.isPos) this.customPos = { ...this.node.position };
        if (this.isAngle) this.customAngle = this.node.angle;
      }
      update() {
        this.node.getComponent(cc.RigidBody)?.syncPosition(true);
        if (this.isPos && this.customPos) this.node.position = this.customPos;
        if (this.isAngle) this.node.angle = this.customAngle;
      }
    }
    cc._decorator.property(cc.Boolean)(TransformSync.prototype, "isPos");
    cc._decorator.property(cc.Boolean)(TransformSync.prototype, "isAngle");
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.default = cc._decorator.ccclass(TransformSync);
    cc._RF.pop();
  }

  // projects/tasty-travels/src/gameplay/DrinkToolComponent.ts
  var requireNode = (node, name) => {
    if (!node) throw Error("Missing drink scene node: " + name);
    return node;
  };
  var child3 = (node, name) => requireNode(node.getChildByName(name), name);
  var component2 = (node, kind) => node.getComponent(kind);
  function createDrinkToolComponent(engine2, ports) {
    const reserved = /* @__PURE__ */ new WeakSet();
    class DrinkTool extends engine2.Component {
      canvas = null;
      coin = null;
      coinUI = null;
      coinUI2 = null;
      hongxian = null;
      fruitNumber = 0;
      returnNumber = false;
      getNumberTime = 0;
      isFly = false;
      isTool = false;
      isEnd = false;
      down = false;
      isOnce = false;
      soundPlaying = false;
      game() {
        return component2(requireNode(this.canvas, "canvas"), ports.gameKind());
      }
      removeTracked(node) {
        const index = ports.data.ToolArray.indexOf(node);
        if (index >= 0) ports.data.ToolArray.splice(index, 1);
      }
      start() {
      }
      getNumber() {
        this.returnNumber = true;
        return this.getNumberTime++;
      }
      updateZindex() {
        const children = this.game().itemParent.children;
        if (cakeRuntime()) {
          const game = this.game();
          ports.data.ToolArray = children.filter((node) => node.active && !node.cakeBusy && node !== game.tool && node.name.startsWith("beike"));
          ports.data.ToolArray.sort((a, b) => a.y - b.y);
          ports.data.ToolArray.forEach((node, index) => node.zIndex = ports.data.ToolArray.length - index);
          return;
        }
        if (ports.data.ToolArray.length < children.length) ports.data.ToolArray = children.slice(0, -1);
        const nodes = ports.data.ToolArray;
        nodes.sort((a, b) => a.y - b.y);
        nodes.forEach((node, index) => {
          node.zIndex = nodes.length - index;
        });
      }
      update() {
        if (cakeRuntime() && this.node.cakeBusy) return;
        const collider = component2(this.node, engine2.PhysicsPolygonCollider);
        if (this.down) {
          this.updateZindex();
          if (this.node.active && !collider.enabled) collider.enabled = true;
        }
        const line = ports.position(requireNode(this.hongxian, "failure line"), this.node.parent);
        const bottom = cakeRuntime() ? cakePhysicalBottom(this.node, engine2.PhysicsPolygonCollider, engine2.v2) : this.node.y;
        if (this.down && bottom <= line.y && this.game().isEnd) return;
        if (crossesFailureLine(bottom, line.y, this.down, this.game().isEnd)) {
          this.isEnd = true;
          ports.completed();
          this.game().EndStep();
          const light = child3(this.node, "light");
          light.color = engine2.Color.RED;
          engine2.tween(light).to(0.5, { opacity: 255 }).start();
        }
        const velocity = component2(this.node, engine2.RigidBody).linearVelocity;
        if (velocity.x === 0 && velocity.y === 0 && this.isTool) this.isFly = true;
      }
      settleObstacleContact(contact, other) {
        if (other.node.name.startsWith("cake-obstacle-")) {
          const native2 = contact;
          native2.setRestitution(0);
          native2.setFriction(0.35);
        }
      }
      onBeginContact(_contact, self, other) {
        if (this.game().isEnd) return;
        this.settleObstacleContact(_contact, other);
        const sound = contactSound(self.node.name, other.node.name);
        if (!sound) return;
        this.down = true;
        if (!this.isOnce) {
          this.isOnce = true;
          ports.sound(sound, 1);
        }
        const merge = drinkMerge({ name: self.node.name, tier: this.fruitNumber, y: self.node.y }, other.node);
        if (!merge || this.isEnd || reserved.has(self.node) || reserved.has(other.node) || !puzzleCanMerge(self.node) || !puzzleCanMerge(other.node) || this.getNumber() !== 0) return;
        reserved.add(self.node);
        reserved.add(other.node);
        self.node.cakeBusy = true;
        other.node.cakeBusy = true;
        self.enabled = false;
        other.enabled = false;
        ports.sound(merge.sound, 1);
        if (merge.coins && !cakeRuntime()) this.createCoin(merge.coins);
        const first = self.node.name, second = other.node.name, cakes = !!cakeRuntime();
        let x = other.node.x, y = other.node.y;
        if (cakes) {
          const a = ports.position(child3(self.node, "sp"), self.node.parent), b = ports.position(child3(other.node, "sp"), self.node.parent);
          x = (a.x + b.x) / 2;
          y = (a.y + b.y) / 2;
          puzzleConsume(self.node, other.node, { x, y }, merge.tier);
          engine2.tween(other.node).to(0.1, { x, y, scale: 0 }).start();
        }
        engine2.tween(self.node).to(0.1, { x, y, scale: 0 }).call(() => {
          self.node.active = false;
          other.node.active = false;
          other.node.removeFromParent();
          self.node.removeFromParent();
          this.removeTracked(self.node);
          this.removeTracked(other.node);
          const ids = [self.node.cakeId, other.node.cakeId].filter((id) => id !== void 0);
          this.game().createTool2(merge.tier, engine2.v2(x, y), first, second, ids);
        }).start();
      }
      onEndContact() {
      }
      onPreSolve(contact, _self, other) {
        this.settleObstacleContact(contact, other);
      }
      onPostSolve() {
      }
      createCoin(amount) {
        ports.sound("coinPop", 1);
        const parent = requireNode(ports.data.setLV === 0 ? this.coinUI2 : this.coinUI, "coin UI");
        for (let count = 0; count < amount / 100; count++) {
          const coin = engine2.instantiate(requireNode(this.coin, "coin template")), point = ports.position(this.node, parent);
          coin.setParent(parent);
          coin.x = point.x;
          coin.y = point.y;
          coin.active = true;
          engine2.tween(coin).to(0.1, { scale: 0.8, x: point.x - 100 + 200 * Math.random(), y: point.y - 100 + 200 * Math.random() }).delay(0.2).to(0.8, { x: 0, y: 0 }).to(0.1, { opacity: 0 }).start();
        }
        ports.data.last_Coin_Num = ports.data.all_Coin_Num;
        ports.data.all_Coin_Num += amount;
        this.createlabel();
      }
      createlabel() {
        const value = { a: ports.data.last_Coin_Num }, parent = requireNode(ports.data.setLV === 0 ? this.coinUI2 : this.coinUI, "coin UI"), label = component2(child3(parent, "New Label"), engine2.Label);
        engine2.tween(value).delay(1.1).call(() => ports.sound("coinNum", 1)).to(1, { a: ports.data.all_Coin_Num }, { progress: (start, end, _current, fraction) => {
          const next = start + (end - start) * fraction;
          label.string = String(Math.round(next));
          return next;
        } }).start();
      }
    }
    for (const name of ["canvas", "coin", "coinUI", "coinUI2", "hongxian"]) engine2._decorator.property(engine2.Node)(DrinkTool.prototype, name);
    engine2._decorator.property()(DrinkTool.prototype, "fruitNumber");
    return engine2._decorator.ccclass(DrinkTool);
  }
  function registerDrinkTool(require2, module, exports) {
    const engine2 = globalThis.cc;
    const data = require2("./DataScript").default, game = require2("./GameScript");
    const sound = require2("./Manager/SoundManager").SoundManager;
    const utils = require2("./Tool/Utils").default;
    engine2._RF.push(module, "0d40enhE7FJ5aAi6Z42k/YK", "ToolScript");
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.default = createDrinkToolComponent(engine2, { data, gameKind: () => game.default, position: (node, parent) => utils.getNodePos(node, parent), sound: (name, volume) => sound.playEffect(name, false, false, false, volume), completed: () => {
    } });
    engine2._RF.pop();
  }

  // projects/tasty-travels/src/platform/CakeSceneHelpers.ts
  function registerSceneHelpers(require2, module, exports) {
    const cc = globalThis.cc, flags = require2("../Manager/GameManager").GameManager;
    const spriteFrameCache = /* @__PURE__ */ new Map(), languageCache = /* @__PURE__ */ new Map();
    const spriteRequests = /* @__PURE__ */ new WeakMap(), labelRequests = /* @__PURE__ */ new WeakMap();
    const helpers = {
      spriteFrameCache,
      languageCache,
      getNodePos(node, parent) {
        return parent.convertToNodeSpaceAR(node.parent.convertToWorldSpaceAR(node.position));
      },
      setSpriteFrame(node, name) {
        if (!node || !name || isDrinkSkinOwned(node)) return;
        spriteRequests.set(node, name);
        const apply = (frame) => {
          if (node.isValid && !isDrinkSkinOwned(node) && spriteRequests.get(node) === name) {
            const sprite2 = node.getComponent(cc.Sprite);
            if (sprite2) sprite2.spriteFrame = frame;
          }
        };
        const cached = spriteFrameCache.get(name);
        if (cached) {
          apply(cached);
          return;
        }
        cc.loader.loadRes("images/" + name, cc.SpriteFrame, (error, frame) => {
          if (error) return;
          spriteFrameCache.set(name, frame);
          apply(frame);
        });
      },
      setLabelString(node, key) {
        if (!node || !key) return;
        labelRequests.set(node, key);
        const language = flags.isMultilingual ? cc.sys.languageCode.slice(0, 2) : "en";
        const apply = (asset) => {
          if (node.isValid && labelRequests.get(node) === key) {
            const label = node.getComponent(cc.Label);
            if (label) helpers.applyLanguageText(label, asset, language, key);
          }
        };
        const cached = languageCache.get("LanguageData");
        if (cached) {
          apply(cached);
          return;
        }
        cc.loader.loadRes("json/LanguageData", cc.JsonAsset, (error, value) => {
          if (error) return;
          const asset = value;
          languageCache.set("LanguageData", asset);
          apply(asset);
        });
      },
      applyLanguageText(label, asset, language, key) {
        const text = asset.json[language]?.[key] ?? asset.json.en?.[key];
        if (typeof text === "string") label.string = text;
      }
    };
    cc._RF.push(module, "8b471/TLxJLB5TC1pD6Jbwj", "Utils");
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.default = helpers;
    cc._RF.pop();
  }

  // projects/tasty-travels/src/components.ts
  var components = { ConstValue: [registerResourcePaths, {}], DataScript: [registerSceneData, {}], GameManager: [registerGameFlags, {}], GameScript: [registerCakeScene, {}], SetLabel: [registerLocalizedLabel, {}], SoundManager: [registerAudio, {}], SyncPostion: [registerTransformSync, {}], ToolScript: [registerDrinkTool, {}], Utils: [registerSceneHelpers, {}] };

  // projects/tasty-travels/src/module-loader.ts
  function registerComponents(factories, entries) {
    const cache = /* @__PURE__ */ new Map();
    const host5 = window;
    const previous = host5.__require;
    function require2(name) {
      const short = name.split("/").pop(), resolved = factories[name] ? name : short;
      if (!factories[resolved]) {
        if (previous) return previous(name);
        throw Error(`Missing source component: ${name}`);
      }
      const found = cache.get(resolved);
      if (found) return found.exports;
      const module = { exports: {} };
      cache.set(resolved, module);
      const [factory, aliases] = factories[resolved];
      factory.call(module.exports, (dependency) => require2(aliases[dependency] ?? dependency), module, module.exports);
      return module.exports;
    }
    host5.__require = require2;
    for (const name of entries) require2(name);
    return require2;
  }

  // projects/tasty-travels/src/main.ts
  registerComponents(components, Object.keys(components));
})();
