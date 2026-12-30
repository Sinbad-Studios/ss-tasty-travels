"use strict";
(() => {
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
    const engine3 = host.cc, view = engine3?.view;
    if (!view || !engine3?.game?.frame) return;
    const strategy = view._resolutionPolicy?._containerStrategy;
    if (strategy && state.densityContainer !== strategy) {
      const setup = strategy._setupContainer;
      strategy._setupContainer = function(native2, width, height) {
        setup.call(this, native2, width, height);
        const canvas = engine3.game?.canvas;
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
    const scene = engine3.director?.getScene();
    if (scene && engine3.Widget) {
      const align = (node) => {
        node.getComponent(engine3.Widget)?.updateAlignment();
        for (const child of node.children) align(child);
      };
      align(scene);
    }
    document.body.style.width = "100%";
    document.body.style.height = "100%";
    const container = engine3?.game?.container;
    if (container && !state.root.contains(container)) {
      const frame = engine3.game?.frame;
      if (frame && state.root.contains(frame)) frame.append(container);
      else state.root.prepend(container);
    }
    engine3?.internal?.inputManager?._updateCanvasBoundingRect();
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
  function matchingHelpActive(p) {
    return p.definition.level <= 4 || p.definition.withinStage === 1 || !!document.getElementById("cake-teaching");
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
  function playInstruction(p, orderTier) {
    if (!p) return "Drag from cake to aim. Release.";
    if (p.state.reason) return p.state.reason;
    if (p.definition.cookie) return "Choose a cookie, rotate, preview, then Place.";
    const lesson = holdIntroductionInstruction(p, orderTier);
    if (lesson) return lesson;
    const board = cakeBoardView();
    if (!board?.tool) return "Watch the cakes settle...";
    if (p.definition.mechanic !== "batch") return p.definition.hint;
    if ((p.definition.level === 9 || matchingHelpActive(p)) && p.definition.goals.clear !== void 0 && puzzleHoldVisible(p) && !p.state.swapped && matchingPlayCakes(p, orderTier).length === 0) return p.state.reserve === null ? "This cake is for later. Tap HOLD." : "Use your held cake. Tap SWAP.";
    if (p.held !== null && orderTier !== void 0 && p.held + 1 < orderTier) return "Build the smaller pair beside the larger cake.";
    return matchingHelpActive(p) && matchingPlayCakes(p, orderTier).length ? "Aim at a glowing match. Release to shoot." : "Plan the pairs. Match, then release to shoot.";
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
  function playGoalText(p, orderIndex, compact = false) {
    if (compact) {
      const side2 = p.definition.zones[orderIndex];
      if (side2 && side2 !== "any") return side2.toUpperCase() + (p.definition.mechanic === "plates" ? " plate" : " side");
      if (p.definition.cookie) return "Cookies " + p.state.cookieUsed.length + "/" + p.definition.cookie.shapes.length;
      const g2 = p.definition.goals, s2 = p.state, parts = [];
      for (const [name, total, done] of [["Tray", g2.clear ?? 0, s2.cleared ?? 0], ["Ice", g2.thaw, s2.thawed], ["Shell", g2.shells, s2.opened], ["Jam", g2.jam, s2.cleaned], ["Fruit", g2.fruit, s2.rescued]]) if (total) parts.push(name + " " + Math.max(0, total - done));
      return parts.join("/") || (p.definition.mechanic === "conveyor" ? "Belt right" : "");
    }
    const g = p.definition.goals, s = p.state, out = [], left = (name, total, done) => {
      if (total) out.push(name + ": " + Math.max(0, total - done) + " left");
    };
    left("Tray cakes", g.clear ?? 0, s.cleared ?? 0);
    left("Ice", g.thaw, s.thawed);
    left("Shells", g.shells, s.opened);
    left("Jam spots", g.jam, s.cleaned);
    left("Strawberries", g.fruit, s.rescued);
    const side = p.definition.zones[orderIndex];
    if (side && side !== "any") out.unshift("Make on " + side.toUpperCase() + (p.definition.mechanic === "plates" ? " plate" : " side"));
    if (p.definition.cookie) return s.cookieUsed.length + " of " + p.definition.cookie.shapes.length + " cookies placed";
    if (p.definition.mechanic === "gates") out.push("Open gate: " + s.gate.toUpperCase());
    if (p.definition.mechanic === "conveyor") out.push("Belt moves when clear");
    return out.join(" / ");
  }

  // projects/tasty-travels/src/editor/CakeGraphicId.ts
  function cakeGraphicId(prefix) {
    const host6 = globalThis;
    host6.cakeGraphicSerial = (host6.cakeGraphicSerial ?? 0) + 1;
    return prefix + "-" + host6.cakeGraphicSerial;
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
  var cross = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
  function cakeAlphaHull(alpha, width, height) {
    const points = [];
    for (let y = 0; y < height; y += 2) {
      let left = -1, right = -1;
      for (let x = 0; x < width; x++) if (alpha[(y * width + x) * 4 + 3] >= 200) {
        if (left < 0) left = x;
        right = x;
      }
      if (right - left >= 4) {
        points.push({ x: (left + 1) / width, y: 1 - y / height }, { x: (right - 1) / width, y: 1 - y / height });
      }
    }
    points.sort((a, b) => a.x - b.x || a.y - b.y);
    const lower = [], upper = [];
    for (const p of points) {
      while (lower.length >= 2 && cross(lower.at(-2), lower.at(-1), p) <= 0) lower.pop();
      lower.push(p);
    }
    for (const p of [...points].reverse()) {
      while (upper.length >= 2 && cross(upper.at(-2), upper.at(-1), p) <= 0) upper.pop();
      upper.push(p);
    }
    lower.pop();
    upper.pop();
    const hull = lower.concat(upper);
    while (hull.length > 16) {
      let index = 0, area = Infinity;
      for (let i = 0; i < hull.length; i++) {
        const value = Math.abs(cross(hull[(i + hull.length - 1) % hull.length], hull[i], hull[(i + 1) % hull.length]));
        if (value < area) {
          area = value;
          index = i;
        }
      }
      hull.splice(index, 1);
    }
    if (hull.length < 3) throw Error("Cake artwork has no usable opaque silhouette.");
    return hull;
  }
  function cakeRoundedContactHull(silhouette) {
    const left = Math.min(...silhouette.map((p) => p.x)), right = Math.max(...silhouette.map((p) => p.x)), bottom = Math.min(...silhouette.map((p) => p.y)), top = Math.max(...silhouette.map((p) => p.y)), cx = (left + right) / 2, cy = (bottom + top) / 2;
    if (!(right > left && top > bottom)) throw Error("Cake contact bounds have no area.");
    return Array.from({ length: 16 }, (_, index) => {
      const angle = index * Math.PI / 8, c = Math.cos(angle), s = Math.sin(angle);
      return { x: cx + (right - left) / 2 * Math.sign(c) * Math.abs(c) ** (2 / 2.35), y: cy + (top - bottom) / 2 * Math.sign(s) * Math.abs(s) ** (2 / 2.35) };
    });
  }

  // projects/tasty-travels/src/editor/CakeUIArtwork.ts
  function installCakeControlStyles() {
    if (document.getElementById("cake-control-states")) return;
    const style = document.createElement("style");
    style.id = "cake-control-states";
    style.textContent = "[data-drink-ui] button:active:not(:disabled)>svg,button[data-drink-ui]:active:not(:disabled)>svg{transform:scale(.9);opacity:.8}[data-drink-ui] button:disabled>svg,button[data-drink-ui]:disabled>svg{opacity:.35}";
    document.head.append(style);
  }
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
    const rect = sheet.windows[index], ns3 = "http://www.w3.org/2000/svg", svg = document.createElementNS(ns3, "svg"), defs = document.createElementNS(ns3, "defs"), clip = document.createElementNS(ns3, "clipPath"), box = document.createElementNS(ns3, "rect"), image = document.createElementNS(ns3, "image"), id = cakeGraphicId("complete-art");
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
  function generatedCoinPlaque() {
    return graphic(utility, 0).image;
  }

  // projects/tasty-travels/src/rendering/CakeClarityArt.ts
  var clarityArtFile = "./assets/images/bakery/play-clarity-v1.png";
  var bounds = [[40, 115, 435, 289], [529, 118, 472, 297], [1086, 78, 380, 368], [177, 548, 160, 434], [598, 597, 329, 327], [1055, 622, 439, 277]];
  function clarityPicture(index) {
    const b = bounds[index];
    if (!b) throw Error("Unknown clarity sprite.");
    const ns3 = "http://www.w3.org/2000/svg", svg = document.createElementNS(ns3, "svg"), defs = document.createElementNS(ns3, "defs"), clip = document.createElementNS(ns3, "clipPath"), rect = document.createElementNS(ns3, "rect"), image = document.createElementNS(ns3, "image"), id = cakeGraphicId("clarity");
    svg.setAttribute("viewBox", b.join(" "));
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    svg.setAttribute("aria-hidden", "true");
    clip.id = id;
    for (const [key, value] of Object.entries({ x: b[0], y: b[1], width: b[2], height: b[3] })) rect.setAttribute(key, String(value));
    clip.append(rect);
    defs.append(clip);
    image.setAttribute("href", clarityArtFile);
    image.setAttribute("width", "1536");
    image.setAttribute("height", "1024");
    image.setAttribute("clip-path", "url(#" + id + ")");
    svg.append(defs, image);
    return svg;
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
  async function loadBakeryArtwork() {
    await Promise.all([.../* @__PURE__ */ new Set([cakeControlAtlas, clarityArtFile, ...qualityControlFiles, ...Object.values(surfaces).map((source) => source.file)])].map(async (file) => {
      const image = new Image();
      image.src = file;
      await image.decode();
    }));
  }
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
      const text2 = document.createElement("span");
      text2.textContent = options.caption ?? label;
      button.append(text2);
    }
    button.onclick = action;
    return button;
  }
  function bakeryText(parent, text2) {
    const p = document.createElement("p");
    p.textContent = text2;
    parent.append(p);
    return p;
  }
  function bakeryGrid(parent) {
    const grid = document.createElement("div");
    grid.className = "bakery-grid";
    parent.append(grid);
    return grid;
  }
  function bakeryPages(parent, page, count, change) {
    if (count <= 1) return;
    const nav = document.createElement("div");
    nav.className = "bakery-pagination";
    nav.append(bakeryButton("Previous page", 1, () => change(page - 1), { iconOnly: true, disabled: page === 0 }));
    const counter = document.createElement("span");
    counter.textContent = page + 1 + " / " + count;
    counter.setAttribute("aria-label", "Page " + (page + 1) + " of " + count);
    nav.append(counter, bakeryButton("Next page", 1, () => change(page + 1), { iconOnly: true, disabled: page === count - 1 }));
    parent.append(nav);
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
    const frame = bakeryFrame(root, "Are you sure?"), text2 = bakeryText(frame.body, message);
    text2.style.margin = "auto 0";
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
        text2.textContent = error instanceof Error ? error.message : String(error);
      }
    }), bakeryButton("Cancel", 11, close));
    cakeViewportRoot().append(root);
    unregister = registerCakeDialog(root, close);
    frame.footer.querySelector("button:last-child")?.focus({ preventScroll: true });
  }

  // projects/tasty-travels/src/content/CakePuzzles.ts
  var puzzleMechanics = ["batch", "ice", "shell", "jam", "split", "plates", "gates", "conveyor", "cookies", "rescue"];
  var puzzleStageNames = ["Clear the Tray", "Frozen Cakes", "Chocolate Shells", "Sticky Jam", "Split Tray", "Target Plates", "Oven Gates", "Conveyor Counter", "Cookie Shapes", "Strawberry Rescue"];
  function parsePuzzleLevel(value) {
    const p = record(value), stage = integer(p.stage, 1, 10), level = integer(p.level, 1, 100), withinStage = integer(p.withinStage, 1, 10);
    if (stage !== Math.ceil(level / 10) || withinStage !== (level - 1) % 10 + 1 || p.mechanic !== puzzleMechanics[stage - 1]) throw Error("Puzzle stage/level hierarchy is inconsistent.");
    if (typeof p.name !== "string" || typeof p.hint !== "string" || !Array.isArray(p.initial) || !Array.isArray(p.zones) || typeof p.reserve !== "boolean") throw Error("Invalid puzzle content.");
    const finite2 = (v) => {
      if (typeof v !== "number" || !Number.isFinite(v) || Math.abs(v) > 500) throw Error("Invalid puzzle coordinate.");
      return v;
    };
    const initial = p.initial.map((value2) => {
      const v = record(value2);
      if (v.status !== void 0 && !["ice", "shell", "jam"].includes(String(v.status))) throw Error("Invalid food status.");
      return { tier: integer(v.tier, 0, 8), x: finite2(v.x), y: finite2(v.y), status: v.status, layers: v.layers === void 0 ? void 0 : integer(v.layers, 1, 3), fruit: !!v.fruit, belt: !!v.belt };
    });
    const g = record(p.goals), goals = { thaw: integer(g.thaw, 0, 20), shells: integer(g.shells, 0, 20), jam: integer(g.jam, 0, 20), fruit: integer(g.fruit, 0, 20), ...g.clear === void 0 ? {} : { clear: integer(g.clear, 0, 20) } };
    const zones = p.zones.map((v) => {
      if (!["any", "left", "right"].includes(String(v))) throw Error("Invalid serving zone.");
      return v;
    });
    let cookie;
    if (p.cookie) {
      const c = record(p.cookie);
      if (!Array.isArray(c.filled) || !Array.isArray(c.shapes)) throw Error("Invalid cookie tray.");
      const width = integer(c.width, 3, 6), height = integer(c.height, 3, 6), point = (p2) => {
        if (!Array.isArray(p2) || p2.length !== 2) throw Error("Invalid cookie cell.");
        return [integer(p2[0], 0, 5), integer(p2[1], 0, 5)];
      };
      const shapes = c.shapes.map((value2) => {
        const s = record(value2);
        if (typeof s.id !== "string" || !Array.isArray(s.cells) || !s.cells.length) throw Error("Invalid cookie shape.");
        return { id: s.id, cells: s.cells.map(point), tone: integer(s.tone, 0, 1) };
      });
      cookie = { width, height, filled: c.filled.map(point), shapes };
      if (cookie.filled.some(([x, y]) => x >= width || y >= height) || new Set(cookie.filled.map(String)).size !== cookie.filled.length) throw Error("Cookie cell outside tray.");
    }
    if (p.mechanic === "cookies" !== !!cookie) throw Error("Cookie mode needs a cookie tray.");
    if (p.jamPockets !== void 0 && !Array.isArray(p.jamPockets)) throw Error("Invalid jam pocket list.");
    const jamPockets = p.jamPockets === void 0 ? void 0 : p.jamPockets.map((value2) => {
      const j = record(value2);
      if (typeof j.id !== "string" || !j.id) throw Error("Invalid jam pocket.");
      return { id: j.id, x: finite2(j.x), y: finite2(j.y), radius: integer(j.radius, 30, 90) };
    });
    if (jamPockets && new Set(jamPockets.map((j) => j.id)).size !== jamPockets.length) throw Error("Duplicate jam pocket.");
    if (cookie) {
      if (!cookie.shapes.length || new Set(cookie.shapes.map((s) => s.id)).size !== cookie.shapes.length) throw Error("Cookie shapes need unique IDs.");
      for (const shape of cookie.shapes) {
        if (new Set(shape.cells.map(String)).size !== shape.cells.length) throw Error("Duplicate cookie shape cell.");
        const reached = /* @__PURE__ */ new Set([String(shape.cells[0])]);
        let grew = true;
        while (grew) {
          grew = false;
          for (const [x, y] of shape.cells) if (!reached.has(String([x, y])) && [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].some((p2) => reached.has(String(p2)))) {
            reached.add(String([x, y]));
            grew = true;
          }
        }
        if (reached.size !== shape.cells.length) throw Error("Cookie shape must be connected.");
      }
      if (cookie.filled.length + cookie.shapes.reduce((sum, s) => sum + s.cells.length, 0) !== cookie.width * cookie.height) throw Error("Cookie ingredients must exactly fill the tray.");
    }
    return { stage, level, withinStage, mechanic: p.mechanic, name: p.name, hint: p.hint, initial, goals, shots: integer(p.shots, 1, 100), reserve: p.reserve, zones, cookie, jamPockets, rewardCoins: integer(p.rewardCoins ?? 0, 0, 2e4) };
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

  // projects/tasty-travels/src/content/CakeCampaign.ts
  function record(value) {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw Error("Expected an object.");
    return value;
  }
  function integer(value, min, max = Number.MAX_SAFE_INTEGER) {
    if (typeof value !== "number" || !Number.isSafeInteger(value) || value < min || value > max) throw Error("Invalid integer.");
    return value;
  }
  function text(value) {
    if (typeof value !== "string" || !value.trim()) throw Error("Missing text.");
    return value;
  }
  function list(value) {
    if (!Array.isArray(value) || !value.length) throw Error("Missing list.");
    return value;
  }
  function parseCakeCampaign(value) {
    const root = record(value);
    if (root.version !== 1) throw Error("Unsupported campaign.");
    const tiers = list(root.tiers).map((v) => {
      const x = record(v);
      return { tier: integer(x.tier, 0, 9), name: text(x.name), tip: integer(x.tip, 0), mergeBonus: integer(x.mergeBonus, 0) };
    });
    if (tiers.length !== 10 || tiers.some((t, i) => t.tier !== i)) throw Error("Expected ten ordered cake tiers.");
    const destinations = list(root.destinations).map((v) => {
      const x = record(v);
      return { id: integer(x.id, 1), name: text(x.name), host: text(x.host), story: text(x.story), decoration: text(x.decoration), hint: text(x.hint) };
    });
    if (destinations.some((d, i) => d.id !== i + 1)) throw Error("Invalid destination order.");
    const ids = /* @__PURE__ */ new Set();
    const stages = list(root.stages).map((v) => {
      const x = record(v), id = text(x.id);
      if (!/^[a-z0-9-]+$/.test(id) || ids.has(id)) throw Error("Invalid stage identity.");
      ids.add(id);
      const spawnSequence = list(x.spawnSequence).map((t) => integer(t, 0, 8));
      if (spawnSequence.length > 2e3) throw Error("Sequence too long.");
      const orders = list(x.orders).map((v2) => {
        const o = record(v2);
        return { tier: integer(o.tier, 1, 9), tip: integer(o.tip, 0) };
      });
      const puzzle = x.puzzle === void 0 ? void 0 : parsePuzzleLevel(x.puzzle);
      if (puzzle && !puzzle.cookie) {
        const checked = checkCakeRecipeInventory([...puzzle.initial.map((piece) => piece.tier), ...spawnSequence], orders.map((order) => order.tier));
        if (!checked.possible) throw Error("Puzzle " + id + " lacks the ingredients for order " + (checked.orderIndex + 1) + ".");
      }
      return { id, destination: integer(x.destination, 1, destinations.length), spawnSequence, orders, goldDrops: integer(x.goldDrops, 1), recipeCoins: integer(x.recipeCoins, 0), puzzle };
    });
    let obstacleRules;
    if (root.obstacleRules !== void 0) {
      const r = record(root.obstacleRules);
      if (r.version !== 2 || typeof r.maxAreaFraction !== "number" || !Number.isFinite(r.maxAreaFraction) || r.maxAreaFraction <= 0 || r.maxAreaFraction > 0.2) throw Error("Invalid automatic obstacle rules.");
      obstacleRules = { version: 2, startService: integer(r.startService, 1), maxPieces: integer(r.maxPieces, 1, 2), clearance: integer(r.clearance, 8, 40), bottomBuffer: integer(r.bottomBuffer, 80, 200), maxAreaFraction: r.maxAreaFraction };
    }
    return { version: 1, revision: text(root.revision), tiers, destinations, stages, obstacleRules };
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

  // projects/tasty-travels/src/model/CakeRecovery.ts
  function recoverCakeCheckpoint(saved, stage) {
    if (saved.session.phase !== "lost") throw Error("This attempt is not waiting for a life.");
    if (saved.session.puzzle?.reason?.includes("strawberry missed")) throw Error("That strawberry needs a new route. Use free Retry; no life was spent.");
    const pieces = saved.session.puzzle?.pieces ?? [], protectedIds = /* @__PURE__ */ new Set([...pieces.filter((p) => p.anchored).map((p) => p.id), ...pieces.filter((p) => p.fruit && p.anchored && p.support !== void 0).map((p) => p.support)]), fallen = saved.bodies.filter((b) => b.contacted && !protectedIds.has(b.id)).sort((a, b) => a.y - b.y), removed = new Set(fallen.slice(0, stage.puzzle ? fallen.length : 3).map((b) => b.id)), line = fallen[0]?.y ?? -248;
    const recovered = structuredClone(saved);
    recovered.bodies = recovered.bodies.filter((b) => protectedIds.has(b.id) || !removed.has(b.id) && !(b.contacted && b.y <= Math.max(line, -248)));
    const returned = saved.bodies.filter((b) => !recovered.bodies.some((keep) => keep.id === b.id)).map((b) => b.tier);
    recovered.session = { ...recovered.session, phase: "playing", revives: (saved.session.revives ?? 0) + 1 };
    recovered.previewRemaining = 0;
    recovered.heldPresent = true;
    if (stage.puzzle && recovered.session.puzzle) {
      const puzzle = new CakePuzzleSession(stage.puzzle, stage.spawnSequence, recovered.session.puzzle);
      if (puzzle.definition.cookie) {
        if (!puzzle.undoCookie()) throw Error("No cookie is available to move. Use free Retry.");
      } else {
        const cap = Math.max(...stage.spawnSequence), ingredients = returned.flatMap((tier) => Array(2 ** Math.max(0, tier - cap)).fill(Math.min(tier, cap)));
        puzzle.recoverIngredients(ingredients.length ? ingredients : [stage.spawnSequence[Math.max(0, recovered.session.drops - 1) % stage.spawnSequence.length]]);
      }
      recovered.session.puzzle = puzzle.snapshot();
    }
    return recovered;
  }

  // projects/tasty-travels/src/model/DrinkRules.ts
  var defaultDropTuning = { halfWidth: 256, impulse: 320, horizontalRatio: 0.5, verticalRatio: 0.8 };

  // projects/tasty-travels/src/content/CakeShopCatalog.ts
  var cakeShopItems = [
    { id: "rose-kitchen", name: "Rose Patisserie", price: "\u20B199", coins: 0, skins: ["rose"], description: "Rose marble counter, blush cabinets and a gold baking tray.", image: "./assets/images/bakery/shop-rose-v1.png" },
    { id: "moon-kitchen", name: "Moonlight Bakery", price: "\u20B199", coins: 0, skins: ["moon"], description: "Midnight blue cabinets, silver tray and warm evening lights.", image: "./assets/images/bakery/shop-moon-v1.png" },
    { id: "baker-bundle", name: "Baker\u2019s Collection", price: "\u20B1149", coins: 1e4, skins: ["rose", "moon"], description: "Both kitchen skins and 10,000 decoration coins.", image: "./assets/images/bakery/shop-rose-v1.png" },
    { id: "coin-purse", name: "Baker\u2019s Purse", price: "\u20B149", coins: 5e3, skins: [], description: "5,000 coins for your cart decorations. One purse per collection.", image: "./assets/images/bakery/quality-utility-v1.png" }
  ];
  var cakeSkinFiles = { rose: "./assets/images/bakery/shop-rose-v1.png", moon: "./assets/images/bakery/shop-moon-v1.png" };
  var freshCakeCommerce = () => ({ purchases: [], skin: "classic", adClaims: [], adDay: "", adCount: 0 });
  var cakeSkinOwned = (commerce, skin) => skin === "classic" || cakeShopItems.some((item) => commerce.purchases.includes(item.id) && item.skins.includes(skin));

  // projects/tasty-travels/src/content/CakeStory.ts
  var cakeStoryRevision = "puzzle-story-v3";
  var freshCakeStory = () => ({ enabled: true, seen: [], skipped: [], scene: null, page: 0, revision: cakeStoryRevision, archive: [] });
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
  var cakeProfileKey = "new01.tasty.cakes.profile.v1";
  var cakeDecorations = [
    { id: "awning", destination: 1, price: 1e3, slot: "roof" },
    { id: "lanterns", destination: 2, price: 3e3, slot: "light" },
    { id: "bunting", destination: 3, price: 12e3, slot: "trim" },
    { id: "bell", destination: 4, price: 35e3, slot: "bell" },
    { id: "canopy", destination: 5, price: 6e4, slot: "roof" }
  ];
  function fresh() {
    return { version: 1, lives: 3, attemptLives: { version: 1, charged: [] }, tutorials: [], wallet: 0, progress: {}, claimed: [], earned: {}, announced: [], failures: {}, commerce: freshCakeCommerce(), story: freshCakeStory(), discovered: [], owned: [], equipped: [], postcards: [], settings: { music: true, effects: true, reducedMotion: false }, tour: null, sandbox: null };
  }
  function strings(value) {
    if (!Array.isArray(value) || value.some((x) => typeof x !== "string") || new Set(value).size !== value.length) throw Error("Invalid identities.");
    return value;
  }
  function finite(value) {
    if (typeof value !== "number" || !Number.isFinite(value)) throw Error("Invalid body coordinate.");
    return value;
  }
  function boolean(value) {
    if (typeof value !== "boolean") throw Error("Invalid flag.");
    return value;
  }
  var CakeProfileStore = class {
    profile = fresh();
    unreadable = false;
    notice = null;
    storage;
    campaign;
    constructor(storage, campaign) {
      this.storage = storage;
      this.campaign = campaign;
      try {
        const raw = storage.getItem(cakeProfileKey);
        if (raw !== null) this.profile = this.validate(JSON.parse(raw));
      } catch {
        this.unreadable = true;
        this.notice = "Saved progress could not load. It has been retained for recovery.";
      }
    }
    snapshot() {
      return structuredClone(this.profile);
    }
    get lives() {
      return this.profile.lives ?? 0;
    }
    checkpoint(value) {
      if (value === null) return null;
      const c = record(value);
      if (typeof c.revision !== "string") throw Error("Invalid revision.");
      const s = record(c.session);
      const sandbox = s.mode !== "tour" && c.stage ? record(c.stage) : null;
      const stage = sandbox ? { id: String(sandbox.id), destination: 1, spawnSequence: sandbox.spawnSequence.map((x) => integer(x, 0, 8)), orders: sandbox.orders.map((v) => {
        const o = record(v);
        return { tier: integer(o.tier, 1, 9), tip: integer(o.tip, 0) };
      }), goldDrops: integer(sandbox.goldDrops, 1), recipeCoins: 0 } : this.campaign.stages.find((x) => x.id === s.stageId);
      if (!stage) throw Error("Checkpoint stage is missing.");
      const definition = JSON.stringify({ sequence: stage.spawnSequence, orders: stage.orders, drop: { ...defaultDropTuning }, puzzle: stage.puzzle });
      if (!sandbox && typeof c.definition === "string" && c.definition !== definition) {
        this.notice = "The saved board changed. Your earned rewards are safe. Start this board fresh.";
        return null;
      }
      if (c.revision !== this.campaign.revision) {
        const compatibleFamily = c.revision === "cake-puzzle-stages-v4" && this.campaign.revision === "cake-puzzle-stages-v5";
        if (!compatibleFamily || !sandbox && c.definition !== definition) {
          this.notice = "A saved attempt uses older content. Your rewards are safe. Start this board fresh.";
          return null;
        }
      }
      const session = CakeSession.validate(s, stage);
      if (!Array.isArray(c.bodies)) throw Error("Invalid bodies.");
      const bodies = c.bodies.map((v) => {
        const b = record(v);
        return { id: integer(b.id, 1, session.nextPieceId - 1), tier: integer(b.tier, 0, 9), x: finite(b.x), y: finite(b.y), angle: finite(b.angle), vx: finite(b.vx), vy: finite(b.vy), angularVelocity: finite(b.angularVelocity), awake: boolean(b.awake), contacted: boolean(b.contacted), collider: boolean(b.collider), armRemaining: Math.max(0, finite(b.armRemaining)) };
      });
      if (new Set(bodies.map((x) => x.id)).size !== bodies.length) throw Error("Duplicate piece.");
      if (c.definition !== void 0 && typeof c.definition !== "string") throw Error("Invalid saved board definition.");
      return { definition: c.definition, stage: sandbox ? stage : void 0, banked: c.banked === void 0 ? 0 : integer(c.banked, 0), heldPresent: c.heldPresent === void 0 ? true : boolean(c.heldPresent), revision: this.campaign.revision, session, bodies, heldX: finite(c.heldX), previewRemaining: Math.max(0, finite(c.previewRemaining)) };
    }
    validate(value) {
      const p = record(value);
      if (p.version !== 1) throw Error("Unsupported profile.");
      const progress = {}, stages = new Set(this.campaign.stages.map((x) => x.id));
      for (const [id, v] of Object.entries(record(p.progress))) {
        if (!stages.has(id)) throw Error("Unknown progress.");
        const s = record(v);
        if (s.recipeRevision !== void 0 && (typeof s.recipeRevision !== "string" || !s.recipeRevision)) throw Error("Invalid recipe record.");
        progress[id] = { bestDrops: integer(s.bestDrops, 0), gold: boolean(s.gold), recipeRevision: s.recipeRevision, recipeGold: s.recipeGold === void 0 ? void 0 : boolean(s.recipeGold), legacyBestDrops: s.legacyBestDrops === void 0 ? void 0 : integer(s.legacyBestDrops, 0) };
      }
      const claimed = strings(p.claimed);
      if (claimed.some((id) => !progress[id])) throw Error("Invalid claims.");
      let gap = false;
      for (const stage of this.campaign.stages) {
        if (!progress[stage.id]) gap = true;
        else if (gap || !claimed.includes(stage.id)) throw Error("Invalid campaign progression.");
      }
      const owned = strings(p.owned), equipped = strings(p.equipped), items = new Set(cakeDecorations.map((x) => x.id));
      if (owned.some((x) => !items.has(x)) || equipped.some((x) => !owned.includes(x))) throw Error("Invalid decoration.");
      const slots = equipped.map((id) => cakeDecorations.find((x) => x.id === id).slot);
      if (new Set(slots).size !== slots.length) throw Error("Duplicate slot.");
      if (!Array.isArray(p.discovered) || !Array.isArray(p.postcards)) throw Error("Invalid album.");
      const settings = record(p.settings);
      const earned = {}, rawEarned = p.earned === void 0 ? null : record(p.earned);
      let legacyPaid = integer(p.wallet, 0) + owned.reduce((sum, id) => sum + cakeDecorations.find((item) => item.id === id).price, 0);
      for (const id of claimed) {
        const cap = this.campaign.stages.find((stage) => stage.id === id).recipeCoins;
        earned[id] = rawEarned ? integer(rawEarned[id] ?? 0, 0, cap) : Math.min(cap, legacyPaid);
        legacyPaid -= rawEarned ? 0 : earned[id];
      }
      const failures = {};
      if (p.failures !== void 0) for (const [id, count] of Object.entries(record(p.failures))) {
        if (!stages.has(id)) throw Error("Unknown failure stage.");
        failures[id] = integer(count, 0);
      }
      const c = p.commerce === void 0 ? freshCakeCommerce() : record(p.commerce), purchases = strings(c.purchases);
      if (purchases.some((id) => !cakeShopItems.some((item) => item.id === id))) throw Error("Unknown purchase.");
      const commerce = { purchases, skin: c.skin, adClaims: strings(c.adClaims), adDay: String(c.adDay), adCount: integer(c.adCount, 0, 3) };
      if (!["classic", "rose", "moon"].includes(commerce.skin) || !cakeSkinOwned(commerce, commerce.skin)) throw Error("Skin not owned.");
      const levelsPerBakery = this.campaign.stages[0]?.puzzle ? 20 : 10, rawStory = p.story === void 0 ? freshCakeStory() : record(p.story), oldOptional = p.story === void 0 || rawStory.enabled === false, chapter = Math.min(this.campaign.destinations.length, Math.floor(claimed.length / levelsPerBakery) + 1);
      const archive = (Array.isArray(rawStory.archive) ? rawStory.archive : []).map((value2) => {
        const a = record(value2);
        return { revision: String(a.revision), seen: strings(a.seen), skipped: strings(a.skipped), scene: a.scene === null ? null : String(a.scene), page: integer(a.page, 0) };
      });
      const newLessons = !!this.campaign.stages[0]?.puzzle && rawStory.revision !== cakeStoryRevision;
      if (newLessons) archive.push({ revision: typeof rawStory.revision === "string" ? rawStory.revision : "classic-story", seen: strings(rawStory.seen), skipped: strings(rawStory.skipped ?? []), scene: rawStory.scene === null ? null : String(rawStory.scene), page: integer(rawStory.page, 0) });
      const stageStart = Math.floor(claimed.length / 10) * 10, seen = newLessons ? [] : strings(rawStory.seen), past = newLessons ? cakeStoryScenes.filter((scene) => scene.requiredClears < stageStart || scene.kind === "postcard" && scene.requiredClears <= stageStart).map((scene) => scene.id) : oldOptional ? cakeStoryScenes.filter((scene) => scene.destination < chapter || scene.destination === chapter && scene.kind === "midpoint" && scene.requiredClears < claimed.length).map((scene) => scene.id) : [];
      const story = { enabled: true, revision: cakeStoryRevision, archive, seen, skipped: [.../* @__PURE__ */ new Set([...newLessons ? [] : strings(rawStory.skipped ?? []), ...past])].filter((id) => !seen.includes(id)), scene: newLessons ? null : rawStory.scene === null ? null : String(rawStory.scene), page: newLessons ? 0 : integer(rawStory.page, 0) };
      if (story.seen.some((id) => !cakeStoryScenes.some((scene) => scene.id === id))) throw Error("Invalid story progress.");
      if (story.skipped?.some((id) => !cakeStoryScenes.some((scene) => scene.id === id))) throw Error("Invalid skipped story.");
      const activeScene = cakeStoryScenes.find((scene) => scene.id === story.scene);
      if (activeScene && !cakeStoryAvailable(activeScene, claimed.length)) {
        story.scene = null;
        story.page = 0;
      }
      if (story.scene !== null && (!activeScene || story.page >= activeScene.panels.length) || story.scene === null && story.page !== 0) throw Error("Invalid story page.");
      const tour = this.checkpoint(p.tour), sandbox = this.checkpoint(p.sandbox), oldLives = integer(p.lives ?? 0, 0), ledger = p.attemptLives === void 0 ? null : record(p.attemptLives);
      if (ledger && ledger.version !== 1) throw Error("Invalid attempt-life ledger.");
      const charged = ledger ? strings(ledger.charged) : [];
      if (charged.some((id) => !/^[a-zA-Z0-9_-]{1,100}$/.test(id))) throw Error("Invalid charged attempt.");
      if (!ledger && tour?.session.phase === "lost" && tour.session.attemptId) charged.push(tour.session.attemptId);
      return { version: 1, lives: ledger ? oldLives : Math.max(3, oldLives), attemptLives: { version: 1, charged }, tutorials: p.tutorials === void 0 ? [] : strings(p.tutorials), wallet: integer(p.wallet, 0), progress, claimed, earned, announced: p.announced === void 0 ? [] : strings(p.announced), failures, commerce, story, owned, equipped, discovered: [...new Set(p.discovered.map((x) => integer(x, 0, 9)))], postcards: [...new Set(p.postcards.map((x) => integer(x, 1, this.campaign.destinations.length)))], settings: { music: boolean(settings.music), effects: boolean(settings.effects), reducedMotion: boolean(settings.reducedMotion) }, tour, sandbox };
    }
    commit(next) {
      if (this.unreadable) throw Error("Saved progress needs recovery before replacement.");
      const validated = this.validate(next);
      this.storage.setItem(cakeProfileKey, JSON.stringify(validated));
      this.profile = validated;
      if (this.notice?.startsWith("Progress could not save.")) this.notice = null;
    }
    unlocked(id) {
      const i = this.campaign.stages.findIndex((x) => x.id === id);
      return i === 0 || i > 0 && !!this.profile.progress[this.campaign.stages[i - 1].id];
    }
    complete(session) {
      const stage = this.campaign.stages.find((x) => x.id === session.stageId);
      if (!stage || session.mode !== "tour") return 0;
      const result = CakeSession.validate(session, stage);
      if (result.phase !== "won" || !this.unlocked(stage.id)) throw Error("Stage is not completed.");
      const next = this.snapshot(), old = next.progress[stage.id], paid = next.earned[stage.id] ?? 0, amount = Math.max(0, Math.min(result.score, stage.recipeCoins) - paid);
      const sameRecipe = old?.recipeRevision === this.campaign.revision, earnedGold = !result.revives && result.drops <= stage.goldDrops;
      next.progress[stage.id] = { bestDrops: sameRecipe ? Math.min(old.bestDrops, result.drops) : result.drops, gold: !!old?.gold || earnedGold, recipeRevision: this.campaign.revision, recipeGold: !!(sameRecipe && old.recipeGold) || earnedGold, legacyBestDrops: old && !sameRecipe ? Math.min(old.legacyBestDrops ?? Infinity, old.bestDrops) : old?.legacyBestDrops };
      if (!next.claimed.includes(stage.id)) next.claimed.push(stage.id);
      next.earned[stage.id] = paid + amount;
      next.wallet += amount;
      next.discovered = [.../* @__PURE__ */ new Set([...next.discovered, ...result.discovered])];
      const group2 = this.campaign.stages.filter((x) => x.destination === stage.destination);
      if (group2.every((x) => next.progress[x.id]) && !next.postcards.includes(stage.destination)) next.postcards.push(stage.destination);
      if (next.tour?.session.stageId === result.stageId && next.tour.session.attemptId === result.attemptId) {
        next.tour.session = result;
        next.tour.banked = amount;
      }
      this.commit(next);
      return amount;
    }
    buy(id) {
      const item = cakeDecorations.find((x) => x.id === id);
      if (!item) throw Error("Unknown decoration.");
      if (this.profile.owned.includes(id)) return false;
      if (!this.profile.postcards.includes(item.destination) || this.profile.wallet < item.price) return false;
      const next = this.snapshot();
      next.wallet -= item.price;
      next.owned.push(id);
      next.equipped = next.equipped.filter((x) => cakeDecorations.find((i) => i.id === x).slot !== item.slot);
      next.equipped.push(id);
      this.commit(next);
      return true;
    }
    equip(id) {
      if (!this.profile.owned.includes(id)) throw Error("Item is not owned.");
      const next = this.snapshot(), slot = cakeDecorations.find((x) => x.id === id).slot;
      if (next.equipped.includes(id)) next.equipped = next.equipped.filter((x) => x !== id);
      else {
        next.equipped = next.equipped.filter((x) => cakeDecorations.find((i) => i.id === x).slot !== slot);
        next.equipped.push(id);
      }
      this.commit(next);
    }
    learn(id) {
      const next = this.snapshot();
      if (next.tutorials.includes(id)) return;
      next.tutorials.push(id);
      this.commit(next);
    }
    acknowledge(id) {
      const next = this.snapshot();
      if (next.announced.includes(id)) return;
      next.announced.push(id);
      this.commit(next);
    }
    failure(id) {
      if (!this.campaign.stages.some((stage) => stage.id === id)) return;
      const next = this.snapshot();
      next.failures[id] = (next.failures[id] ?? 0) + 1;
      this.commit(next);
    }
    storyMode() {
      const next = this.snapshot();
      next.story.enabled = true;
      this.commit(next);
    }
    storyPage(id, page) {
      const scene = cakeStoryScenes.find((scene2) => scene2.id === id);
      if (!scene || !cakeStoryAvailable(scene, this.profile.claimed.length)) throw Error("This story needs more bakery stamps.");
      integer(page, 0, scene.panels.length - 1);
      const next = this.snapshot();
      next.story.scene = id;
      next.story.page = page;
      this.commit(next);
    }
    finishStory(id) {
      const scene = cakeStoryScenes.find((scene2) => scene2.id === id);
      if (!scene || this.profile.story.scene !== id || this.profile.story.page !== scene.panels.length - 1) throw Error("Read the story before continuing.");
      const next = this.snapshot();
      if (!next.story.seen.includes(id)) next.story.seen.push(id);
      next.story.skipped = next.story.skipped?.filter((value) => value !== id) ?? [];
      next.story.scene = null;
      next.story.page = 0;
      this.commit(next);
    }
    skipStory(id) {
      const scene = cakeStoryScenes.find((scene2) => scene2.id === id);
      if (!scene || !cakeStoryAvailable(scene, this.profile.claimed.length)) throw Error("Story is locked.");
      const next = this.snapshot();
      if (!next.story.seen.includes(id) && !next.story.skipped?.includes(id)) (next.story.skipped ??= []).push(id);
      next.story.scene = null;
      next.story.page = 0;
      this.commit(next);
    }
    purchase(id) {
      const item = cakeShopItems.find((item2) => item2.id === id);
      if (!item) throw Error("Unknown offer.");
      if (this.profile.commerce.purchases.includes(id) || item.coins === 0 && item.skins.every((skin2) => cakeSkinOwned(this.profile.commerce, skin2))) return false;
      const next = this.snapshot();
      next.commerce.purchases.push(id);
      next.wallet += item.coins;
      const skin = item.skins[0];
      if (skin) next.commerce.skin = skin;
      this.commit(next);
      return true;
    }
    selectSkin(skin) {
      const next = this.snapshot();
      if (!cakeSkinOwned(next.commerce, skin)) throw Error("Unlock this kitchen first.");
      next.commerce.skin = skin;
      this.commit(next);
    }
    rewardVideo(receipt, day, kind = "coins") {
      if (!receipt || !/^\d{4}-\d{2}-\d{2}$/.test(day)) throw Error("Invalid video reward.");
      const next = this.snapshot();
      if (next.commerce.adClaims.includes(receipt)) return false;
      if (kind === "life") {
        if ((next.lives ?? 0) >= 3) return false;
        next.lives = (next.lives ?? 0) + 1;
      } else {
        if (next.commerce.adDay !== day) {
          next.commerce.adDay = day;
          next.commerce.adCount = 0;
        }
        if (next.commerce.adCount >= 3) return false;
        next.commerce.adCount++;
        next.wallet += 250;
      }
      next.commerce.adClaims.push(receipt);
      this.commit(next);
      return true;
    }
    /** Consume a life and publish its recovered board in one storage write. */
    reviveRun(recovered) {
      if (recovered.session.mode === "tour") throw Error("Story lives start a fresh attempt; they do not rescue a board.");
      const next = this.snapshot(), slot = "sandbox", old = next[slot];
      if (!old || old.session.phase !== "lost" || !(next.lives > 0)) throw Error("No extra life is available for this attempt.");
      const expected = { ...old.session, phase: "playing", revives: (old.session.revives ?? 0) + 1 };
      if (old.session.puzzle) {
        const stage = old.stage;
        if (!stage) throw Error("Recovery board is unavailable.");
        const canonical = recoverCakeCheckpoint(old, stage);
        expected.puzzle = canonical.session.puzzle;
        if (JSON.stringify(canonical.bodies) !== JSON.stringify(recovered.bodies)) throw Error("The recovered cakes do not match this attempt.");
      }
      if (Object.entries(expected).some(([key, value]) => JSON.stringify(recovered.session[key]) !== JSON.stringify(value)) || recovered.revision !== old.revision || recovered.definition !== old.definition || recovered.bodies.some((body) => !old.bodies.some((saved) => JSON.stringify(saved) === JSON.stringify(body)))) throw Error("The recovery does not match this attempt.");
      next.lives = next.lives - 1;
      next[slot] = recovered;
      this.commit(next);
    }
    settings(patch) {
      const next = this.snapshot();
      next.settings = { ...next.settings, ...patch };
      this.commit(next);
    }
    checkpointRun(checkpoint, mode) {
      if (checkpoint && checkpoint.session.mode === "tour" !== (mode === "tour")) throw Error("Checkpoint mode mismatch.");
      const next = this.snapshot();
      next[mode] = checkpoint;
      if (checkpoint) {
        next.discovered = [.../* @__PURE__ */ new Set([...next.discovered, ...checkpoint.session.discovered])];
        if (mode === "tour" && checkpoint.session.phase === "lost") this.chargeAttempt(next, checkpoint.session);
      }
      this.commit(next);
    }
    chargeAttempt(next, state) {
      const id = state.attemptId;
      if (!id) throw Error("The attempt has no life identity.");
      const ledger = next.attemptLives;
      if (ledger.charged.includes(id)) return;
      next.lives = Math.max(0, (next.lives ?? 0) - 1);
      ledger.charged.push(id);
      next.failures[state.stageId] = (next.failures[state.stageId] ?? 0) + 1;
    }
    /** A confirmed restart/departure publishes its loss and debit together. */
    abandonTourAttempt(id, live) {
      const next = this.snapshot(), old = next.tour, stage = this.campaign.stages.find((s) => s.id === (live?.stageId ?? old?.session.stageId));
      if (!stage || next.attemptLives?.charged.includes(id)) return;
      const state = live?.attemptId === id ? CakeSession.validate(live, stage) : old?.session.attemptId === id ? structuredClone(old.session) : void 0;
      if (!state || state.mode !== "tour" || !["playing", "paused"].includes(state.phase) || !cakeAttemptStarted(state)) return;
      const saved = old?.session.attemptId === id ? structuredClone(old) : { revision: this.campaign.revision, definition: JSON.stringify({ sequence: stage.spawnSequence, orders: stage.orders, drop: { ...defaultDropTuning }, puzzle: stage.puzzle }), session: state, bodies: [], heldX: 0, previewRemaining: 0, heldPresent: false };
      saved.session = state;
      saved.session.phase = "lost";
      if (saved.session.puzzle) saved.session.puzzle.reason = "This batch was left or restarted.";
      next.tour = saved;
      this.chargeAttempt(next, saved.session);
      this.commit(next);
    }
    attemptCharged(id) {
      return !!this.profile.attemptLives?.charged.includes(id);
    }
    /** Call only after an explicit reset confirmation. Workshop storage is separate. */
    resetConfirmed(live) {
      if (this.unreadable) {
        const raw = this.storage.getItem(cakeProfileKey);
        if (raw !== null) this.storage.setItem(cakeProfileKey + ".recovery." + Date.now(), raw);
      }
      const before = this.snapshot();
      if (live?.mode === "tour" && ["playing", "paused"].includes(live.phase) && cakeAttemptStarted(live)) {
        const stage = this.campaign.stages.find((s) => s.id === live.stageId);
        if (!stage) throw Error("Unknown active Story attempt.");
        this.chargeAttempt(before, CakeSession.validate(live, stage));
      } else if (before.tour && ["playing", "paused"].includes(before.tour.session.phase) && cakeAttemptStarted(before.tour.session)) this.chargeAttempt(before, before.tour.session);
      const next = fresh();
      next.commerce = structuredClone(before.commerce);
      next.lives = before.lives ?? 0;
      next.attemptLives = structuredClone(before.attemptLives ?? { version: 1, charged: [] });
      this.storage.setItem(cakeProfileKey, JSON.stringify(next));
      this.profile = next;
      this.unreadable = false;
      this.notice = null;
    }
  };

  // projects/tasty-travels/src/gameplay/CakeRuntime.ts
  var globals = globalThis;
  var switching = false;
  var freshObstacleSeed = () => crypto.getRandomValues(new Uint32Array(1))[0];
  var seedFor = (stage) => stage.puzzle ? stage.puzzle.level * 65537 : freshObstacleSeed();
  function cakeRuntime() {
    return globals.cakeRuntime;
  }
  async function startCakeRuntime(sandbox) {
    const response = await fetch("./content/cake-campaign.json");
    if (!response.ok) throw Error("Cake campaign unavailable.");
    const campaign = parseCakeCampaign(await response.json()), profile = new CakeProfileStore(localStorage, campaign);
    const requested = sessionStorage.getItem("new01.cake.stage"), snapshot = profile.snapshot();
    const stage = campaign.stages.find((s) => s.id === (requested ?? snapshot.tour?.session.stageId) && profile.unlocked(s.id)) ?? campaign.stages.find((s) => !snapshot.progress[s.id]) ?? campaign.stages[0];
    const mode = sessionStorage.getItem("new01.cake.mode");
    const active = mode === "workshop" && sandbox ? { id: sandbox.id, destination: 1, spawnSequence: sandbox.spawnSequence, orders: sandbox.orders ?? [{ tier: 7, tip: 500 }, { tier: 9, tip: 600 }], goldDrops: sandbox.spawnSequence.length, recipeCoins: 0 } : stage;
    const tuning = active === stage ? { ...defaultDropTuning } : { ...sandbox.drop };
    const slot = active === stage ? "tour" : "sandbox", saved = snapshot[slot];
    const definition = JSON.stringify({ sequence: active.spawnSequence, orders: active.orders, drop: tuning, puzzle: active.puzzle });
    const compatibleDefinition = saved?.definition === void 0 ? JSON.stringify(tuning) === JSON.stringify(defaultDropTuning) : saved.definition === definition;
    const compatibleStage = slot === "tour" || JSON.stringify(saved?.stage?.spawnSequence) === JSON.stringify(active.spawnSequence) && JSON.stringify(saved?.stage?.orders) === JSON.stringify(active.orders);
    const restore = saved?.revision === campaign.revision && saved.session.stageId === active.id && compatibleDefinition && compatibleStage ? saved : void 0;
    sessionStorage.removeItem("new01.cake.restart");
    if (saved && saved.session.stageId === active.id && !restore) profile.notice = "The saved board changed. Tour rewards are safe. Start this board fresh.";
    const checkpoint = restore;
    const session = new CakeSession(active, campaign, active === stage ? "tour" : "workshop", checkpoint?.session, seedFor(active)), lifeBlocked = active === stage && (profile.snapshot().lives ?? 0) <= 0;
    if (lifeBlocked) session.pause();
    globals.cakeRuntime = { campaign, profile, session, lifeBlocked, banked: checkpoint?.banked ?? 0, mergeSerial: checkpoint?.session.processedMerges.length ?? 0, resultCuePlayed: !!checkpoint && ["won", "lost"].includes(checkpoint.session.phase), restore: checkpoint };
    return { id: active.id, spawnSequence: active.spawnSequence, drop: tuning };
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
  function navigateCake(id, restart2 = true) {
    const runtime = cakeRuntime(), saved = runtime?.profile.snapshot().tour;
    if (runtime && !runtime.profile.unlocked(id)) return;
    const go = (fresh2) => {
      const stage = runtime?.campaign.stages.find((stage2) => stage2.id === id);
      if (!stage) return;
      changeRun(stage, "tour", { ...defaultDropTuning }, !fresh2 && saved?.session.stageId === id ? saved : void 0);
    };
    const active = saved && ["playing", "paused"].includes(saved.session.phase) && cakeAttemptStarted(saved.session);
    if (active && saved.session.stageId === id) {
      go(false);
      return;
    }
    if (active && restart2) {
      confirmCakeAction("Replace this started Story batch? It costs one life. Cancel keeps it ready to resume.", () => go(true));
      return;
    }
    go(restart2);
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
    const texture2 = new binding.cc.Texture2D();
    texture2.initWithElement(image);
    texture2.handleLoadedTexture();
    const walk = (node) => {
      if (node.name === "bg" || node.name === "bg1") {
        const ratio = node.width / node.height;
        let width = image.naturalWidth, height = image.naturalHeight;
        if (width / height > ratio) width = height * ratio;
        else height = width / ratio;
        const component = node.getComponent(binding.cc.Sprite);
        component.spriteFrame = new binding.cc.SpriteFrame(texture2, binding.cc.rect((image.naturalWidth - width) / 2, (image.naturalHeight - height) / 2, width, height), false, binding.cc.v2(0, 0), binding.cc.size(width, height));
      }
      for (const child of node.children) walk(child);
    };
    walk(binding.root);
    document.documentElement.dataset.cakeKitchen = cakeRuntime()?.profile.snapshot().commerce.skin ?? "classic";
  }
  var files = ["cozy-beach-portrait-v1.png", "cozy-beach-landscape-v1.png", "cozy-drinks-ui-atlas-v1.png", "cozy-blank-panels-v1.png", "../cakes/cake-tiers-v2.png"];
  async function loadDrinkSkin() {
    const destination = cakeRuntime()?.session.stage.destination ?? 1;
    const sources = files.map((file) => "./assets/images/skin/" + file);
    sources[0] = activeCakeKitchen();
    sources[1] = activeCakeKitchen();
    const images2 = await Promise.all(sources.map(async (file) => {
      const image = new Image();
      image.src = file;
      await image.decode();
      return image;
    }));
    window.drinkSkinImages = images2;
    const canvas = document.createElement("canvas"), context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) throw Error("Cake silhouette decoding is unavailable.");
    window.cakeCollisionHulls = skinWindows.slice(0, 10).map(([x, y, width, height]) => {
      canvas.width = width;
      canvas.height = height;
      context.clearRect(0, 0, width, height);
      context.drawImage(images2[4], x, y, width, height, 0, 0, width, height);
      return cakeRoundedContactHull(cakeAlphaHull(context.getImageData(0, 0, width, height).data, width, height));
    });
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
    const ns3 = "http://www.w3.org/2000/svg", svg = document.createElementNS(ns3, "svg"), image = document.createElementNS(ns3, "image"), defs = document.createElementNS(ns3, "defs"), clip = document.createElementNS(ns3, "clipPath"), rect = document.createElementNS(ns3, "rect"), id = cakeGraphicId("life-heart"), x = full ? 0 : 627;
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
  function updateCakeLifeHeart(heart, full) {
    if (heart.dataset.full === String(full)) return;
    const x = full ? 0 : 627;
    heart.dataset.full = String(full);
    heart.setAttribute("viewBox", [x, 320, 627, 580].join(" "));
    heart.querySelector("rect")?.setAttribute("x", String(x));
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
  function renderCakeShop(frame, screen, open, index, change, showGame) {
    const runtime = cakeRuntime();
    const profile = runtime.profile.snapshot(), compact = bakeryCompact(), body = frame.body;
    const phase = runtime.session.snapshot().phase, playLabel = phase === "won" || phase === "lost" ? "Bake again" : "Resume baking";
    if (screen === "Wardrobe") {
      const skins = ["classic", "rose", "moon"], skin = skins[index % skins.length];
      frame.title.textContent = skin === "classic" ? "Original bakery" : skin === "rose" ? "Rose Patisserie" : "Moonlight Bakery";
      const image = new Image();
      image.src = skin === "classic" ? destinationScene(runtime.session.stage.destination, "portrait") : cakeSkinFiles[skin];
      image.alt = "Selected kitchen preview";
      image.style.cssText = "width:100%;height:" + (compact ? 56 : 280) + "px;object-fit:contain;flex:none";
      body.append(image);
      const owned = cakeSkinOwned(profile.commerce, skin), equipped = profile.commerce.skin === skin, status = bakeryText(body, equipped ? "Equipped" : owned ? "Owned" : "Available in the boutique");
      status.setAttribute("role", "status");
      frame.footer.append(bakeryButton(equipped ? playLabel : owned ? "Equip kitchen" : "View boutique", equipped ? 1 : 8, () => {
        if (equipped) {
          void refreshCakeKitchen().then(showGame).catch(showError);
          return;
        }
        if (!owned) {
          open("Boutique", cakeShopItems.findIndex((item) => item.skins.includes(skin)));
          return;
        }
        try {
          runtime.profile.selectSkin(skin);
          void refreshCakeKitchen().then(() => open("Wardrobe")).catch(showError);
        } catch (error) {
          showError(error);
        }
      }));
      bakeryPages(body, index % 3, 3, change);
    } else {
      const item = cakeShopItems[index % cakeShopItems.length], owned = profile.commerce.purchases.includes(item.id) || item.coins === 0 && item.skins.every((skin) => cakeSkinOwned(profile.commerce, skin));
      frame.title.textContent = item.name;
      const previews = document.createElement("div");
      previews.style.cssText = "display:flex;justify-content:center;gap:8px;min-height:0;flex:none;height:" + (compact ? 96 : 230) + "px";
      for (const [label, src] of [["Current", activeCakeKitchen()], ["After", item.image]]) {
        const figure = document.createElement("figure");
        figure.style.cssText = "display:flex;flex-direction:column;align-items:center;margin:0;min-width:0;width:48%;height:100%";
        const caption = document.createElement("figcaption");
        caption.textContent = label;
        caption.style.fontSize = "12px";
        const image = label === "After" && item.id === "coin-purse" ? generatedCoinPlaque() : new Image();
        if (image instanceof HTMLImageElement) {
          image.src = src;
          image.alt = label + " " + item.name;
        }
        image.style.cssText = "height:calc(100% - 16px);width:100%;object-fit:contain";
        figure.append(caption, image);
        previews.append(figure);
      }
      body.append(previews);
      const equipped = item.skins.includes(profile.commerce.skin), hasKitchen = item.skins.length > 0;
      if (!compact) bakeryText(body, item.description);
      const status = bakeryText(body, profile.wallet + " coins" + (owned ? equipped ? " \xB7 Equipped" : " \xB7 Owned" : item.coins ? " \xB7 +" + item.coins + " included" : ""));
      status.setAttribute("role", "status");
      frame.footer.append(bakeryButton(owned ? hasKitchen && !equipped ? "Equip kitchen" : playLabel : "Purchase " + item.price, owned ? 1 : 10, () => {
        if (owned) {
          if (hasKitchen && !equipped) {
            try {
              runtime.profile.selectSkin(item.skins[0]);
              void refreshCakeKitchen().then(() => open("Boutique")).catch(showError);
            } catch (error) {
              showError(error);
            }
          } else void refreshCakeKitchen().then(showGame).catch(showError);
          return;
        }
        confirmCakeAction("Unlock " + item.name + " \xB7 " + item.price + "?", () => {
          runtime.profile.purchase(item.id);
          void refreshCakeKitchen().then(() => open("Boutique")).catch(showError);
        });
      }));
      bakeryPages(body, index % cakeShopItems.length, cakeShopItems.length, change);
    }
    frame.header.append(bakeryButton(screen === "Wardrobe" ? "Boutique" : "Wardrobe", 8, () => open(screen === "Wardrobe" ? "Boutique" : "Wardrobe"), { iconOnly: true }));
    if (!compact) body.append(bakeryButton("Watch a video \xB7 250 coins", 1, () => showCakeRewardVideo(() => open(screen)), { variant: "secondary" }));
    else frame.footer.append(bakeryButton("Watch a video \xB7 250 coins", 1, () => showCakeRewardVideo(() => open(screen)), { iconOnly: true }));
    if (!compact || screen === "Wardrobe") body.append(bakeryButton("Restore purchases", 5, () => {
      const restored = body.querySelector("p") ?? bakeryText(body, "");
      restored.textContent = profile.commerce.purchases.length + (compact ? " restored" : " purchases available on this device.");
      restored.setAttribute("role", "status");
      void refreshCakeKitchen();
    }, { variant: "secondary" }));
    function showError(error) {
      const text2 = bakeryText(body, error instanceof Error ? error.message : String(error));
      text2.setAttribute("role", "alert");
    }
  }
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
    const host6 = globalThis;
    host6.__require?.("SoundManager").SoundManager.playEffect(name, false, false, false, 0.5);
  }
  function pauseCakeAudio() {
    window.cc?.audioEngine.pauseAll();
  }
  function applyCakeAudioSettings() {
    window.dispatchEvent(new Event("cake:motion-settings"));
    const globals2 = window;
    const manager = globals2.__require?.("SoundManager").SoundManager, engine3 = globals2.cc?.audioEngine;
    if (!manager || !engine3) return;
    const handles = manager.activeHandles?.() ?? [...manager.audioList, ...manager.effectList].map(([name, id]) => ({ name, id }));
    for (const { name, id } of handles) if (cakeAudioAllowed(name)) engine3.resume(id);
    else engine3.pause(id);
  }

  // projects/tasty-travels/src/model/CakeProgression.ts
  var decorationNames = { awning: "Striped awning", lanterns: "Lemon lanterns", bunting: "Berry bunting", bell: "Copper bell", canopy: "Star canopy" };
  function nextCakeStage(campaign, profile) {
    return campaign.stages.find((stage) => !profile.progress[stage.id]);
  }
  function serviceRequirement(campaign, profile, id) {
    const index = campaign.stages.findIndex((stage) => stage.id === id), previous = campaign.stages[index - 1];
    const open = index === 0 || index > 0 && !!profile.progress[previous.id];
    const name = previous?.orders.map((order) => campaign.tiers[order.tier].name).join(", ");
    return { open, previous, text: open ? "Ready to bake" : "First finish the preceding order: " + name + "." };
  }
  function destinationRequirement(campaign, profile, id) {
    if (id === 1) return "Ready to bake";
    const previous = campaign.destinations[id - 2], stages = campaign.stages.filter((stage) => stage.destination === id - 1), remaining = stages.filter((stage) => !profile.progress[stage.id]).length;
    return remaining ? "Earn the " + previous.name + " postcard: " + remaining + " more " + (remaining === 1 ? "clear" : "clears") + "." : "Ready to bake";
  }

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

  // projects/tasty-travels/src/editor/CakeHUD.ts
  var host3 = globalThis;
  var shared2 = host3.cakeHUDState ??= {};
  function refreshCakeHUD(nextTier) {
    if (nextTier !== void 0) shared2.nextTier = nextTier;
    shared2.render?.();
  }
  function showCakeHint(text2) {
    shared2.hint = text2;
    shared2.render?.();
  }
  function cakeHUDMenuSlot() {
    return document.getElementById("cake-hud-actions") ?? cakeViewportRoot();
  }
  function startCakeHUD() {
    if (document.getElementById("cake-live-hud")) return;
    installBakeryUI();
    const style = document.createElement("style");
    style.textContent = `
 #cake-live-hud{position:absolute;inset:0;pointer-events:none;z-index:10002;color:#512b16;font:var(--cake-ui-font)/1.15 sans-serif}#cake-live-hud[aria-hidden="true"]{visibility:hidden}
 .cake-hud-utility{position:absolute;left:16px;right:16px;top:8px;height:max(52px,var(--cake-touch));display:flex;align-items:center;justify-content:space-between;gap:6px;pointer-events:auto}.cake-hud-coins{position:relative;isolation:isolate;display:flex;flex-direction:column;align-items:center;justify-content:center;width:116px;height:52px;padding-left:25px;box-sizing:border-box;font:bold 22px Georgia,serif}.cake-hud-coins>svg{position:absolute;inset:0;width:100%;height:100%;z-index:-1}.cake-hud-coins small{font:var(--hud-small)/1 Georgia,serif}.cake-hud-actions{pointer-events:auto;flex:none}
 .cake-hud-order{position:absolute;isolation:isolate;box-sizing:border-box;top:calc(max(52px,var(--cake-touch)) + 14px);left:7%;width:86%;height:17%;min-height:calc(132px / var(--hud-scale));padding:12px 22px 9px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;pointer-events:auto;text-align:center}.cake-hud-order h2{margin:0;font:bold 19px/1.1 Georgia,serif}.cake-hud-target{display:flex;align-items:center;justify-content:center;gap:5px;height:auto;flex:1;width:100%;min-height:0}.cake-hud-target>svg{height:100%;width:24%;min-width:0}.cake-hud-target>svg[data-symbol]{width:9%;height:40%}.cake-hud-target>svg:last-child{width:29%}.cake-hud-order-copy{font:var(--hud-small)/1.15 Georgia,serif}.cake-hud-order-copy p{margin:0}.cake-hud-reward{font-weight:bold}.cake-hud-upcoming{display:none}
 .cake-hud-next{position:absolute;left:42%;right:5%;top:86%;height:8%;display:flex;align-items:center;justify-content:center;gap:8px;color:#fff9ec;pointer-events:auto}.cake-hud-next>span{font:var(--hud-small)/1.15 Georgia,serif;white-space:pre-line}.cake-hud-next>svg{height:65%;width:24%;max-width:45px}.cake-hud-next[hidden]{display:none}.cake-hud-hint{position:absolute;left:4%;right:4%;bottom:8px;margin:0;color:#fff9ec;text-align:center;font:var(--hud-small)/1.15 Georgia,serif}.cake-hud-launcher{position:absolute;transform:translate(-50%,-50%);color:#fff9ec;font:bold var(--hud-small)/1 Georgia,serif;white-space:nowrap}.cake-match-ring{position:absolute;transform:translate(-50%,-50%);pointer-events:none}
 #cake-live-hud[data-tiny="true"] .cake-hud-coins small{display:none}#cake-live-hud[data-tiny="true"] .cake-hud-order{top:calc(var(--cake-touch) + 12px);height:calc(44px / var(--hud-scale));min-height:0;padding:2px 10px;gap:1px}#cake-live-hud[data-tiny="true"] .cake-hud-order h2{display:none}#cake-live-hud[data-tiny="true"] .cake-hud-target{height:65%;flex:none}#cake-live-hud[data-tiny="true"] .cake-hud-order-copy{font-size:calc(11px / var(--hud-scale))}#cake-live-hud[data-tiny="true"] .cake-hud-order-copy p{display:none}#cake-live-hud[data-tiny="true"] .cake-hud-hint,#cake-live-hud[data-tiny="true"] .cake-hud-launcher{display:none}#cake-live-hud[data-tiny="true"] .cake-hud-next{left:42%;top:85%;height:12%}#cake-live-hud[data-tiny="true"] .cake-hud-next>span{font-size:calc(10px / var(--hud-scale))}#cake-live-hud[data-tiny="true"] .cake-hud-coins{width:calc(var(--cake-touch)*1.3);height:var(--cake-touch);padding-left:calc(var(--cake-touch)*.3)}#cake-live-hud[data-tiny="true"] .bakery-game-menu{width:calc(var(--cake-touch)*1.6);min-width:calc(var(--cake-touch)*1.6);padding:8px;gap:4px}
 #cake-live-hud[data-tiny="true"] .cake-hud-order{height:calc(22px / var(--hud-scale));padding:1px 10px;flex-direction:row;gap:4px}#cake-live-hud[data-tiny="true"] .cake-hud-target{width:30%;height:100%}#cake-live-hud[data-tiny="true"] .cake-hud-target>svg{display:none}#cake-live-hud[data-tiny="true"] .cake-hud-target>svg:last-child{display:block;width:100%;height:100%}#cake-live-hud[data-tiny="true"] .cake-hud-order-copy{width:70%}
 #cake-live-hud[data-short="true"]:not([data-tiny="true"]) .cake-hud-order{height:calc(90px / var(--hud-scale));min-height:0;padding:6px 18px;gap:2px}#cake-live-hud[data-short="true"] .cake-hud-order h2{font-size:17px}#cake-live-hud[data-short="true"]:not([data-tiny="true"]) .cake-hud-order-copy p{display:none}#cake-live-hud[data-short="true"]:not([data-tiny="true"]) .cake-hud-order-copy{font-size:11px}#cake-live-hud[data-short="true"]:not([data-tiny="true"]) .cake-hud-reward{font-size:13px} `;
    document.head.append(style);
    const el = (tag, cls) => {
      const node = document.createElement(tag);
      node.className = cls;
      return node;
    };
    const root = el("div", "");
    root.id = "cake-live-hud";
    const utility2 = el("div", "cake-hud-utility");
    utility2.dataset.drinkUi = "";
    const coins = el("div", "cake-hud-coins"), amount = el("span", ""), label = el("small", "");
    label.textContent = "Run coins";
    coins.append(generatedCoinPlaque(), label, amount);
    const lives = el("span", "cake-hud-lives");
    lives.style.cssText = "display:flex;align-items:center;justify-content:center;gap:3px;font:12px/1 Georgia,serif";
    const heart = cakeLifeHeart(true);
    heart.style.cssText = "width:20px;height:17px;flex:none";
    const lifeCount = el("span", "");
    lives.append(heart, lifeCount);
    coins.append(lives);
    amount.style.lineHeight = "1";
    const actions2 = el("div", "cake-hud-actions");
    actions2.id = "cake-hud-actions";
    utility2.append(coins, actions2);
    const ticket = el("section", "cake-hud-order");
    ticket.dataset.drinkUi = "";
    const heading = el("h2", ""), target = el("div", "cake-hud-target"), copy = el("div", "cake-hud-order-copy"), progress = el("p", ""), reward = el("div", "cake-hud-reward");
    copy.append(progress, reward);
    ticket.append(bakerySurface(20, "ticket"), heading, target, copy);
    const next = el("div", "cake-hud-next");
    next.dataset.drinkUi = "";
    const hint = el("p", "cake-hud-hint");
    hint.setAttribute("role", "status");
    hint.setAttribute("aria-label", "Baker hint");
    const launcher = el("div", "cake-hud-launcher");
    launcher.textContent = "YOUR CAKE";
    const rings = el("div", "cake-hud-matches");
    root.append(rings, utility2, ticket, next, hint, launcher);
    cakeViewportRoot().append(root);
    let recipeKey = "", supplyKey = "";
    const render = () => {
      const run = cakeRuntime();
      if (!run) return;
      const s = run.session.snapshot(), p = run.session.puzzle, v = cakeViewport(), tiny = v.height * v.scale < 420, order = run.session.stage.orders[s.orderIndex], cookie = !!p?.definition.cookie;
      root.dataset.tiny = String(tiny);
      root.dataset.short = String(v.height * v.scale < 650);
      root.style.setProperty("--hud-small", Math.max(13, 12 / v.scale) + "px");
      root.style.setProperty("--hud-scale", String(v.scale));
      amount.textContent = String(s.score);
      amount.style.fontSize = (tiny ? 16 / v.scale : 18) + "px";
      const available = run.profile.snapshot().lives ?? 0;
      lives.hidden = s.mode !== "tour";
      lifeCount.textContent = available > 3 ? String(available) : available + "/3";
      lives.style.fontSize = (tiny ? 11 / v.scale : 12) + "px";
      heart.style.width = (tiny ? 18 / v.scale : 20) + "px";
      heart.style.height = (tiny ? 15 / v.scale : 17) + "px";
      updateCakeLifeHeart(heart, available > 0);
      lives.setAttribute("aria-label", available + " Story lives available");
      lives.dataset.storyLives = String(available);
      const key = s.stageId + "/" + s.orderIndex + "/" + cookie;
      if (key !== recipeKey) {
        recipeKey = key;
        target.replaceChildren();
        if (cookie) {
          heading.textContent = "Fill the cookie tray";
          target.append(puzzlePicture(10));
        } else if (order) {
          heading.textContent = "Make " + run.campaign.tiers[order.tier].name;
          const parent = Math.max(0, order.tier - 1), plus = clarityPicture(4), arrow = clarityPicture(5);
          plus.dataset.symbol = "plus";
          arrow.dataset.symbol = "arrow";
          target.append(cakeGraphic(parent), plus, cakeGraphic(parent), arrow, cakeGraphic(order.tier));
          target.setAttribute("aria-label", run.campaign.tiers[parent].name + " plus " + run.campaign.tiers[parent].name + " makes " + run.campaign.tiers[order.tier].name);
        } else {
          heading.textContent = "Finish the tray goal";
          target.append(cakeUIIcon(10));
        }
        ticket.setAttribute("aria-label", heading.textContent ?? "");
      }
      progress.textContent = p ? "Stage " + p.definition.stage + " / Level " + p.definition.level + " / Order " + Math.min(s.orderIndex + 1, run.session.stage.orders.length) + " of " + run.session.stage.orders.length : "Order " + (s.orderIndex + 1) + " / " + run.session.stage.orders.length;
      reward.textContent = p ? playGoalText(p, s.orderIndex, tiny) : order ? order.tip + " coins" : "";
      const tier = p ? p.next : shared2.nextTier ?? run.session.nextTier, supply = p ? p.remaining + (p.remaining === 1 ? " shot left" : " shots left") : "Next cake", nk = s.stageId + "/" + tier + "/" + supply;
      next.hidden = cookie || s.phase === "won" || s.phase === "lost";
      if (nk !== supplyKey) {
        supplyKey = nk;
        next.replaceChildren();
        const text2 = el("span", "");
        text2.textContent = supply + (tier === null ? "" : "\nNext shot");
        next.append(text2);
        if (tier !== null) {
          next.append(cakeGraphic(tier));
          next.dataset.tier = String(tier);
        }
        next.setAttribute("aria-label", supply + (tier === null ? "" : ", next " + run.campaign.tiers[tier].name));
      }
      ticket.setAttribute("aria-label", (heading.textContent ?? "") + ". " + progress.textContent + ". " + (p ? playGoalText(p, s.orderIndex) : reward.textContent));
      hint.textContent = shared2.hint ?? (p && (v.height * v.scale < 650 || puzzleHoldVisible(p)) ? compactPlayInstruction(p, order?.tier) : playInstruction(p, order?.tier));
      const board = cakeBoardView(), tool = board?.tool, point = tool && cakeBoardPoint(tool);
      launcher.hidden = !point || cookie || s.phase !== "playing";
      if (point && tool) {
        const actual = cakeViewTier(tool), result = Math.min(9, actual + 1);
        launcher.textContent = actual < 9 ? "Pair makes " + run.campaign.tiers[result].name : "Final cake";
        launcher.dataset.heldTier = String(actual);
        launcher.dataset.resultTier = String(result);
        launcher.dataset.purpose = "pair-result";
        launcher.style.left = point.x + "px";
        launcher.style.top = point.y + 35 + "px";
      }
      rings.replaceChildren();
      if (p && matchingHelpActive(p) && s.phase === "playing" && !cookie) for (const node of matchingPlayCakes(p, order?.tier, p.definition.zones[s.orderIndex] ?? "any")) {
        const art = node.getChildByName("sp"), point2 = art && cakeBoardPoint(art);
        if (!point2 || !art) continue;
        const ring = clarityPicture(0);
        ring.classList.add("cake-match-ring");
        ring.style.left = point2.x + "px";
        ring.style.top = point2.y + "px";
        ring.style.width = Math.max(65, art.width * 0.72) + "px";
        ring.style.height = Math.max(43, art.height * 0.9) + "px";
        rings.append(ring);
      }
    };
    shared2.render = render;
    for (const event of ["cake:viewport-resize", "cake:released", "cake:aimed", "cake:stage-changed"]) window.addEventListener(event, render);
    const timer = setInterval(render, 180);
    window.addEventListener("pagehide", (event) => {
      if (!event.persisted) clearInterval(timer);
    });
    render();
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
  var puzzleArtFiles = ["./assets/images/bakery/puzzle-mechanisms-v1.png", "./assets/images/bakery/puzzle-objectives-v1.png"];

  // projects/tasty-travels/src/content/DrinkLevels.ts
  var object = (value) => {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw Error("Drink content requires objects.");
    return value;
  };
  function numeric(value, name, min, max) {
    if (typeof value !== "number" || !Number.isFinite(value) || value < min || value > max) throw Error("Invalid drink setting: " + name);
    return value;
  }
  function parseDrinkDocument(value) {
    const data = object(value);
    if (data.version !== 1 || typeof data.selected !== "string" || !Array.isArray(data.levels) || !data.levels.length) throw Error("Invalid drink level document.");
    const ids = /* @__PURE__ */ new Set(), levels = data.levels.map((value2) => {
      const level = object(value2), drop = object(level.drop);
      if (typeof level.id !== "string" || !/^[a-z0-9][a-z0-9-]{0,63}$/.test(level.id) || ids.has(level.id)) throw Error("Invalid/duplicate drink level id.");
      ids.add(level.id);
      if (!Array.isArray(level.spawnSequence) || !level.spawnSequence.length || level.spawnSequence.length > 2e3 || level.spawnSequence.some((tier) => typeof tier !== "number" || !Number.isInteger(tier) || tier < 0 || tier > 8)) throw Error("Drink spawn sequence requires tiers 0..8.");
      if (level.name !== void 0 && (typeof level.name !== "string" || !level.name.trim() || level.name.length > 64)) throw Error("Drink board name requires 1..64 characters.");
      const orders = level.orders === void 0 ? void 0 : (() => {
        if (!Array.isArray(level.orders) || !level.orders.length || level.orders.length > 50) throw Error("Use 1 to 50 cake orders.");
        return level.orders.map((v) => {
          const order = object(v), tier = numeric(order.tier, "order tier", 1, 9);
          if (!Number.isInteger(tier)) throw Error("Order tiers must be whole numbers.");
          return { tier, tip: numeric(order.tip, "tip", 0, 1e5) };
        });
      })();
      return { ...orders ? { orders } : {}, id: level.id, ...typeof level.name === "string" ? { name: level.name.trim() } : {}, spawnSequence: [...level.spawnSequence], drop: { halfWidth: numeric(drop.halfWidth, "halfWidth", 1, 1e4), impulse: numeric(drop.impulse, "impulse", 1, 1e4), horizontalRatio: numeric(drop.horizontalRatio, "horizontalRatio", 0, 10), verticalRatio: numeric(drop.verticalRatio, "verticalRatio", 0.01, 10) } };
    });
    if (!ids.has(data.selected)) throw Error("Selected drink level does not exist.");
    return { version: 1, selected: data.selected, levels };
  }
  function selectedDrinkLevel(document2) {
    const level = document2.levels.find((level2) => level2.id === document2.selected);
    if (!level) throw Error("Selected drink level is missing.");
    return structuredClone(level);
  }
  function getDrinkLevel() {
    const level = globalThis.drinkLevel;
    if (!level) throw Error("Drink content is not ready.");
    return level;
  }

  // projects/tasty-travels/src/gameplay/CakeCheckpoint.ts
  var native = () => globalThis.cc;
  var previewRemaining = 0;
  function saveCakeScene(host6, kind) {
    const runtime = cakeRuntime();
    if (!runtime || runtime.recoveryCommitted || runtime.checkpointSuperseded || !commitCakeWin()) return;
    if (host6.itemParent.children.some((n) => n.cakeBusy && !n.cakeDelivered)) return;
    const cc = native(), bodies = host6.itemParent.children.filter((n) => n !== host6.tool && n.active && !n.cakeBusy && n.cakeId !== void 0).map((n) => {
      const body = n.getComponent(cc.RigidBody), piece = n.getComponent(kind), collider = n.getComponent(cc.PhysicsPolygonCollider);
      return { id: n.cakeId, tier: piece.fruitNumber, x: n.x, y: n.y, angle: n.angle, vx: body.linearVelocity.x, vy: body.linearVelocity.y, angularVelocity: body.angularVelocity, awake: body.awake, contacted: piece.down, collider: collider.enabled, armRemaining: n.cakeArm ?? 0 };
    });
    const checkpoint = { banked: runtime.banked, definition: JSON.stringify({ sequence: runtime.session.stage.spawnSequence, orders: runtime.session.stage.orders, drop: getDrinkLevel().drop, puzzle: runtime.session.stage.puzzle }), revision: runtime.campaign.revision, session: runtime.session.snapshot(), bodies, heldPresent: !!host6.tool, heldX: host6.tool?.x ?? 0, previewRemaining, stage: runtime.session.snapshot().mode === "tour" ? void 0 : runtime.session.stage };
    try {
      runtime.profile.checkpointRun(checkpoint, checkpoint.session.mode === "tour" ? "tour" : "sandbox");
    } catch (error) {
      runtime.profile.notice = "Progress could not save. " + (error instanceof Error ? error.message : String(error));
    }
  }

  // projects/tasty-travels/src/gameplay/CakePuzzleScene.ts
  var host4 = globalThis;
  var images = host4.cakePuzzleImages ??= [];
  var frames = host4.cakePuzzleFrames ??= [];
  var textures = host4.cakePuzzleTextures ??= [];
  async function prepareCakePuzzleArtwork() {
    if (images.length) return;
    for (const file of puzzleArtFiles) {
      const image = new Image();
      image.src = file;
      await image.decode();
      images.push(image);
    }
  }
  function puzzleArtFrame(index) {
    if (frames[index]) return frames[index];
    const cc = host4.cc, sheet = Math.floor(index / 6), image = images[sheet];
    if (!image) throw Error("Puzzle artwork is unavailable.");
    const [x, y, w, h] = puzzleArtBounds[index];
    let texture2 = textures[sheet];
    if (!texture2) {
      texture2 = new cc.Texture2D();
      texture2.initWithElement(image);
      texture2.handleLoadedTexture();
      textures[sheet] = texture2;
    }
    frames[index] = new cc.SpriteFrame(texture2, cc.rect(x, y, w, h), false, cc.v2(0, 0), cc.size(w, h));
    return frames[index];
  }
  function sprite(parent, name, index, x, y, w, h = w) {
    const cc = host4.cc, node = new cc.Node(name);
    node.parent = parent;
    node.x = x;
    node.y = y;
    const art = node.addComponent(cc.Sprite);
    art.spriteFrame = puzzleArtFrame(index);
    art.sizeMode = cc.Sprite.SizeMode.CUSTOM;
    const bounds2 = puzzleArtBounds[index], scale = Math.min(w / bounds2[2], h / bounds2[3]);
    node.width = bounds2[2] * scale;
    node.height = bounds2[3] * scale;
    return node;
  }
  function finishPuzzle() {
    const ctx = host4.cakePuzzleScene;
    if (!ctx) return;
    ctx.host.isEnd = true;
    ctx.host.getDrinkInput().stop();
    saveCakeScene(ctx.host, ctx.kind);
    showCakeResult();
  }
  function cookieRender() {
    const ctx = host4.cakePuzzleScene, puzzle = cakeRuntime()?.session.puzzle, c = puzzle?.definition.cookie;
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
    const ctx = host4.cakePuzzleScene, run = cakeRuntime(), p = run?.session.puzzle, c = p?.definition.cookie;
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
  function swapPuzzleCake() {
    const ctx = host4.cakePuzzleScene, p = cakeRuntime()?.session.puzzle;
    if (!ctx || !ctx.host.tool || !cakeInputAllowed() || !p?.swap()) return false;
    const node = ctx.host.tool;
    ctx.host.tool = null;
    node.active = false;
    node.parent = null;
    node.destroy();
    ctx.host.createTool();
    refreshCakeHUD();
    return true;
  }
  function puzzleReadyForLaunch() {
    const p = cakeRuntime()?.session.puzzle, ctx = host4.cakePuzzleScene;
    return !p || !ctx || ctx.level !== p.definition.level || ctx.clock >= p.state.turn;
  }

  // projects/tasty-travels/src/editor/CakePuzzleUI.ts
  function puzzlePicture(index) {
    const ns3 = "http://www.w3.org/2000/svg", svg = document.createElementNS(ns3, "svg"), image = document.createElementNS(ns3, "image"), id = cakeGraphicId("puzzle-art"), defs = document.createElementNS(ns3, "defs"), clip = document.createElementNS(ns3, "clipPath"), rect = document.createElementNS(ns3, "rect");
    const [x, y, width, height] = puzzleArtBounds[index];
    svg.setAttribute("viewBox", [x, y, width, height].join(" "));
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    svg.setAttribute("aria-hidden", "true");
    clip.setAttribute("id", id);
    for (const [key, value] of Object.entries({ x, y, width, height })) rect.setAttribute(key, String(value));
    clip.append(rect);
    defs.append(clip);
    image.setAttribute("href", puzzleArtFiles[Math.floor(index / 6)]);
    image.setAttribute("width", "1536");
    image.setAttribute("height", "1024");
    image.setAttribute("clip-path", "url(#" + id + ")");
    svg.append(defs, image);
    return svg;
  }
  function cookieShapePicture(cells, tone, size = 110) {
    const root = document.createElement("div"), width = Math.max(...cells.map((p) => p[0])) + 1, height = Math.max(...cells.map((p) => p[1])) + 1, unit = size / Math.max(width, height);
    root.style.cssText = "position:relative;width:" + size + "px;height:" + size + "px;flex:none";
    for (const [x, y] of cells) {
      const image = puzzlePicture(10 + tone);
      image.style.cssText = "position:absolute;left:" + x * unit + "px;top:" + y * unit + "px;width:" + unit + "px;height:" + unit + "px";
      root.append(image);
    }
    return root;
  }
  function puzzleStoryPicture(stage) {
    const root = document.createElement("div");
    root.style.cssText = "position:relative;width:180px;height:130px;align-self:center;flex:none";
    root.setAttribute("role", "img");
    root.setAttribute("aria-label", "Puzzle mechanic for Stage " + stage);
    const add = (image, x, y, w, h = w) => {
      image.style.cssText += ";position:absolute;left:" + x + "px;top:" + y + "px;width:" + w + "px;height:" + h + "px";
      root.append(image);
    };
    if (stage === 2 || stage === 3) {
      add(cakeGraphic(1), 49, 34, 82, 65);
      add(puzzlePicture(stage === 2 ? 0 : 1), 20, 0, 140, 125);
    } else if (stage === 4) {
      add(puzzlePicture(2), 20, 15, 140, 100);
      add(cakeGraphic(1), 48, 28, 85, 70);
    } else if (stage === 5) {
      add(cakeGraphic(0), 5, 48, 55);
      add(cakeGraphic(1), 113, 48, 60);
      add(puzzlePicture(5), 79, 5, 22, 120);
    } else if (stage === 6) {
      add(puzzlePicture(6), 2, 20, 85);
      add(puzzlePicture(7), 93, 20, 85);
      add(cakeGraphic(2), 17, 33, 55);
      add(cakeGraphic(3), 108, 33, 55);
    } else if (stage === 7) {
      add(cakeGraphic(0), 10, 6, 55);
      add(cakeGraphic(0), 110, 6, 55);
      add(puzzlePicture(3), 90, 50, 85, 40);
      add(cakeGraphic(0), 10, 79, 50);
    } else if (stage === 8) {
      add(puzzlePicture(4), 0, 35, 180, 95);
      add(cakeGraphic(0), 20, 17, 50);
      add(cakeGraphic(1), 100, 17, 55);
    } else if (stage === 9) add(cookieShapePicture([[0, 0], [0, 1], [1, 1]], 0, 115), 30, 5, 115);
    else if (stage === 10) {
      add(puzzlePicture(9), 49, 60, 85, 70);
      add(cakeGraphic(1), 65, 42, 55);
      add(puzzlePicture(8), 66, 0, 53);
    } else {
      add(cakeGraphic(0), 8, 45, 65);
      add(cakeGraphic(0), 100, 45, 65);
    }
    return root;
  }
  function puzzleGoalText() {
    const p = cakeRuntime()?.session.puzzle;
    if (!p) return "";
    const g = p.definition.goals, s = p.state, out = [];
    if (g.clear) out.push("Clear " + (s.cleared ?? 0) + "/" + g.clear);
    if (g.thaw) out.push("Thaw " + s.thawed + "/" + g.thaw);
    if (g.shells) out.push("Open " + s.opened + "/" + g.shells);
    if (g.jam) out.push("Clean " + s.cleaned + "/" + g.jam);
    if (g.fruit) out.push("Rescue " + s.rescued + "/" + g.fruit);
    if (p.definition.mechanic === "gates") out.push("Open " + s.gate + " \xB7 next " + (s.gate === "left" ? "right" : "left") + (s.pendingGate ? " waits for space" : ""));
    if (p.definition.mechanic === "conveyor") out.push("Belt: one step right per turn");
    if (p.definition.cookie) out.push(s.cookieUsed.length + "/" + p.definition.cookie.shapes.length + " cookies placed");
    return out.join(" \xB7 ");
  }
  function startCakePuzzleUI() {
    const root = document.createElement("div");
    root.id = "cake-puzzle-actions";
    root.dataset.drinkUi = "";
    root.style.cssText = "position:absolute;left:12px;right:12px;bottom:9%;display:flex;justify-content:space-between;gap:4px;pointer-events:none;z-index:10002";
    cakeViewportRoot().append(root);
    let previous = "";
    const render = () => {
      const run = cakeRuntime(), p = run?.session.puzzle;
      root.hidden = !p || !!document.querySelector('[role="dialog"]:not([hidden])');
      const ready = puzzleReadyForLaunch(), key = p?.definition.level + "/" + p?.state.cookieSelected + "/" + p?.state.cookieRotation + "/" + p?.state.cookieUsed.length + "/" + p?.state.reserve + "/" + p?.state.swapped + "/" + run?.session.phase + "/" + cakeViewport().scale + "/" + ready;
      if (key === previous) return;
      previous = key;
      root.replaceChildren();
      if (!p || run?.session.phase !== "playing") return;
      if (!p.definition.cookie) {
        const v = cakeViewport();
        root.style.left = "4%";
        root.style.right = "auto";
        root.style.bottom = v.height * v.scale < 420 ? "4%" : "calc(4% + " + 8 / v.scale + "px)";
        root.style.width = "max(25%,var(--cake-touch))";
      } else {
        root.style.left = "12px";
        root.style.right = "12px";
        root.style.bottom = "9%";
        root.style.width = "auto";
      }
      if (puzzleHoldVisible(p)) {
        const v = cakeViewport(), tiny = v.height * v.scale < 420, button = document.createElement("button");
        button.type = "button";
        button.dataset.puzzleAction = "hold";
        button.dataset.drinkUi = "";
        button.setAttribute("aria-label", p.state.reserve === null ? "Hold cake for later" : "Swap held cake");
        button.disabled = p.state.swapped || !ready;
        button.style.cssText = "position:relative;appearance:none;border:0;background:none;opacity:1;color:#fff9ec;padding:0;pointer-events:auto;width:100%;height:" + Math.max(44 / v.scale, Math.min(95, v.height * 0.12)) + "px;font:bold " + Math.max(13, 12 / v.scale) + "px Georgia,serif;cursor:pointer";
        const dish = clarityPicture(1);
        dish.style.cssText = "position:absolute;inset:0;width:100%;height:72%;opacity:1;";
        button.append(dish);
        if (p.state.reserve !== null) {
          const food = cakeGraphic(p.state.reserve);
          food.style.cssText = "position:absolute;left:22%;top:0;width:56%;height:60%;opacity:1";
          button.append(food);
        }
        const text2 = document.createElement("span");
        text2.textContent = p.state.swapped ? "HELD" : p.state.reserve === null ? "HOLD" : "SWAP";
        text2.style.cssText = "position:absolute;left:0;right:0;bottom:0;text-align:center";
        if (tiny) {
          button.style.height = "var(--cake-touch)";
          text2.style.fontSize = 11 / v.scale + "px";
        }
        button.append(text2);
        button.onclick = () => {
          swapPuzzleCake();
          render();
        };
        root.append(button);
      }
      if (p.definition.cookie) {
        const compact = cakeViewport().height * cakeViewport().scale < 420;
        for (const [label, action] of [["Next cookie", "next"], ["Rotate cookie", "rotate"], ["Place cookie", "place"]]) {
          const button = bakeryButton(label, action === "rotate" ? 5 : action === "place" ? 10 : 18, () => {
            puzzleCookieAction(action);
            render();
          }, { iconOnly: compact, caption: action === "rotate" ? "Rotate" : action === "place" ? "Place" : "Cookie " + (p.state.cookieSelected + 1), picture: action === "next" ? puzzlePicture(10 + (p.shape()?.tone ?? 0)) : void 0 });
          button.style.cssText = "pointer-events:auto;flex:1;min-width:var(--cake-touch);min-height:var(--cake-touch);padding:4px";
          root.append(button);
        }
      }
    };
    for (const event of ["cake:stage-changed", "cake:dialog-changed", "cake:viewport-resize", "cake:released"]) window.addEventListener(event, render);
    const timer = setInterval(render, 250);
    window.addEventListener("pagehide", (event) => {
      if (!event.persisted) clearInterval(timer);
    });
    render();
  }

  // projects/tasty-travels/src/editor/CakeBatchPlan.ts
  function cakeBatchPlanPages(run, compact) {
    const p = run.session.puzzle;
    if (!p) return [];
    const state = run.session.snapshot(), pages = [], size = compact ? 1 : 2;
    const text2 = (body, value) => {
      const label = document.createElement("p");
      label.textContent = value;
      label.style.cssText = "margin:0;text-align:center;font:var(--cake-ui-font)/1.15 Georgia,serif";
      body.append(label);
    };
    if (p.definition.cookie) {
      const unused = p.definition.cookie.shapes.filter((shape) => !p.state.cookieUsed.includes(shape.id));
      for (let start = 0; start < unused.length; start += size) {
        const group2 = unused.slice(start, start + size);
        pages.push({ title: "Remaining cookie shapes", render(body) {
          text2(body, "Choose, turn, preview, then Place.");
          for (const shape of group2) {
            const image = cookieShapePicture(shape.cells, shape.tone, compact ? 66 : 105);
            image.style.alignSelf = "center";
            body.append(image);
          }
        } });
      }
      return pages.length ? pages : [{ title: "Cookie tray complete", render(body) {
        text2(body, "Every shape is on the tray.");
      } }];
    }
    const remaining = run.session.stage.orders.slice(state.orderIndex);
    for (let start = 0; start < remaining.length; start += size) {
      const group2 = remaining.slice(start, start + size);
      pages.push({ title: "Current and later orders", render(body) {
        for (const [index, order] of group2.entries()) {
          const at = state.orderIndex + start + index, side = p.definition.zones[at] ?? "any";
          text2(body, (at === state.orderIndex ? "NOW" : "LATER") + " \xB7 " + run.campaign.tiers[order.tier].name + (side === "any" ? "" : " \xB7 " + side + " " + (p.definition.mechanic === "plates" ? "plate" : "side")));
          const row = document.createElement("div");
          row.setAttribute("role", "img");
          row.setAttribute("aria-label", "Order " + (at + 1) + ": two " + run.campaign.tiers[order.tier - 1].name + " cakes make " + run.campaign.tiers[order.tier].name);
          row.style.cssText = "display:flex;align-items:center;justify-content:center;gap:5px;height:" + (compact ? 44 : 68) + "px;flex:none";
          for (const [i, image] of [cakeGraphic(order.tier - 1), clarityPicture(4), cakeGraphic(order.tier - 1), clarityPicture(5), cakeGraphic(order.tier)].entries()) {
            image.style.cssText = "height:100%;width:" + (i === 1 || i === 3 ? 18 : i === 4 ? 65 : 55) + "px;min-width:0";
            row.append(image);
          }
          body.append(row);
        }
      } });
    }
    const stock = [...p.held === null ? [] : [{ tier: p.held, label: "READY" }], ...p.supply.slice(p.state.queue).map((tier, index) => ({ tier, label: "NEXT " + (index + 1) })), ...p.state.extra.map((tier) => ({ tier, label: "RECOVERED" })), ...p.state.reserve === null ? [] : [{ tier: p.state.reserve, label: "HELD" }]], stockSize = compact ? 2 : 4;
    for (let start = 0; start < stock.length; start += stockSize) {
      const group2 = stock.slice(start, start + stockSize);
      pages.push({ title: "Your finite batch", render(body) {
        const grid = document.createElement("div");
        grid.style.cssText = "display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;align-content:center";
        for (const entry of group2) {
          const item = document.createElement("div");
          item.style.cssText = "display:flex;flex-direction:column;align-items:center;gap:3px";
          const image = cakeGraphic(entry.tier);
          image.style.cssText = "width:100%;height:" + (compact ? 40 : 60) + "px";
          item.append(image);
          text2(item, entry.label);
          item.setAttribute("role", "img");
          item.setAttribute("aria-label", entry.label + ": " + run.campaign.tiers[entry.tier].name);
          grid.append(item);
        }
        body.append(grid);
        text2(body, "These cakes do not refill.");
      } });
    }
    return pages.length ? pages : [{ title: "Orders complete", render(body) {
      text2(body, "Finish the remaining tray goal.");
    } }];
  }

  // projects/tasty-travels/src/editor/CakeHoldLesson.ts
  function renderCakeHoldLesson(body, compact) {
    const row = document.createElement("div");
    row.style.cssText = "display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;align-items:center";
    row.setAttribute("role", "img");
    row.setAttribute("aria-label", "After thawing: Hold saves the vanilla cake in the dish and brings the next cocoa cake to the launcher.");
    row.dataset.holdLesson = "";
    for (const [saved, tier, label] of [[true, 0, "Saved vanilla"], [false, 1, "Ready cocoa"]]) {
      const column = document.createElement("div"), picture = document.createElement("div"), caption = document.createElement("p");
      column.style.cssText = "display:flex;flex-direction:column;align-items:center;min-width:0;gap:3px";
      picture.style.cssText = "position:relative;width:100%;height:" + (compact ? 42 : 80) + "px";
      if (saved) {
        const dish = clarityPicture(1);
        dish.style.cssText = "position:absolute;inset:20% 0 0;width:100%;height:80%";
        picture.append(dish);
      }
      const food = cakeGraphic(tier);
      food.style.cssText = "position:absolute;left:20%;top:0;width:60%;height:" + (saved ? "65%" : "100%");
      picture.append(food);
      caption.textContent = label;
      caption.style.cssText = "margin:0;text-align:center;font:var(--cake-ui-font)/1.1 Georgia,serif";
      column.append(picture, caption);
      row.append(column);
    }
    body.append(row);
  }

  // projects/tasty-travels/src/editor/CakeCartPreview.ts
  function cartPreview(equipped) {
    const root = document.createElement("div");
    root.style.cssText = "position:relative;width:100%;aspect-ratio:3/2;flex:none";
    const base = document.createElement("img");
    base.src = "./assets/images/destinations/cart-base-v1.png";
    base.alt = "Bakery cart";
    base.style.cssText = "position:absolute;inset:0;width:100%;height:100%;object-fit:contain";
    root.append(base);
    const placements2 = { awning: "left:20%;top:-3%;width:68%;height:25%", canopy: "left:20%;top:-3%;width:68%;height:25%", lanterns: "left:18%;top:25%;width:64%;height:24%", bunting: "left:15%;top:46%;width:70%;height:18%", bell: "left:66%;top:42%;width:16%;height:16%" };
    for (const item of cakeDecorations.filter((i) => equipped.includes(i.id))) {
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("aria-label", item.id);
      svg.style.cssText = "position:absolute;" + placements2[item.id];
      const source = new Image();
      source.src = "./assets/images/destinations/cart-decorations-v2.png";
      void source.decode().then(() => {
        const windows2 = [[8, 306, 463, 112], [471, 211, 421, 288], [920, 224, 425, 269], [1363, 193, 309, 321], [1688, 306, 474, 112]], [x, y, w, h] = windows2[cakeDecorations.indexOf(item)], id = cakeGraphicId("cart-clip");
        svg.setAttribute("viewBox", [x, y, w, h].join(" "));
        svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
        const defs = document.createElementNS(svg.namespaceURI, "defs"), clip = document.createElementNS(svg.namespaceURI, "clipPath"), rect = document.createElementNS(svg.namespaceURI, "rect"), image = document.createElementNS(svg.namespaceURI, "image");
        clip.setAttribute("id", id);
        for (const [key, value] of Object.entries({ x, y, width: w, height: h })) rect.setAttribute(key, String(value));
        clip.append(rect);
        defs.append(clip);
        image.setAttribute("href", source.src);
        image.setAttribute("width", String(source.naturalWidth));
        image.setAttribute("height", String(source.naturalHeight));
        image.setAttribute("clip-path", "url(#" + id + ")");
        svg.replaceChildren(defs, image);
      }).catch(() => svg.setAttribute("aria-label", item.id + " image unavailable"));
      root.append(svg);
    }
    return root;
  }

  // projects/tasty-travels/src/editor/CakeStoryView.ts
  function renderCakeStory(frame, screen, index, change, open, close) {
    const runtime = cakeRuntime(), profile = runtime.profile.snapshot(), compact = bakeryCompact(), clears = profile.claimed.length;
    const body = frame.body, scenes2 = cakeStoryScenes, button = (label2, action, disabled = false) => bakeryButton(label2, label2 === "Next" ? 18 : 1, () => {
      try {
        action();
      } catch (error) {
        const alert = bakeryText(body, error instanceof Error ? error.message : String(error));
        alert.setAttribute("role", "alert");
      }
    }, { disabled, caption: label2 === "Continue" ? "Let's bake!" : void 0 });
    function bake() {
      const state = runtime.session.snapshot(), next = nextCakeStage(runtime.campaign, runtime.profile.snapshot());
      if (state.mode === "tour" && next?.id === state.stageId && ["playing", "paused"].includes(state.phase)) {
        close();
        return;
      }
      if (next) navigateCake(next.id);
      else open("Story", false);
    }
    function read(scene2) {
      if (!cakeStoryAvailable(scene2, clears)) return;
      runtime.profile.storyMode();
      runtime.profile.storyPage(scene2.id, profile.story.scene === scene2.id ? profile.story.page : 0);
      open("Story scene " + scene2.id);
    }
    function requirement(scene2) {
      const missing = Math.max(0, scene2.requiredClears - clears);
      return missing + " more bakery stamps needed.";
    }
    if (screen === "Story") {
      const chapter2 = runtime.campaign.destinations[Math.max(0, Math.min(index, runtime.campaign.destinations.length - 1))], chapterScenes = scenes2.filter((scene2) => scene2.destination === chapter2.id), readCount = chapterScenes.filter((scene2) => profile.story.seen.includes(scene2.id)).length;
      frame.title.textContent = compact ? chapter2.name : "Our journey";
      const hero = destinationPicture(chapter2.id);
      hero.className = "bakery-hero";
      if (!compact) hero.style.maxHeight = "220px";
      body.append(hero);
      if (!compact) bakeryText(body, chapter2.name + " \xB7 " + chapter2.host);
      bakeryText(body, readCount + " / " + chapterScenes.length + " scenes read");
      const entry = chapterScenes[0], available = cakeStoryAvailable(entry, clears);
      if (!available) bakeryText(body, "Collect the " + runtime.campaign.destinations[chapter2.id - 2].name + " postcard.");
      body.append(button(available ? "Read chapter" : "View locked chapter", () => open("Story chapter " + chapter2.id)));
      bakeryPages(body, chapter2.id - 1, runtime.campaign.destinations.length, change);
      const pending = pendingCakeStory(profile.story, clears);
      frame.footer.append(button(pending ? profile.story.scene ? "Resume story" : "Continue story" : clears === runtime.campaign.stages.length ? "Story complete" : "Continue baking", () => {
        runtime.profile.storyMode();
        if (pending) read(pending);
        else if (clears < runtime.campaign.stages.length) bake();
        else open("Story chapter 5");
      }));
      return;
    }
    if (screen.startsWith("Story chapter ")) {
      const destination2 = Number(screen.slice(14)), chapter2 = runtime.campaign.destinations[destination2 - 1];
      if (!chapter2) throw Error("Unknown story chapter.");
      frame.title.textContent = chapter2.name;
      const chapterScenes = scenes2.filter((scene3) => scene3.destination === destination2), page2 = Math.max(0, Math.min(index, chapterScenes.length - 1)), scene2 = chapterScenes[page2], available = cakeStoryAvailable(scene2, clears), readAlready = profile.story.seen.includes(scene2.id);
      const hero = destinationPicture(destination2);
      hero.className = "bakery-hero";
      if (!compact) hero.style.maxHeight = "220px";
      body.append(hero);
      bakeryText(body, scene2.kind === "arrival" ? "Arrival" : scene2.kind === "midpoint" ? "Helping hands" : "Postcard");
      if (!compact) bakeryText(body, scene2.title);
      bakeryText(body, available ? readAlready ? "Read \xB7 available to revisit" : "Ready to read" : requirement(scene2));
      bakeryPages(body, page2, chapterScenes.length, change);
      frame.footer.append(button(available ? readAlready ? "Read again" : "Read scene" : "Story locked", () => read(scene2), !available));
      return;
    }
    const id = screen.slice(12), scene = scenes2.find((scene2) => scene2.id === id);
    if (!scene || !cakeStoryAvailable(scene, clears)) throw Error("This story is locked.");
    const page = profile.story.scene === id ? profile.story.page : 0, panel = scene.panels[page], chapter = runtime.campaign.destinations[scene.destination - 1];
    frame.title.textContent = compact ? chapter.name : scene.title;
    body.classList.add("bakery-story-body");
    if (!compact && (scene.id === "beach-arrival" || scene.id === "pier-postcard")) {
      const hero = new Image();
      hero.src = "./assets/images/destinations/" + (scene.id === "beach-arrival" ? "story-invitation-v1.png" : "festival-ending-v1.png");
      hero.alt = scene.id === "beach-arrival" ? "Pip finds a cake festival invitation beside the recipe book at his seaside cake cart" : "All four bakery friends share the festival table";
      hero.className = "bakery-story-illustration";
      body.append(hero);
    } else if (!compact && scene.kind !== "postcard" && runtime.campaign.stages[0]?.puzzle) body.append(puzzleStoryPicture(scene.illustrationStage ?? Math.floor(scene.requiredClears / 10) + 1));
    const row = document.createElement("div");
    row.className = "bakery-story-speaker";
    const destination = { Pip: 1, Lulu: 2, Bram: 3, Nia: 4 }[panel.speaker];
    if (destination) {
      const portrait = hostPicture(destination, scene.kind === "postcard");
      portrait.style.cssText += ";width:" + (compact ? 72 : 128) + "px;height:" + (compact ? 72 : 128) + "px;flex:none";
      row.append(portrait);
    }
    const label = document.createElement("p");
    label.textContent = (panel.speaker === "Baker" ? "You" : panel.speaker) + " \xB7 " + (page + 1) + " / " + scene.panels.length;
    row.append(label);
    body.append(row);
    const dialogue = bakeryText(body, panel.text);
    dialogue.className = "bakery-story-dialogue";
    dialogue.dataset.storyDialogue = scene.id;
    dialogue.setAttribute("aria-live", "polite");
    const back = frame.header.querySelector("button");
    if (back) back.onclick = () => {
      try {
        if (page) {
          runtime.profile.storyPage(id, page - 1);
          open(screen, false);
        } else open("Story chapter " + scene.destination, false);
      } catch (error) {
        const p = bakeryText(body, String(error));
        p.setAttribute("role", "alert");
      }
    };
    const wasRead = profile.story.seen.includes(id) || !!profile.story.skipped?.includes(id), last = page === scene.panels.length - 1;
    function continueJourney(read2) {
      if (read2) runtime.profile.finishStory(id);
      else runtime.profile.skipStory(id);
      if (wasRead) {
        open("Story", false);
        return;
      }
      const next = pendingCakeStory(runtime.profile.snapshot().story, clears);
      if (next) {
        runtime.profile.storyPage(next.id, 0);
        open("Story scene " + next.id, false);
      } else if (clears === runtime.campaign.stages.length) open("Story", false);
      else bake();
    }
    frame.footer.append(button(!last ? "Next" : wasRead ? "Back to story" : scene.requiredClears === runtime.campaign.stages.length ? "Finish story" : "Continue", () => {
      if (!last) {
        runtime.profile.storyPage(id, page + 1);
        open(screen, false);
        return;
      }
      continueJourney(true);
    }));
    const skip = bakeryButton("Skip scene", 11, () => {
      try {
        continueJourney(false);
      } catch (error) {
        const p = bakeryText(body, String(error));
        p.setAttribute("role", "alert");
      }
    }, { caption: "Skip", variant: "secondary", iconOnly: compact });
    if (compact) skip.style.cssText = "flex:none;width:var(--cake-touch)";
    frame.footer.append(skip);
  }

  // projects/tasty-travels/src/model/CakeObstaclePlanner.ts
  var pinAspect = 460 / 2132;

  // projects/tasty-travels/src/gameplay/CakeObstacles.ts
  var shared3 = globalThis;
  function currentCakeObstacleBoard() {
    return shared3.cakeObstacleBoard;
  }
  async function prepareCakeObstacleArtwork() {
    if (shared3.cakeObstacleImage) return;
    const image = new Image();
    image.src = "./assets/images/bakery/obstacle-rolling-pin-v1.png";
    await image.decode();
    shared3.cakeObstacleImage = image;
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
        const p = runtime.session.puzzle, constrained = cakeViewport().height * cakeViewport().scale < 650 || !!p && puzzleHoldVisible(p), text2 = constrained ? short : message;
        if (text2 !== lastMessage) {
          lastMessage = text2;
          showCakeHint(text2);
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

  // projects/tasty-travels/src/editor/CakeDecorations.ts
  var ns2 = "http://www.w3.org/2000/svg";
  var windows = { awning: [8, 306, 463, 112], lanterns: [471, 211, 421, 288], bunting: [920, 224, 425, 269], bell: [1363, 193, 309, 321], canopy: [1688, 306, 474, 112] };
  var decorationEffects = { awning: "Striped awning above the bakery counter.", lanterns: "Lemon lanterns beside the bakery counter.", bunting: "Berry bunting on the front-left counter.", bell: "Copper bell on the front-right counter.", canopy: "Star canopy above the counter. Replaces the striped awning." };
  var decorationShortEffects = { awning: "Counter awning", lanterns: "Counter lanterns", bunting: "Front-left bunting", bell: "Front-right bell", canopy: "Counter canopy" };
  function graphic2(id) {
    const [x, y, width, height] = windows[id], svg = document.createElementNS(ns2, "svg"), defs = document.createElementNS(ns2, "defs"), clip = document.createElementNS(ns2, "clipPath"), rect = document.createElementNS(ns2, "rect"), image = document.createElementNS(ns2, "image"), key = cakeGraphicId("bakery-decoration");
    svg.setAttribute("viewBox", [x, y, width, height].join(" "));
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", decorationEffects[id]);
    svg.dataset.decoration = id;
    clip.setAttribute("id", key);
    for (const [name, value] of Object.entries({ x, y, width, height })) rect.setAttribute(name, String(value));
    clip.append(rect);
    defs.append(clip);
    image.setAttribute("href", "./assets/images/destinations/cart-decorations-v2.png");
    image.setAttribute("width", "2172");
    image.setAttribute("height", "724");
    image.setAttribute("clip-path", "url(#" + key + ")");
    svg.append(defs, image);
    return svg;
  }
  function placements() {
    const v = cakeViewport(), board = cakeBoardView(), point = (x, y) => board ? cakeBoardPoint(board.itemParent, x, y) : void 0;
    const roof = point(0, 280) ?? { x: v.width * 0.5, y: v.height * 0.28 }, lights = point(-205, 280) ?? { x: v.width * 0.15, y: v.height * 0.28 }, flags = point(-210, -450) ?? { x: v.width * 0.14, y: v.height * 0.85 }, bell = point(230, -450) ?? { x: v.width * 0.89, y: v.height * 0.85 };
    const item = (id, x, y, width, bottom = false) => {
      const rect = windows[id], height = width * rect[3] / rect[2];
      return { x: Math.max(2, Math.min(v.width - width - 2, x - width / 2)), y: bottom ? y - height : y, width, height };
    };
    const result = { awning: item("awning", roof.x, roof.y, v.width * 0.76, true), canopy: item("canopy", roof.x, roof.y, v.width * 0.76, true), lanterns: item("lanterns", lights.x, lights.y, v.width * 0.25, true), bunting: item("bunting", flags.x, flags.y, v.width * 0.24), bell: item("bell", bell.x, bell.y, v.width * 0.12) };
    const ticket = document.querySelector(".cake-hud-order")?.getBoundingClientRect(), root = cakeViewportRoot().getBoundingClientRect();
    if (ticket) {
      const below = (ticket.bottom - root.top) / v.scale + 4;
      for (const id of ["awning", "canopy", "lanterns"]) result[id].y = Math.min(v.height - result[id].height - 2, Math.max(result[id].y, below));
    }
    return result;
  }
  function layers(root, ids) {
    const v = cakeViewport(), layout = placements();
    root.replaceChildren();
    for (const id of ["awning", "canopy", "lanterns", "bunting", "bell"].filter((id2) => ids.includes(id2))) {
      const p = layout[id], art = graphic2(id);
      art.style.cssText = "position:absolute;pointer-events:none;left:" + p.x / v.width * 100 + "%;top:" + p.y / v.height * 100 + "%;width:" + p.width / v.width * 100 + "%;height:" + p.height / v.height * 100 + "%";
      root.append(art);
    }
  }
  var texture;
  var group;
  var renderSerial = 0;
  async function refreshCakeDecorations() {
    const serial = ++renderSerial, runtime = cakeRuntime(), board = cakeBoardView(), root = document.getElementById("cake-equipped-decorations");
    if (!runtime || !board || !root) return;
    const cc = window.cc, item = board.itemParent;
    if (!item.parent) return;
    texture ??= (async () => {
      const image = new Image();
      image.src = "./assets/images/destinations/cart-decorations-v2.png";
      await image.decode();
      const value = new cc.Texture2D();
      value.initWithElement(image);
      value.handleLoadedTexture();
      return value;
    })().catch((error) => {
      texture = void 0;
      throw error;
    });
    const atlas = await texture;
    if (serial !== renderSerial) return;
    if (!group || group.parent !== item.parent) {
      group?.destroy();
      group = new cc.Node("CakeBakeryDecorations");
      group.parent = item.parent;
      group.zIndex = item.zIndex;
      group.setSiblingIndex(item.getSiblingIndex());
    }
    for (const child of [...group.children]) {
      child.active = false;
      child.parent = null;
      child.destroy();
    }
    const origin = cakeBoardPoint(board.itemParent, 0, 0), px = cakeBoardPoint(board.itemParent, 1, 0), py = cakeBoardPoint(board.itemParent, 0, 1), sx = px.x - origin.x, sy = py.y - origin.y, layout = placements(), ids = runtime.profile.snapshot().equipped;
    for (const id of ["awning", "canopy", "lanterns", "bunting", "bell"].filter((id2) => ids.includes(id2))) {
      const p = layout[id], [x, y, w, h] = windows[id], node = new cc.Node("cake-decor-" + id);
      node.parent = group;
      const sprite2 = node.addComponent(cc.Sprite);
      sprite2.spriteFrame = new cc.SpriteFrame(atlas, cc.rect(x, y, w, h), false, cc.v2(0, 0), cc.size(w, h));
      sprite2.sizeMode = cc.Sprite.SizeMode.CUSTOM;
      node.width = p.width / Math.abs(sx);
      node.height = p.height / Math.abs(sy);
      node.x = (p.x + p.width / 2 - origin.x) / sx + item.x;
      node.y = (p.y + p.height / 2 - origin.y) / sy + item.y;
    }
    root.dataset.rendered = ids.join(",");
    root.dataset.renderer = "native";
    root.replaceChildren();
  }
  function startCakeDecorations() {
    if (document.getElementById("cake-equipped-decorations")) return;
    const root = document.createElement("div");
    root.id = "cake-equipped-decorations";
    root.setAttribute("aria-label", "Equipped bakery decorations");
    root.style.cssText = "position:absolute;inset:0;z-index:10001;pointer-events:none";
    cakeViewportRoot().append(root);
    const apply = () => {
      void refreshCakeDecorations().catch(() => {
        root.dataset.rendered = "";
        root.dataset.error = "Decoration artwork could not load. Reopen Decorate to retry.";
      });
    };
    const ready = () => {
      if (!cakeBoardView()?.itemParent || !window.drinkSkinReady) {
        requestAnimationFrame(ready);
        return;
      }
      apply();
    };
    requestAnimationFrame(ready);
    window.addEventListener("cake:viewport-resize", () => requestAnimationFrame(apply));
    window.addEventListener("cake:decorations-changed", apply);
    window.addEventListener("cake:stage-changed", apply);
  }
  function bakeryDecorationPreview(ids, compact, focusId) {
    const v = cakeViewport(), outer = document.createElement("div"), scene = document.createElement("div"), image = new Image(), overlay = document.createElement("div");
    outer.dataset.bakeryDecorPreview = "";
    outer.style.cssText = "position:relative;overflow:hidden;flex:none;align-self:center;width:100%;height:" + (compact ? "52px" : "200px");
    scene.style.cssText = "position:relative;width:100%;aspect-ratio:" + v.width + "/" + v.height;
    image.src = activeCakeKitchen();
    image.alt = "Your bakery with the selected decoration";
    image.style.cssText = "position:absolute;inset:0;width:100%;height:100%;object-fit:cover";
    overlay.style.cssText = "position:absolute;inset:0";
    scene.append(image, overlay);
    outer.append(scene);
    layers(overlay, ids);
    if (focusId) {
      const p = placements()[focusId];
      if (p) {
        const focus = (p.y + p.height * 0.5) / v.height;
        scene.style.transform = "translateY(-" + Math.max(0, Math.min(80, focus * 100 - (compact ? 8 : 14))) + "%)";
      }
    }
    return outer;
  }

  // projects/tasty-travels/src/editor/CakeMenu.ts
  var puzzlePicture2 = (index) => index === 10 ? cakeGraphic(0) : puzzlePicture(index);
  var engine2 = () => window.cc;
  var itemNames = { awning: "Striped awning", lanterns: "Lemon lanterns", bunting: "Berry bunting", bell: "Copper bell", canopy: "Star canopy" };
  function startCakeMenu() {
    installBakeryUI();
    installCakeControlStyles();
    const trigger = bakeryButton("Bakery menu", 0, () => open(), { caption: "Menu" });
    trigger.dataset.drinkUi = "";
    trigger.classList.add("bakery-game-menu");
    cakeHUDMenuSlot().append(trigger);
    let panel = null, wasPaused = false, unregister, screen = "Pause";
    const history2 = [], pages = {};
    let transitionError;
    let lifeRetry;
    function close(force = false) {
      const runtime = cakeRuntime();
      if (!force && runtime?.lifeBlocked && ["playing", "paused"].includes(runtime.session.phase)) {
        open("Lives", false);
        return;
      }
      unregister?.();
      unregister = void 0;
      panel?.remove();
      panel = null;
      history2.length = 0;
      if (!force) {
        if (!wasPaused) engine2()?.director.resume();
        runtime?.session.resume();
        applyCakeAudioSettings();
      }
      (document.querySelector("[role=dialog]:not([hidden]):not([inert])") ?? document.getElementById("GameCanvas"))?.focus({ preventScroll: true });
    }
    function open(next = "Pause", push = true, focus = true) {
      const previousScreen = screen;
      if (previousScreen === "Lives" && next !== "Lives") lifeRetry = void 0;
      if (panel && push && next !== screen) history2.push(screen);
      screen = next;
      const runtime = cakeRuntime();
      if (!runtime) return;
      if (!panel) {
        wasPaused = engine2()?.director.isPaused() ?? false;
        runtime.session.pause();
        window.dispatchEvent(new Event("cake:save-now"));
        engine2()?.director.pause();
        pauseCakeAudio();
        panel = document.createElement("section");
        panel.dataset.drinkUi = "";
        panel.tabIndex = -1;
        panel.style.outline = "none";
        panel.style.zIndex = "10040";
        panel.setAttribute("role", "dialog");
        panel.setAttribute("aria-modal", "true");
        cakeViewportRoot().append(panel);
        unregister = registerCakeDialog(panel, close);
        if (next !== "Pause" && !history2.length) history2.push("Pause");
      }
      panel.setAttribute("aria-label", screen);
      const compact = bakeryCompact(), profile = runtime.profile.snapshot(), state = runtime.session.snapshot();
      if (screen === "Wardrobe" && previousScreen !== "Wardrobe") pages.Wardrobe = ["classic", "rose", "moon"].indexOf(profile.commerce.skin);
      if (screen === "Story" && !previousScreen.startsWith("Story")) pages.Story = (pendingCakeStory(profile.story, profile.claimed.length)?.destination ?? runtime.session.stage.destination) - 1;
      if (screen === "Story" && previousScreen === "Story scene pier-postcard" && profile.story.seen.includes("pier-postcard")) pages.Story = runtime.campaign.destinations.length - 1;
      const nextStage = nextCakeStage(runtime.campaign, profile);
      if (screen === "Map" && previousScreen !== "Map" && previousScreen !== "Route" && !previousScreen.startsWith("Destination ")) pages.Map = (nextStage?.destination ?? runtime.session.stage.destination) - 1;
      const title = screen === "Pause" ? "Paused" : screen === "Map" ? "Bakeries" : screen === "Cake album" ? "Recipes" : screen === "Decorate cart" ? "Decorate" : screen === "Free Play and Workshop" ? "Workshop" : screen;
      const frame = bakeryFrame(panel, title, screen === "Pause" ? void 0 : () => open(history2.pop() ?? "Pause", false)), body = frame.body;
      const act = (label, icon, run, options = {}) => bakeryButton(label, icon, () => {
        try {
          run();
        } catch (error) {
          message(error instanceof Error ? error.message : String(error));
        }
      }, options);
      function message(value) {
        let p = body.querySelector("[role=status]");
        if (!p) {
          p = document.createElement("p");
          p.setAttribute("role", "status");
          body.append(p);
        }
        p.textContent = value;
      }
      function page(items, size) {
        const count = Math.max(1, Math.ceil(items / size)), index = Math.min(pages[screen] ?? 0, count - 1);
        return { index, count, start: index * size };
      }
      function navigation2(index, count) {
        bakeryPages(body, index, count, (n) => {
          pages[screen] = n;
          open(screen, false);
        });
      }
      function preview(ids) {
        const cart = cartPreview(ids);
        cart.style.width = (compact ? 80 : 220) + "px";
        cart.style.alignSelf = "center";
        body.append(cart);
      }
      if (screen === "Pause") {
        frame.paper.classList.add("bakery-pause");
        const resume = act(runtime.lifeBlocked ? "Lives" : state.phase === "won" || state.phase === "lost" ? "Results" : "Resume", 1, () => runtime.lifeBlocked ? open("Lives") : close(), { completeArt: !runtime.lifeBlocked, picture: runtime.lifeBlocked ? cakeLifeHeart((profile.lives ?? 0) > 0) : void 0 });
        resume.classList.add("bakery-pause-primary");
        body.append(resume);
        const actions2 = [["Puzzle stages", 6, () => open("Puzzle stages")], ["Story book", 7, () => open("Story")], ["How to play", 7, () => open("How to play")], ["Bakeries", 6, () => open("Map")], ["Recipes", 7, () => open("Cake album")], ["Decorate", 8, () => open("Decorate cart")], ["Workshop", 9, () => open("Free Play and Workshop")]];
        actions2.unshift(["Lives", 1, () => open("Lives")]);
        if (runtime.session.puzzle) actions2.unshift(["Batch plan", 7, () => {
          pages["Batch plan"] = 0;
          open("Batch plan");
        }]);
        if (compact) actions2.push(["Settings", 4, () => open("Settings")]);
        if (profile.tour && profile.tour.session.stageId !== state.stageId) actions2.unshift(["Resume saved tour", 1, () => navigateCake(profile.tour.session.stageId, false)]);
        const size = compact ? 1 : 4, pg = page(actions2.length, size), grid = bakeryGrid(body);
        grid.classList.add("bakery-pause-actions");
        for (const [label, icon, run] of actions2.slice(pg.start, pg.start + size)) grid.append(act(label, icon, run, { caption: label === "Resume saved tour" ? "Saved tour" : label, picture: label === "Lives" ? cakeLifeHeart((profile.lives ?? 0) > 0) : void 0 }));
        navigation2(pg.index, pg.count);
        if (!compact) body.append(act("Settings", 4, () => open("Settings"), { variant: "secondary" }));
      } else if (screen === "Lives") {
        const lives = profile.lives ?? 0;
        frame.title.textContent = lives ? "Story lives" : "Out of lives";
        body.append(cakeLifeMeter(lives, compact ? 38 : 54));
        bakeryText(body, lives + " " + (lives === 1 ? "life" : "lives") + " available");
        bakeryText(body, compact ? "A failed batch costs 1 life." : "A failed or restarted Story batch costs one life. Win to keep it.");
        if (lives < 3) body.append(act("Watch ad for 1 life", 1, () => showCakeRewardVideo(() => open("Lives", false), "life")));
        else bakeryText(body, "Your lives are full.");
        if (lives && (runtime.lifeBlocked || lifeRetry)) frame.footer.append(act("Start Story attempt", 1, () => {
          const retry = lifeRetry;
          lifeRetry = void 0;
          if (retry) retry();
          else if (["won", "lost"].includes(runtime.session.phase) || !runtime.session.started) restartCake();
          else navigateCake(runtime.session.stage.id, false);
        }));
        else if (!runtime.lifeBlocked) frame.footer.append(act(state.mode === "workshop" ? "Back to Workshop" : ["won", "lost"].includes(state.phase) ? "Results" : "Resume", 1, () => close(), { variant: "secondary" }));
        if (!lives) frame.footer.append(act("Bakeries", 6, () => open("Map"), { variant: "secondary" }));
      } else if (screen === "Next bakery") {
        frame.title.textContent = "Could not continue";
        message(transitionError?.message ?? "The next bakery could not prepare.");
        body.append(act("Try again", 5, () => transitionError?.retry()));
      } else if (screen === "Puzzle stages") {
        frame.title.textContent = "Our puzzle journey";
        const pg = page(10, compact ? 1 : 2);
        for (let i = pg.start; i < pg.start + (compact ? 1 : 2) && i < 10; i++) {
          const first = runtime.campaign.stages[i * 10];
          if (!first?.puzzle) continue;
          const row = document.createElement("div");
          row.className = "bakery-ticket";
          const icon = puzzlePicture2([10, 0, 1, 2, 5, 6, 3, 4, 11, 8][i]);
          icon.style.cssText = "width:80px;height:80px;flex:none";
          row.append(icon);
          body.append(row);
          body.append(act("Stage " + (i + 1) + " \xB7 " + puzzleStageNames[i], 6, () => open("Puzzle stage " + (i + 1)), { caption: "Stage " + (i + 1) + " \xB7 " + puzzleStageNames[i] }));
          bakeryText(body, "Levels " + (i * 10 + 1) + "\u2013" + (i + 1) * 10 + (runtime.profile.unlocked(first.id) ? "" : " \xB7 finish the previous stage"));
        }
        navigation2(pg.index, pg.count);
      } else if (screen.startsWith("Puzzle stage ")) {
        const stage = Number(screen.slice(13));
        frame.title.textContent = "Stage " + stage + " \xB7 " + puzzleStageNames[stage - 1];
        const levels = runtime.campaign.stages.filter((level) => level.puzzle?.stage === stage), pg = page(levels.length, compact ? 4 : 10), grid = bakeryGrid(body);
        for (const level of levels.slice(pg.start, pg.start + (compact ? 4 : 10))) {
          const openLevel = runtime.profile.unlocked(level.id), done = !!profile.progress[level.id], number = level.puzzle.level;
          const button = act("Level " + number + (done ? " \xB7 completed" : openLevel ? " \xB7 bake" : " \xB7 locked"), openLevel ? 1 : 12, () => openLevel ? navigateCake(level.id) : open("Locked " + level.id), { caption: String(number) + (done ? " \xB7 Done" : openLevel ? " \xB7 Bake" : " \xB7 Locked"), picture: openLevel ? cakeGraphic(level.orders[0].tier) : cakeUIIcon(12) });
          button.dataset.stage = level.id;
          grid.append(button);
        }
        navigation2(pg.index, pg.count);
      } else if (screen === "Batch plan" && runtime.session.puzzle) {
        const sections = cakeBatchPlanPages(runtime, compact), pg = page(sections.length, 1), section = sections[pg.index];
        frame.title.textContent = section?.title ?? "Your batch";
        section?.render(body);
        navigation2(pg.index, pg.count);
      } else if (screen === "How to play" && runtime.session.puzzle) {
        const p = runtime.session.puzzle, cookies = p.definition.cookie, batch = [...p.held === null ? [] : [p.held], ...p.supply.slice(p.state.queue), ...p.state.extra, ...p.state.reserve === null ? [] : [p.state.reserve]], size = compact ? 4 : 6, items = cookies ? cookies.shapes.length : batch.length, sections = Math.max(1, Math.ceil(items / size)), pg = page(sections + 2, 1);
        frame.title.textContent = pg.index === 0 ? p.definition.name : pg.index === sections + 1 ? "Controls" : cookies ? "Cookie shapes" : "Your remaining batch";
        if (pg.index === 0) {
          if (p.definition.level === 9) {
            frame.title.textContent = "Learn HOLD";
            renderCakeHoldLesson(body, compact);
            bakeryText(body, compact ? "Thaw first. HOLD vanilla next." : "Match vanilla beside the ice. Then HOLD the next vanilla so cocoa can make the lemon. Your held vanilla returns for the last order.");
          } else {
            const picture = puzzlePicture2([10, 0, 1, 2, 5, 6, 3, 4, 11, 8][p.definition.stage - 1]);
            picture.style.cssText = "width:100%;height:" + (compact ? 60 : 140) + "px;object-fit:contain";
            body.append(picture);
            bakeryText(body, p.definition.hint);
          }
          if ((p.definition.level !== 9 || !compact) && puzzleGoalText()) bakeryText(body, puzzleGoalText());
        } else if (pg.index === sections + 1) {
          bakeryText(body, cookies ? "Tap a tray space to preview. Rotate the shape, then press Place." : (compact ? "Drag from the cake. Release along the line." : "Drag from the waiting cake toward a partner. Release along the line. Tap a lane for a straight shot.") + (puzzleHoldVisible(p) ? " HOLD saves one cake for later." : ""));
          if (!compact) bakeryText(body, cookies ? "Arrow keys move the preview. Q rotates, Z changes shape, Space places." : "Arrow keys choose a launch lane. Space launches. Wait for the cakes to settle.");
        } else {
          const grid = document.createElement("div");
          grid.style.cssText = "display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;justify-items:center;align-content:center;min-height:0";
          const start = (pg.index - 1) * size;
          if (cookies) {
            for (const shape of cookies.shapes.slice(start, start + size)) grid.append(cookieShapePicture(shape.cells, shape.tone, compact ? 80 : 100));
          } else for (const tier of batch.slice(start, start + size)) {
            const image = cakeGraphic(tier);
            image.style.cssText = "width:100%;height:" + (compact ? 40 : 65) + "px";
            grid.append(image);
          }
          body.append(grid);
        }
        navigation2(pg.index, pg.count);
        if (!cookies) frame.footer.append(act(state.phase === "won" || state.phase === "lost" ? "Replay with guide" : "Show guide", 1, () => {
          if (state.phase === "won" || state.phase === "lost") {
            sessionStorage.setItem("new01.cake.guide", "1");
            restartCake();
          } else {
            close();
            showCakeTutorial(true);
          }
        }));
        frame.footer.append(act("Resume", 1, close, { variant: "secondary" }));
      } else if (screen === "How to play") {
        const pg = page(5, 1), held = runtime.session.heldTier, target = runtime.session.stage.orders[state.orderIndex]?.tier ?? runtime.session.stage.orders[0].tier, rows = [[held], [held, held, Math.min(9, held + 1)], [target], [runtime.session.nextTier], []], headings = ["Launch from below", "Matching cakes merge", "Serve the pictured cake", "Preview and safe space", "Rolling-pin obstacles"], copy = ["Aim the waiting cake at the bottom. Hold and slide on the tray, then release to launch upward.", "Only identical cakes merge when they touch. Different sizes do not merge.", "Merge into the BAKE THIS cake. It serves itself. You do not drag it to the ticket.", "NEXT CAKE is the next launch. Then bake is the following order. Keep landed cakes above the dashed line.", "Equipment takes space at the tray edges. Use the clear lane shown below the tray. Stopped cakes can still merge; equipment never merges or earns coins."], short = ["Aim the bottom cake. Release to launch UP.", "Matching cakes touch and merge.", "Make BAKE THIS by merging. It serves itself.", "Keep landed cakes above the dashed line.", "Use the clear lane. Stopped cakes can still merge."];
        frame.title.textContent = headings[pg.index];
        const row = document.createElement("div");
        row.className = "bakery-cake-row";
        for (const tier of rows[pg.index]) row.append(cakeGraphic(tier));
        if (pg.index === 4) {
          const pin = new Image();
          pin.src = "./assets/images/bakery/obstacle-rolling-pin-v1.png";
          pin.alt = "Solid wooden rolling pin";
          pin.style.cssText = "width:100%;height:" + (compact ? 38 : 100) + "px;object-fit:contain";
          row.append(pin);
        }
        body.append(row);
        bakeryText(body, compact ? short[pg.index] : copy[pg.index]);
        if (!compact && pg.index === 3) bakeryText(body, "The waiting cake starts below the line. That is normal. Arrow keys aim; Space launches.");
        navigation2(pg.index, pg.count);
        frame.footer.append(act(state.phase === "won" || state.phase === "lost" ? "Replay with guide" : "Show guide", 1, () => {
          if (state.phase === "won" || state.phase === "lost") {
            sessionStorage.setItem("new01.cake.guide", "1");
            restartCake();
          } else {
            close();
            showCakeTutorial(true);
          }
        }));
      } else if (screen === "Story" || screen.startsWith("Story ")) {
        renderCakeStory(frame, screen, pages[screen] ?? 0, (index) => {
          pages[screen] = index;
          open(screen, false);
        }, open, close);
      } else if (screen === "Map") {
        const pg = page(runtime.campaign.destinations.length, 1), destination = runtime.campaign.destinations[pg.index], picture = destinationPicture(destination.id);
        picture.className = "bakery-hero";
        picture.style.objectPosition = "50% 15%";
        if (!compact) {
          body.append(picture);
          bakeryText(body, destination.name);
        } else frame.title.textContent = destination.name;
        if (!compact) {
          const row = document.createElement("div");
          row.style.cssText = "display:flex;align-items:center;justify-content:center;gap:12px;height:72px;flex:none";
          const host6 = hostPicture(destination.id);
          host6.style.cssText = "width:72px;height:72px;flex:none";
          const cart = cartPreview(profile.equipped);
          cart.dataset.equippedCart = "";
          cart.style.width = "108px";
          row.append(host6, cart);
          body.append(row);
          bakeryText(body, destination.story);
        }
        const stages = runtime.campaign.stages.filter((s) => s.destination === destination.id), done = stages.filter((s) => profile.progress[s.id]).length;
        bakeryText(body, done + " / " + stages.length + " stamps");
        const available = stages.some((s) => runtime.profile.unlocked(s.id));
        if (!available) bakeryText(body, destinationRequirement(runtime.campaign, profile, destination.id));
        else if (nextStage?.destination === destination.id && !compact) bakeryText(body, "Your next bakery");
        if (compact && available) {
          const cart = cartPreview(profile.equipped);
          cart.dataset.equippedCart = "";
          cart.style.cssText += ";width:72px;align-self:center";
          body.append(cart);
        }
        body.append(act("Choose orders at " + destination.name, available ? 1 : 12, () => open("Destination " + destination.id), { caption: available ? "Choose orders" : "View locked orders" }));
        navigation2(pg.index, pg.count);
        frame.header.append(act("Route overview", 6, () => open("Route"), { iconOnly: true }));
      } else if (screen === "Route") {
        frame.title.textContent = "Bakery route";
        const grid = bakeryGrid(body);
        grid.style.gridAutoRows = "minmax(var(--cake-touch),1fr)";
        for (const destination of runtime.campaign.destinations) {
          const picture = destinationPicture(destination.id);
          picture.style.cssText = "width:64px;height:38px;object-fit:cover;flex:none";
          const button = act(destination.name, 6, () => {
            pages.Map = destination.id - 1;
            if (history2.at(-1) === "Map") history2.pop();
            open("Map", false);
          }, { picture, caption: compact ? String(profile.postcards.includes(destination.id) ? "Postcard" : destination.id === nextStage?.destination ? "Next" : "Visit") : destination.name });
          button.dataset.destination = String(destination.id);
          if (destination.id === nextStage?.destination) button.setAttribute("aria-current", "location");
          grid.append(button);
        }
      } else if (screen.startsWith("Destination ")) {
        const id = Number(screen.slice(12)), destination = runtime.campaign.destinations[id - 1];
        frame.title.textContent = destination.name;
        const stages = runtime.campaign.stages.filter((s) => s.destination === id), size = compact ? 4 : 10, pg = page(stages.length, size), grid = bakeryGrid(body);
        for (const stage of stages.slice(pg.start, pg.start + size)) {
          const done = profile.progress[stage.id], access = serviceRequirement(runtime.campaign, profile, stage.id), isNext = nextStage?.id === stage.id, label = (done ? done.gold ? "Gold stamp" : "Filled stamp" : !access.open ? "Locked order" : isNext ? "Bake next" : "Serve") + " \xB7 " + stage.orders.map((o) => runtime.campaign.tiers[o.tier].name).join(", ");
          const button = act(label, done ? done.gold ? 14 : 13 : !access.open ? 12 : 1, () => access.open ? navigateCake(stage.id) : open("Locked " + stage.id), { picture: done ? cakeUIIcon(done.gold ? 14 : 13) : !access.open ? cakeUIIcon(12) : cakeGraphic(stage.orders[0].tier), caption: done ? done.gold ? "Gold" : "Done" : !access.open ? "Locked" : isNext ? "Bake next" : "Serve" });
          button.dataset.stage = stage.id;
          button.dataset.state = done ? "cleared" : !access.open ? "locked" : isNext ? "next" : "open";
          if (isNext) button.setAttribute("aria-current", "step");
          grid.append(button);
        }
        navigation2(pg.index, pg.count);
      } else if (screen.startsWith("Locked ")) {
        const stage = runtime.campaign.stages.find((stage2) => stage2.id === screen.slice(7));
        if (!stage) throw Error("Unknown order.");
        frame.title.textContent = "Order locked";
        const requirement = serviceRequirement(runtime.campaign, profile, stage.id), row = document.createElement("div");
        row.className = "bakery-cake-row";
        row.append(cakeUIIcon(12), ...stage.orders.map((order) => cakeGraphic(order.tier)));
        body.append(row);
        const reason = bakeryText(body, compact ? "Finish the pictured preceding order." : requirement.text);
        reason.setAttribute("aria-label", requirement.text);
        if (stage.destination > 1 && !compact) bakeryText(body, destinationRequirement(runtime.campaign, profile, stage.destination));
        if (requirement.previous) {
          const before = document.createElement("div");
          before.className = "bakery-cake-row";
          for (const order of requirement.previous.orders) before.append(cakeGraphic(order.tier));
          body.append(before);
        }
        body.append(act("Bake next open order", 1, () => navigateCake(nextStage?.id ?? runtime.campaign.stages[0].id), { caption: "Bake next" }));
        frame.footer.append(act("Locked order unavailable", 12, () => navigateCake(stage.id), { disabled: !requirement.open, caption: "Locked" }));
      } else if (screen === "Cake album") {
        frame.header.append(act("Best runs", 14, () => open("Best runs"), { iconOnly: true }));
        const panorama = postcardPanorama(profile.postcards);
        panorama.style.maxHeight = (compact ? 40 : 90) + "px";
        body.append(panorama);
        const discovered = /* @__PURE__ */ new Set([...profile.discovered, ...state.discovered]), size = compact ? 2 : 6, pg = page(10, size), grid = bakeryGrid(body);
        grid.classList.add("bakery-album-grid");
        for (const tier of runtime.campaign.tiers.slice(pg.start, pg.start + size)) grid.append(act(discovered.has(tier.tier) ? tier.name : "Not baked yet", 12, () => open("Recipe " + tier.tier), { disabled: !discovered.has(tier.tier), picture: discovered.has(tier.tier) ? cakeGraphic(tier.tier) : cakeUIIcon(12), caption: discovered.has(tier.tier) ? tier.name : "Not baked yet" }));
        navigation2(pg.index, pg.count);
      } else if (screen === "Best runs") {
        const stages = runtime.campaign.stages.filter((stage) => profile.progress[stage.id]);
        const size = compact ? 2 : 6, pg = page(stages.length, size), grid = bakeryGrid(body);
        frame.title.textContent = "Best runs";
        grid.style.gridAutoRows = "minmax(var(--cake-touch),1fr)";
        if (!stages.length) bakeryText(body, "Clear an order to earn your first stamp.");
        for (const stage of stages.slice(pg.start, pg.start + size)) {
          const best = profile.progress[stage.id], row = document.createElement("div");
          row.className = "bakery-ticket";
          row.setAttribute("role", "group");
          row.style.cssText = "flex-direction:column;gap:2px;text-align:center;font-size:var(--cake-ui-font)";
          const pictures = document.createElement("div");
          pictures.style.cssText = "display:flex;align-items:center;justify-content:center;gap:4px";
          const currentRecipe = best.recipeRevision === runtime.campaign.revision, cake = cakeGraphic(stage.orders[0].tier), stamp = cakeUIIcon((currentRecipe ? best.recipeGold : best.gold) ? 14 : 13);
          cake.style.cssText = stamp.style.cssText = "width:32px;height:32px";
          pictures.append(cake, stamp);
          const text2 = document.createElement("span");
          text2.textContent = currentRecipe ? "Best " + best.bestDrops + " launches \xB7 Gold \u2264 " + stage.goldDrops : compact ? "New recipe \xB7 Set a best" : "Previous recipe: " + best.bestDrops + " launches \xB7 Set a new best";
          row.setAttribute("aria-label", runtime.campaign.destinations[stage.destination - 1].name + ": " + stage.orders.map((order) => runtime.campaign.tiers[order.tier].name).join(", ") + ". " + text2.textContent);
          row.append(pictures, text2);
          grid.append(row);
        }
        navigation2(pg.index, pg.count);
      } else if (screen.startsWith("Recipe ")) {
        const tier = Number(screen.slice(7)), cake = runtime.campaign.tiers[tier];
        frame.title.textContent = cake.name;
        const art = cakeGraphic(tier);
        art.style.cssText = "width:100%;height:" + (compact ? 64 : 150) + "px;flex:none;align-self:center";
        body.append(art);
        if (tier > 0) {
          const parentName = runtime.campaign.tiers[tier - 1].name;
          const description = bakeryText(body, compact ? "Two matching parents" : "Two " + parentName + " make this cake");
          description.setAttribute("aria-label", "Two " + parentName + " make this cake");
          const row = document.createElement("div");
          row.className = "bakery-cake-row";
          row.append(cakeGraphic(tier - 1), cakeGraphic(tier - 1));
          body.append(row);
        } else bakeryText(body, "The first cake in the recipe.");
        bakeryText(body, tier < 9 ? compact ? "Next form" : "Two make " + runtime.campaign.tiers[tier + 1].name : "The final cake.");
        if (tier < 9) {
          const next2 = cakeGraphic(tier + 1);
          next2.style.cssText = "width:100%;height:" + (compact ? 32 : 64) + "px;flex:none";
          next2.removeAttribute("aria-hidden");
          next2.setAttribute("role", "img");
          next2.setAttribute("aria-label", "Next form: " + runtime.campaign.tiers[tier + 1].name);
          body.append(next2);
        }
      } else if (screen === "Decorate cart") {
        const pg = page(cakeDecorations.length, 1), item = cakeDecorations[pg.index], selected = profile.equipped.filter((id) => cakeDecorations.find((i) => i.id === id).slot !== item.slot);
        selected.push(item.id);
        body.append(bakeryDecorationPreview(selected, compact, item.id));
        if (compact) frame.title.textContent = profile.wallet + " coins";
        else {
          bakeryText(body, profile.wallet + " coins");
          bakeryText(body, decorationEffects[item.id]);
        }
        const owned = profile.owned.includes(item.id), hasPostcard = profile.postcards.includes(item.destination);
        bakeryText(body, owned ? profile.equipped.includes(item.id) ? "Equipped" : "Owned" : !hasPostcard ? "Needs " + runtime.campaign.destinations[item.destination - 1].name + " postcard" : profile.wallet < item.price ? item.price - profile.wallet + " more coins needed" : "Ready to buy");
        body.append(act(itemNames[item.id] + " \xB7 " + (owned ? "Owned" : item.price + " coins"), 8, () => open("Item " + item.id), { caption: itemNames[item.id] + " \xB7 " + (owned ? "Owned" : item.price + " coins") }));
        navigation2(pg.index, pg.count);
        frame.header.append(act("Boutique", 8, () => open("Boutique"), { iconOnly: true }));
      } else if (screen.startsWith("Item ")) {
        const item = cakeDecorations.find((i) => i.id === screen.slice(5));
        if (!item) throw Error("Unknown decoration.");
        frame.title.textContent = itemNames[item.id];
        const selected = profile.equipped.filter((id) => cakeDecorations.find((i) => i.id === id).slot !== item.slot);
        selected.push(item.id);
        body.append(bakeryDecorationPreview(selected, compact, item.id));
        const effect = bakeryText(body, compact ? decorationShortEffects[item.id] : decorationEffects[item.id]);
        effect.setAttribute("aria-label", decorationEffects[item.id]);
        const owned = profile.owned.includes(item.id), unlocked = profile.postcards.includes(item.destination);
        if (compact) {
          const reason = bakeryText(body, profile.equipped.includes(item.id) ? "Equipped \xB7 " + item.price : !unlocked ? runtime.campaign.destinations[item.destination - 1].name + " postcard" : !owned && profile.wallet < item.price ? item.price - profile.wallet + " coins needed" : owned ? "Not equipped" : item.price + " coins");
          reason.setAttribute("aria-label", profile.wallet + " coins available. " + item.price + " price. " + (!unlocked ? "Collect the " + runtime.campaign.destinations[item.destination - 1].name + " postcard. " : "") + (!owned && profile.wallet < item.price ? item.price - profile.wallet + " more coins needed." : ""));
        } else {
          bakeryText(body, profile.equipped.includes(item.id) ? "Equipped in your bakery" : "Preview \xB7 not equipped");
          bakeryText(body, profile.wallet + " coins \xB7 " + item.price + " price");
          if (!owned && !unlocked) bakeryText(body, "Collect the " + runtime.campaign.destinations[item.destination - 1].name + " postcard.");
          if (!owned && profile.wallet < item.price) bakeryText(body, item.price - profile.wallet + " more coins needed.");
          if (item.slot === "roof" && !owned) bakeryText(body, "Replaces the equipped roof. Both owned roofs remain yours.");
        }
        body.append(act(owned ? profile.equipped.includes(item.id) ? "Remove" : "Equip" : "Buy", 10, () => {
          if (owned) runtime.profile.equip(item.id);
          else runtime.profile.buy(item.id);
          void refreshCakeDecorations().then(() => open(screen, false)).catch((error) => {
            bakeryText(body, "Could not display decoration. " + String(error)).setAttribute("role", "alert");
          });
        }, { disabled: !owned && (!unlocked || profile.wallet < item.price) }));
      } else if (screen === "Boutique" || screen === "Wardrobe") {
        renderCakeShop(frame, screen, (next2, index) => {
          if (index !== void 0) pages[next2] = index;
          open(next2);
        }, pages[screen] ?? 0, (index) => {
          pages[screen] = index;
          open(screen, false);
        }, () => {
          if (state.phase === "won" || state.phase === "lost") restartCake();
          else close();
        });
      } else if (screen === "Settings") {
        const settings = document.createElement("div");
        settings.className = "bakery-body bakery-settings";
        body.append(settings);
        const labels = { music: "Music", effects: "Sound effects", reducedMotion: "Calm motion" };
        for (const key of ["music", "effects", "reducedMotion"]) settings.append(act(labels[key] + " \xB7 " + (profile.settings[key] ? "On" : "Off"), key === "music" ? 2 : key === "effects" ? 3 : 16, () => {
          runtime.profile.settings({ [key]: !profile.settings[key] });
          applyCakeAudioSettings();
          open(screen, false);
        }, { pressed: profile.settings[key] }));
        settings.append(act("Reset tour", 5, () => confirmCakeAction("Reset tour progress and coins? Lives stay; a started batch costs one life. Workshop boards stay.", () => {
          runtime.profile.resetConfirmed(runtime.session.snapshot());
          runtime.checkpointSuperseded = true;
          navigateCake(runtime.campaign.stages[0].id);
        })));
      } else if (screen === "Free Play and Workshop") {
        const repository = window.drinkRepository, boards = repository?.all() ?? [], size = compact ? 1 : 3, pg = page(boards.length, size);
        for (const board of boards.slice(pg.start, pg.start + size)) {
          const name = board.name ?? (board.id === "seaside-original" ? "Original board" : "Two-order practice");
          body.append(act(name, 7, () => {
            repository.select(board.id);
            sessionStorage.setItem("new01.cake.mode", "workshop");
            location.reload();
          }));
        }
        body.append(act("Create a board", 9, () => {
          close();
          window.drinkCreator?.open();
        }));
        navigation2(pg.index, pg.count);
      }
      if (runtime.profile.notice) {
        const notice = runtime.profile.notice, changedBoard = notice.includes("older content") || notice.includes("board changed");
        frame.title.textContent = "Save needs attention";
        body.replaceChildren();
        message(changedBoard ? "This board has a new recipe. Your rewards are safe." : notice.split(". ")[0] + ".");
        body.append(act(changedBoard ? "Start board fresh" : "Retry save", 5, () => {
          if (changedBoard) {
            runtime.profile.notice = null;
            restartCake();
          } else {
            window.dispatchEvent(new Event("cake:save-now"));
            open(screen, false);
          }
        }));
        if (!changedBoard) body.append(act("Reset tour", 5, () => confirmCakeAction("Reset tour progress and coins? Lives stay; a started batch costs one life. Workshop boards stay.", () => {
          runtime.profile.resetConfirmed(runtime.session.snapshot());
          runtime.checkpointSuperseded = true;
          navigateCake(runtime.campaign.stages[0].id);
        })));
      }
      if (screen === "Pause" && !runtime.profile.notice && !runtime.lifeBlocked) frame.footer.append(act("Restart", 5, () => confirmCakeAction(state.mode === "tour" && cakeAttemptStarted(state) && ["playing", "paused"].includes(state.phase) ? "Restart this started batch? It costs one life." : "Restart this attempt?", restartCake), { variant: "secondary" }));
      else if (screen.startsWith("Item ") && profile.owned.includes(screen.slice(5))) frame.footer.append(act(state.phase === "won" || state.phase === "lost" ? "Bake again" : "View in bakery", 1, () => {
        if (state.phase === "won" || state.phase === "lost") restartCake();
        else void refreshCakeDecorations().then(() => close()).catch((error) => {
          bakeryText(body, "Could not display decoration. " + String(error)).setAttribute("role", "alert");
        });
      }));
      else if (screen !== "Pause" && screen !== "Lives" && screen !== "How to play" && screen !== "Boutique" && screen !== "Wardrobe" && !screen.startsWith("Story")) frame.footer.append(act(runtime.lifeBlocked ? "Lives" : state.phase === "won" || state.phase === "lost" ? "Results" : "Resume", 1, () => runtime.lifeBlocked ? open("Lives") : close()));
      if (focus) panel.focus({ preventScroll: true });
    }
    window.addEventListener("cake:open-map", () => open("Map"));
    window.addEventListener("cake:open-album", () => open("Cake album"));
    window.addEventListener("cake:resume-needed", () => {
      wasPaused = false;
      const runtime = cakeRuntime(), profile = runtime?.profile.snapshot();
      if (runtime?.lifeBlocked) open("Lives");
      else if (runtime?.session.snapshot().mode === "tour" && profile?.story.enabled && !profile.progress[runtime.session.stage.id] && pendingCakeStory(profile.story, profile.claimed.length)) openPendingStory();
      else open();
      wasPaused = false;
    });
    const openPendingStory = () => {
      const runtime = cakeRuntime();
      if (!runtime) return;
      const profile = runtime.profile.snapshot(), scene = pendingCakeStory(profile.story, profile.claimed.length);
      if (scene) {
        try {
          runtime.profile.storyPage(scene.id, profile.story.scene === scene.id ? profile.story.page : 0);
          open("Story scene " + scene.id);
        } catch {
          open("Story");
        }
      } else open("Story");
    };
    window.addEventListener("cake:open-story", openPendingStory);
    window.addEventListener("cake:out-of-lives", (event) => {
      lifeRetry = event.detail.retry;
      open("Lives");
    });
    window.addEventListener("cake:request-restart", () => {
      const r = cakeRuntime();
      if (!r) return;
      open("Pause");
      confirmCakeAction(r.session.mode === "tour" && r.session.started ? "Restart this started batch? It costs one life." : "Restart this attempt?", restartCake);
    });
    window.addEventListener("cake:stage-changing", () => {
      if (panel) close(true);
    });
    window.addEventListener("cake:stage-changed", () => requestAnimationFrame(() => {
      const runtime = cakeRuntime(), profile = runtime?.profile.snapshot();
      if (runtime?.profile.notice) {
        open("Saved progress");
        return;
      }
      if (runtime?.lifeBlocked && ["playing", "paused"].includes(runtime.session.phase)) {
        open("Lives");
        return;
      }
      if (runtime?.session.snapshot().mode === "tour" && profile && !profile.progress[runtime.session.stage.id] && pendingCakeStory(profile.story, profile.claimed.length) && !document.querySelector("[role=dialog]:not([hidden])")) openPendingStory();
    }));
    window.addEventListener("cake:transition-failed", (event) => {
      transitionError = event.detail;
      open("Next bakery");
    });
    window.addEventListener("cake:viewport-resize", () => {
      if (panel) open(screen, false, false);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !panel && !document.querySelector("[role=dialog]:not([hidden])") && !(event.target instanceof HTMLElement && event.target.closest("input,textarea,select"))) {
        event.preventDefault();
        open();
      }
    });
    if (cakeRuntime()?.profile.notice) {
      const recover = () => {
        if (engine2()) open("Saved progress");
        else requestAnimationFrame(recover);
      };
      requestAnimationFrame(recover);
    }
    if (cakeRuntime()?.lifeBlocked && ["playing", "paused"].includes(cakeRuntime().session.phase) && !cakeRuntime()?.profile.notice) {
      const ready = () => {
        if (!engine2()) {
          requestAnimationFrame(ready);
          return;
        }
        open("Lives");
        document.documentElement.dataset.cakeStoryReady = "true";
      };
      requestAnimationFrame(ready);
      return;
    }
    const story = cakeRuntime()?.profile.snapshot();
    if (story?.story.enabled && !cakeRuntime()?.profile.notice && cakeRuntime()?.session.snapshot().mode === "tour" && !story.progress[cakeRuntime().session.stage.id] && pendingCakeStory(story.story, story.claimed.length)) {
      const ready = () => {
        if (!window.drinkSkinReady) {
          requestAnimationFrame(ready);
          return;
        }
        if (!document.querySelector("[role=dialog]:not([hidden])")) openPendingStory();
        document.documentElement.dataset.cakeStoryReady = "true";
      };
      requestAnimationFrame(ready);
    } else document.documentElement.dataset.cakeStoryReady = "true";
  }

  // projects/tasty-travels/src/editor/CakeDebugURL.ts
  var host5 = globalThis;
  function cakeDebugEnabled(search) {
    const flag = new URLSearchParams(search).get("debug");
    return flag === "1" || flag === "true" || flag === "full";
  }
  function readCakeDebugState() {
    const runtime = cakeRuntime();
    if (!runtime) return null;
    const state = runtime.session.snapshot(), stage = runtime.session.stage, campaign = runtime.campaign, profile = runtime.profile.snapshot();
    const index = campaign.stages.findIndex((value) => value.id === stage.id), scene = host5.cc?.director.getScene(), game = scene?.getChildByName("Canvas")?.getComponent("GameScript");
    const dialogs2 = [...document.querySelectorAll('[role="dialog"]')].filter((node) => !node.hidden && !node.inert && node.getAttribute("aria-hidden") !== "true" && getComputedStyle(node).display !== "none" && getComputedStyle(node).visibility !== "hidden").sort((a, b) => (Number(getComputedStyle(a).zIndex) || 0) - (Number(getComputedStyle(b).zIndex) || 0));
    const top = dialogs2.at(-1), storyScene = top?.querySelector("[data-story-dialogue]")?.dataset.storyDialogue ?? null;
    const story = storyScene ? cakeStoryScenes.find((value) => value.id === storyScene) : void 0;
    const tutorial = document.getElementById("cake-teaching"), splash = document.getElementById("splash");
    const loading = !game || !!splash && getComputedStyle(splash).display !== "none" && getComputedStyle(splash).visibility !== "hidden";
    const screen = storyScene ? "Story" : top?.getAttribute("aria-label") ?? (loading ? "Loading" : tutorial && !tutorial.hidden && getComputedStyle(tutorial).display !== "none" ? "Gameplay (tutorial)" : "Gameplay");
    return {
      level: state.mode === "tour" && index >= 0 ? stage.puzzle?.level ?? index + 1 : null,
      totalLevels: campaign.stages.length,
      bakery: stage.destination,
      totalBakeries: campaign.destinations.length,
      bakeryName: campaign.destinations[stage.destination - 1].name,
      stageId: stage.id,
      stageName: stage.puzzle?.name ?? host5.drinkRepository?.all().find((value) => value.id === stage.id)?.name ?? stage.id,
      engineScene: scene?.name ?? "loading",
      mode: state.mode,
      phase: state.phase,
      screen,
      puzzleStage: stage.puzzle?.stage ?? null,
      withinStage: stage.puzzle?.withinStage ?? null,
      mechanic: stage.puzzle?.mechanic ?? null,
      storyScene,
      storyPage: story ? profile.story.page + 1 : null,
      storyPages: story?.panels.length ?? null,
      ticket: state.orderIndex < stage.orders.length ? state.orderIndex + 1 : null,
      tickets: stage.orders.length,
      targetTier: stage.orders[state.orderIndex]?.tier ?? null,
      heldTier: game?.tool ? runtime.session.heldTier : null,
      queuedTier: runtime.session.heldTier,
      nextTier: host5.cakeHUDState?.nextTier ?? runtime.session.nextTier,
      drops: state.drops,
      score: state.score,
      goldTarget: state.mode === "tour" ? stage.goldDrops : null,
      wallet: profile.wallet,
      lives: profile.lives ?? 0,
      placedCakes: game ? game.itemParent.children.filter((node) => node !== game.tool && node.active && !node.cakeBusy && node.cakeId !== void 0).length : null,
      equipment: host5.cakeObstacleBoard?.obstacles.length ?? 0,
      lane: host5.cakeObstacleBoard?.lane ?? "none",
      seed: state.obstacleSeed ?? null,
      revision: campaign.revision
    };
  }
  function startCakeDebugURL() {
    if (!cakeDebugEnabled(location.search)) return;
    const slug = (value) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const refresh = () => {
      if (!cakeDebugEnabled(location.search)) {
        delete host5.cakeDebugState;
        return;
      }
      const state = readCakeDebugState();
      if (!state) return;
      host5.cakeDebugState = state;
      const url = new URL(location.href), fields = {
        level: state.level === null ? null : String(state.level),
        bakery: String(state.bakery),
        stage: state.puzzleStage === null ? state.stageId : String(state.puzzleStage),
        board: state.puzzleStage === null ? null : state.stageId,
        puzzle: state.mechanic,
        mode: state.mode,
        screen: slug(state.screen),
        phase: state.phase,
        ticket: state.ticket === null ? null : String(state.ticket),
        lives: String(state.lives),
        story: state.storyScene,
        page: state.storyPage === null ? null : String(state.storyPage)
      };
      for (const [key, value] of Object.entries(fields)) {
        if (value === null) url.searchParams.delete(key);
        else url.searchParams.set(key, value);
      }
      if (url.href !== location.href) history.replaceState(history.state, "", url.href);
    };
    refresh();
    const timer = window.setInterval(refresh, 250);
    const cleanup = (event) => {
      if (event.persisted) return;
      clearInterval(timer);
      window.removeEventListener("pagehide", cleanup);
      delete host5.cakeDebugState;
    };
    window.addEventListener("pagehide", cleanup);
  }

  // projects/tasty-travels/src/rendering/CakeSafetyLine.ts
  function startCakeSafetyLine() {
    let frame = 0, last = 0, disposed = false, lastLost;
    const align = () => {
      const cc = globalThis.cc;
      if (!cc?.director) return;
      const board = cakeBoardView();
      if (!board) return;
      const model = board.gameView.getChildByName("hongxian"), tray = board.gameView.getChildByName("dikuang"), art = tray?.getChildByName("line");
      if (!model || !tray || !art) return;
      const point = tray.convertToNodeSpaceAR(model.convertToWorldSpaceAR(cc.v2(0, 0)));
      if (Math.abs(art.x - point.x) > 1e-3) art.x = point.x;
      if (Math.abs(art.y - point.y) > 1e-3) art.y = point.y;
      const lost = cakeRuntime()?.session.phase === "lost";
      if (lost !== lastLost) {
        lastLost = lost;
        art.color = lost ? cc.color(206, 54, 35) : cc.color(255, 255, 255);
      }
      document.documentElement.dataset.cakeSafetyLine = "aligned";
    };
    const tick = (time) => {
      if (disposed) return;
      frame = requestAnimationFrame(tick);
      if (time - last >= 50) {
        last = time;
        align();
      }
    };
    for (const event of ["cake:engine-ready", "cake:stage-changed", "cake:viewport-resize", "cake:dialog-changed"]) window.addEventListener(event, align);
    window.addEventListener("pagehide", (event) => {
      if (event.persisted) return;
      disposed = true;
      cancelAnimationFrame(frame);
      for (const name of ["cake:engine-ready", "cake:stage-changed", "cake:viewport-resize", "cake:dialog-changed"]) window.removeEventListener(name, align);
    }, { once: true });
    frame = requestAnimationFrame(tick);
  }

  // projects/tasty-travels/src/content/DrinkRepository.ts
  var drinkDesignKey = "new01.tasty.designs.v1";
  var DrinkRepository = class {
    storage;
    base;
    designs = { version: 1, selected: null, levels: [] };
    unreadable = false;
    notice = null;
    constructor(storage, base) {
      this.storage = storage;
      this.base = structuredClone(base);
      try {
        const raw = storage.getItem(drinkDesignKey);
        if (raw !== null) {
          const value = JSON.parse(raw);
          if (!value || value.version !== 1 || !Array.isArray(value.levels) || value.selected !== null && typeof value.selected !== "string") throw Error("Invalid saved board record.");
          const next = { version: 1, selected: value.selected, levels: value.levels };
          this.validate(next);
          this.designs = structuredClone(next);
        }
      } catch {
        this.unreadable = true;
        this.notice = "Saved boards could not load. Original boards remain playable; saved data has been retained.";
      }
    }
    validate(value) {
      return parseDrinkDocument({ version: 1, selected: value.selected ?? this.base.selected, levels: [...this.base.levels, ...value.levels] });
    }
    commit(next) {
      if (this.unreadable) throw Error("Saved board data needs repair before it can be replaced.");
      this.validate(next);
      this.storage.setItem(drinkDesignKey, JSON.stringify(next));
      this.designs = structuredClone(next);
      this.notice = null;
    }
    document() {
      return this.validate(this.designs);
    }
    all() {
      return this.document().levels;
    }
    selected() {
      return selectedDrinkLevel(this.document());
    }
    isCustom(id) {
      return this.designs.levels.some((level) => level.id === id);
    }
    save(draft) {
      let id = draft.id;
      if (!this.isCustom(id)) {
        let suffix = 0;
        const prefix = "custom-" + Date.now().toString(36);
        id = prefix;
        while (this.all().some((level2) => level2.id === id)) id = prefix + "-" + ++suffix;
      }
      const level = parseDrinkDocument({ version: 1, selected: id, levels: [{ ...draft, id }] }).levels[0], levels = this.designs.levels.filter((item) => item.id !== id);
      levels.push(level);
      this.commit({ version: 1, selected: id, levels });
      return structuredClone(level);
    }
    select(id) {
      this.commit({ ...this.designs, selected: id });
    }
    remove(id) {
      if (!this.isCustom(id)) throw Error("Original source boards cannot be deleted.");
      this.commit({ version: 1, selected: this.designs.selected === id ? this.base.selected : this.designs.selected, levels: this.designs.levels.filter((level) => level.id !== id) });
    }
  };

  // projects/tasty-travels/src/editor/DrinkCreator.ts
  var displayName = (level) => level.name ?? (level.id === "seaside-original" ? "Original cakes" : level.id === "two-order-practice" ? "Two-order practice" : level.id);
  var DrinkCreator = class {
    trigger = document.createElement("button");
    modal = document.createElement("section");
    name = document.createElement("input");
    status = document.createElement("p");
    ports;
    draft;
    queue = [];
    orders = [];
    step = "board";
    palettePage = 0;
    listPage = 0;
    textPage = 0;
    restore;
    disposed = false;
    unregister;
    keys = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.repeat || event.target instanceof HTMLElement && event.target.closest("input,textarea,select")) return;
      if (event.code === "KeyE") {
        event.preventDefault();
        event.stopImmediatePropagation();
        this.modal.hidden ? this.open() : this.close();
      }
    };
    resize = () => {
      if (!this.modal.hidden) this.render(false);
    };
    constructor(ports) {
      this.ports = ports;
      this.draft = ports.repository.selected();
      this.name.maxLength = 64;
      this.name.setAttribute("aria-label", "Board name");
      this.status.setAttribute("role", "status");
      this.modal.hidden = true;
      this.modal.className = "drink-creator-backdrop";
      this.modal.dataset.drinkUi = "";
      this.modal.style.zIndex = "10050";
      this.modal.style.outline = "none";
      this.modal.tabIndex = -1;
      this.modal.setAttribute("role", "dialog");
      this.modal.setAttribute("aria-modal", "true");
      this.modal.setAttribute("aria-label", "Create a board");
      this.trigger.hidden = true;
      this.trigger.tabIndex = -1;
      this.trigger.setAttribute("aria-label", "Create a board");
      cakeViewportRoot().append(this.modal);
      this.unregister = registerCakeDialog(this.modal, () => this.close());
      this.fill();
      document.addEventListener("keydown", this.keys, true);
      window.addEventListener("cake:viewport-resize", this.resize);
    }
    fill() {
      this.name.value = displayName(this.draft);
      this.queue = this.draft.spawnSequence.map(String);
      this.orders = (this.draft.orders ?? [{ tier: 7, tip: 500 }, { tier: 9, tip: 600 }]).map((o) => String(o.tier));
      this.status.textContent = this.ports.repository.notice ?? "";
      this.palettePage = 0;
      this.textPage = 0;
    }
    go(step) {
      this.step = step;
      this.palettePage = 0;
      this.textPage = 0;
      this.render();
    }
    preview(parent, kind) {
      const values = kind === "cakes" ? this.queue : this.orders;
      bakeryText(parent, values.length + " " + (kind === "cakes" ? "cakes in the queue" : "order tickets"));
      if (bakeryCompact()) return;
      const row = document.createElement("div");
      row.className = "bakery-cake-row";
      row.setAttribute("aria-label", kind === "cakes" ? "Recent cakes" : "Recent orders");
      for (const token of values.slice(-6)) if (/^[0-9]$/.test(token)) row.append(cakeGraphic(Number(token)));
      parent.append(row);
    }
    field(parent, label, control) {
      const wrapper = document.createElement("label");
      wrapper.className = "bakery-field";
      const caption = document.createElement("span");
      caption.textContent = label;
      const shell = document.createElement("div");
      shell.className = "bakery-field-shell";
      shell.append(bakerySurface(10), control);
      wrapper.append(caption, shell);
      parent.append(wrapper);
    }
    render(focus = true) {
      const compact = bakeryCompact(), title = { board: "Board details", cakes: "Choose cakes", orders: "Order tickets", load: "Load a board", "sequence-text": "Edit cake queue", "orders-text": "Edit tickets" }[this.step], back = this.step === "board" ? () => this.close() : () => this.go(this.step === "orders" ? "cakes" : this.step === "sequence-text" ? "cakes" : this.step === "orders-text" ? "orders" : "board");
      const frame = bakeryFrame(this.modal, title, back), body = frame.body;
      if (this.step === "board") {
        this.field(body, "Board name", this.name);
        const grid = bakeryGrid(body);
        grid.append(bakeryButton("New board", 9, () => {
          this.draft = { ...this.ports.repository.selected(), id: "new-board", name: "My cakes", spawnSequence: [0, 0], orders: [{ tier: 1, tip: 50 }] };
          this.fill();
          this.render();
        }), bakeryButton("Load board", 7, () => this.go("load")), bakeryButton("Duplicate board", 9, () => {
          this.draft = { ...this.draft, id: "copy-board" };
          this.name.value = (this.name.value + " copy").slice(0, 64);
          this.status.textContent = "Copy ready to edit.";
          this.render();
        }), bakeryButton("Delete board", 11, () => confirmCakeAction("Delete " + displayName(this.draft) + "?", () => {
          this.ports.repository.remove(this.draft.id);
          this.draft = this.ports.repository.selected();
          this.fill();
          this.render();
        }), { disabled: !this.ports.repository.isCustom(this.draft.id) }));
        frame.footer.append(bakeryButton("Next: cakes", 1, () => this.go("cakes")));
      } else if (this.step === "load") {
        const boards = this.ports.repository.all(), size = compact ? 2 : 5, count = Math.max(1, Math.ceil(boards.length / size));
        this.listPage = Math.min(this.listPage, count - 1);
        const grid = bakeryGrid(body);
        for (const board of boards.slice(this.listPage * size, (this.listPage + 1) * size)) grid.append(bakeryButton(displayName(board), 7, () => {
          this.draft = board;
          this.fill();
          this.go("board");
        }));
        bakeryPages(body, this.listPage, count, (n) => {
          this.listPage = n;
          this.render();
        });
        frame.footer.append(bakeryButton("Back to details", 1, () => this.go("board")));
      } else if (this.step === "cakes" || this.step === "orders") {
        const kind = this.step, values = kind === "cakes" ? this.queue : this.orders;
        this.preview(body, kind);
        const total = 9, size = compact ? 2 : 9, count = Math.ceil(total / size), first = kind === "cakes" ? 0 : 1;
        this.palettePage = Math.min(this.palettePage, count - 1);
        const palette = document.createElement("div");
        palette.className = "bakery-palette";
        if (compact) {
          palette.style.gridTemplateColumns = "repeat(2,minmax(0,1fr))";
          palette.style.gridAutoRows = "var(--cake-touch)";
        }
        for (let slot = this.palettePage * size; slot < Math.min(total, (this.palettePage + 1) * size); slot++) {
          const tier = first + slot;
          palette.append(bakeryButton(kind === "cakes" ? "Add cake tier " + tier : "Order " + tier, 9, () => {
            values.push(String(tier));
            this.render();
          }, { picture: cakeGraphic(tier), iconOnly: true }));
        }
        body.append(palette);
        bakeryPages(body, this.palettePage, count, (n) => {
          this.palettePage = n;
          this.render();
        });
        const tools = document.createElement("div");
        tools.className = "bakery-footer";
        tools.append(bakeryButton(kind === "cakes" ? "Undo last cake" : "Undo last order", 5, () => {
          values.pop();
          this.render();
        }, { iconOnly: compact, caption: "Undo" }), bakeryButton(kind === "cakes" ? "Edit sequence" : "Edit orders", 9, () => this.go(kind === "cakes" ? "sequence-text" : "orders-text"), { iconOnly: compact, caption: "Edit text" }));
        body.append(tools);
        if (kind === "cakes") frame.footer.append(bakeryButton("Next: orders", 1, () => this.go("orders")));
        else frame.footer.append(bakeryButton("Save board", 10, () => this.save(false)), bakeryButton("Play board", 1, () => this.save(true)));
      } else {
        const sequence = this.step === "sequence-text", values = sequence ? this.queue : this.orders, pageSize = 24, count = Math.max(1, Math.ceil(values.length / pageSize));
        this.textPage = Math.min(this.textPage, count - 1);
        const editor = document.createElement("textarea");
        editor.setAttribute("aria-label", sequence ? "Cake sequence" : "Cake orders");
        editor.spellcheck = false;
        editor.value = values.slice(this.textPage * pageSize, (this.textPage + 1) * pageSize).join(", ");
        editor.style.cssText = "min-height:0;flex:1;width:100%;height:100%;box-sizing:border-box;padding:12px;border:0;background:none;box-shadow:none;color:inherit;font:inherit;resize:none;overflow:hidden";
        const shell = document.createElement("div");
        shell.className = "bakery-field-shell";
        shell.style.cssText = "flex:1;min-height:0;display:flex";
        shell.append(bakerySurface(10), editor);
        body.append(shell);
        bakeryText(body, sequence ? "Cake tiers 0 to 8, separated by commas." : "Order tiers 1 to 9, separated by commas.");
        editor.oninput = () => {
          const incoming = editor.value.trim().split(/[,\s]+/).filter(Boolean);
          if (incoming.length > pageSize) {
            if (sequence) this.queue = incoming;
            else this.orders = incoming;
            this.textPage = 0;
            this.render(false);
          } else values.splice(this.textPage * pageSize, pageSize, ...incoming);
        };
        bakeryPages(body, this.textPage, count, (n) => {
          this.textPage = n;
          this.render();
        });
        frame.footer.append(bakeryButton("Done editing", 10, () => this.go(sequence ? "cakes" : "orders")));
      }
      if (this.status.textContent) {
        if (compact) {
          frame.title.textContent = this.status.textContent;
          frame.title.setAttribute("role", "status");
        } else {
          this.status.style.cssText = "margin:0;font-size:.85em;flex:none;text-align:center";
          body.append(this.status);
        }
      }
      if (focus) this.modal.focus({ preventScroll: true });
    }
    read() {
      if (!this.queue.length || this.queue.some((t) => !/^[0-8]$/.test(t))) throw Error("Choose cake tiers 0 to 8.");
      if (!this.orders.length || this.orders.some((t) => !/^[1-9]$/.test(t))) throw Error("Choose order tiers 1 to 9.");
      const tips = [0, 50, 80, 120, 180, 250, 350, 500, 550, 600], orders = this.orders.map((t) => ({ tier: Number(t), tip: tips[Number(t)] }));
      if (orders.some((o) => !this.queue.some((t) => Number(t) < o.tier))) throw Error("An order needs smaller cakes in the queue.");
      return parseDrinkDocument({ version: 1, selected: this.draft.id, levels: [{ ...this.draft, name: this.name.value, spawnSequence: this.queue.map(Number), orders }] }).levels[0];
    }
    save(play) {
      try {
        const value = this.read(), describe = (level) => ({ name: displayName(level), spawnSequence: level.spawnSequence, orders: level.orders ?? [{ tier: 7, tip: 500 }, { tier: 9, tip: 600 }], drop: level.drop });
        if (play && JSON.stringify(describe(value)) === JSON.stringify(describe(this.draft)) && this.ports.repository.all().some((b) => b.id === value.id)) this.ports.repository.select(value.id);
        else this.draft = this.ports.repository.save(value);
        this.status.textContent = "Saved locally.";
        if (play) this.ports.reload();
        else this.render();
      } catch (error) {
        this.status.textContent = error instanceof Error ? error.message : String(error);
        this.render();
      }
    }
    open() {
      if (this.disposed || !this.modal.hidden) return;
      this.restore = this.ports.pause();
      this.modal.hidden = false;
      this.render();
    }
    close() {
      if (this.modal.hidden) return;
      this.modal.hidden = true;
      this.restore?.();
      this.restore = void 0;
      document.getElementById("GameCanvas")?.focus({ preventScroll: true });
    }
    dispose() {
      if (this.disposed) return;
      this.disposed = true;
      this.close();
      document.removeEventListener("keydown", this.keys, true);
      window.removeEventListener("cake:viewport-resize", this.resize);
      this.unregister();
      this.modal.remove();
    }
  };

  // projects/tasty-travels/src/editor/CreatorArtwork.ts
  var creatorPanel = "./assets/images/bakery/bakery-panel-v1.png";
  var creatorAtlas = "./assets/images/bakery/bakery-controls-v1.png";
  async function loadCreatorArtwork() {
    await Promise.all([creatorPanel, creatorAtlas].map(async (source) => {
      const image = new Image();
      image.src = source;
      await image.decode();
      if (!image.naturalWidth || !image.naturalHeight) throw Error("Creator artwork unavailable.");
    }));
  }

  // projects/tasty-travels/src/editor/StartDrinkCreator.ts
  function startDrinkCreator(repository) {
    let stopped = false, artReady = false, frame = null, creator;
    const globals2 = window;
    const tick = () => {
      if (stopped) return;
      const engine3 = globals2.cc, game = engine3?.director.getScene()?.getChildByName("Canvas")?.getComponent("GameScript");
      if (artReady && engine3 && game && game.toolNum > 0) {
        frame = null;
        creator = new DrinkCreator({ repository, reload: () => {
          sessionStorage.setItem("new01.cake.mode", "workshop");
          location.reload();
        }, pause: () => {
          const input = game.getDrinkInput(), wasPaused = engine3.director.isPaused(), session = cakeRuntime()?.session, wasPlaying = session?.snapshot().phase === "playing";
          input.pause();
          session?.pause();
          engine3.director.pause();
          pauseCakeAudio();
          return () => {
            input.resume();
            if (wasPlaying) session?.resume();
            if (!wasPaused) engine3.director.resume();
            applyCakeAudioSettings();
          };
        } });
        globals2.drinkCreator = creator;
      } else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    const stop = () => {
      if (stopped) return;
      stopped = true;
      if (frame !== null) cancelAnimationFrame(frame);
      creator?.dispose();
      if (globals2.drinkCreator === creator) delete globals2.drinkCreator;
      window.removeEventListener("pagehide", leave);
    };
    const leave = (event) => {
      if (!event.persisted) stop();
    };
    window.addEventListener("pagehide", leave);
    void loadCreatorArtwork().then(() => {
      artReady = true;
    }).catch(() => {
      if (stopped) return;
      stop();
      const message = document.createElement("p");
      message.setAttribute("role", "alert");
      message.textContent = "Creator artwork could not load. Reload the page to retry.";
      message.style.cssText = "position:fixed;top:8px;left:8px;right:8px;z-index:10020;color:#254d47;font:16px sans-serif";
      cakeViewportRoot().append(message);
    });
    return stop;
  }

  // projects/tasty-travels/src/platform/DrinkProject.ts
  var project = window;
  document.title = "Game";
  installCakeViewport();
  var uiInput = (event) => {
    project.drinkUiInput = event.target instanceof Element && !!event.target.closest("[data-drink-ui]");
  };
  var inputEvents = ["pointerdown", "pointermove", "pointerup", "pointercancel", "mousedown", "mousemove", "mouseup", "touchstart", "touchmove", "touchend", "touchcancel"];
  for (const type of inputEvents) window.addEventListener(type, uiInput, { capture: true, passive: true });
  var restart = (event) => {
    const target = event.target;
    if (event.code !== "KeyR" || event.ctrlKey || event.metaKey || event.altKey || event.repeat || target instanceof HTMLElement && (target.isContentEditable || !!target.closest("input,textarea,select"))) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if ([...document.querySelectorAll("[role=dialog]")].some((node) => node.getClientRects().length && !node.inert)) return;
    if (cakeRuntime() && window.cakeSwitchStage) window.dispatchEvent(new Event("cake:request-restart"));
    else location.reload();
  };
  document.addEventListener("keydown", restart, true);
  window.addEventListener("pagehide", (event) => {
    if (!event.persisted) {
      document.removeEventListener("keydown", restart, true);
      for (const type of inputEvents) window.removeEventListener(type, uiInput, true);
    }
  });
  project.drinkProjectReady = (async () => {
    try {
      const response = await fetch("./content/levels.json");
      if (!response.ok) throw Error("Drink board file unavailable.");
      const document2 = parseDrinkDocument(await response.json()), repository = new DrinkRepository(localStorage, document2);
      project.drinkRepository = repository;
      project.drinkLevel = await startCakeRuntime(repository.selected());
      await Promise.all([loadDrinkSkin(), loadBakeryArtwork(), prepareCakeObstacleArtwork(), prepareCakePuzzleArtwork()]);
      startCakeHUD();
      startCakeSafetyLine();
      startCakeDecorations();
      startDrinkCreator(repository);
      startCakeMenu();
      startCakeDebugURL();
      startCakePuzzleUI();
    } catch (error) {
      const splash = document.getElementById("splash");
      if (splash) splash.style.display = "none";
      const label = document.createElement("p");
      label.setAttribute("role", "alert");
      label.textContent = "This board could not load. Check its local content and artwork, then press R to retry.";
      label.style.cssText = "position:fixed;top:16px;left:16px;right:16px;z-index:10000;color:#352440;font:18px sans-serif";
      cakeViewportRoot().append(label);
      throw error;
    }
  })();
  void project.drinkProjectReady.catch(() => {
  });
})();
