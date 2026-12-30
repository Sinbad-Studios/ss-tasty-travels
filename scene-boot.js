window.oasjidx = 23;
window.boot = function() {
  if (window.super_html_channel && window.super_html_channel == "applovin") {
    console.log("Loading native scene");
    window.ALPlayableAnalytics && window.ALPlayableAnalytics.trackEvent("LOADING");
    window.showMarkMsg && window.showMarkMsg("LOADING");
  }
  var settings = window._CCSettings;
  window._CCSettings = void 0;
  var onProgress = null;
  var RESOURCES = cc.AssetManager.BuiltinBundleName.RESOURCES;
  var INTERNAL = cc.AssetManager.BuiltinBundleName.INTERNAL;
  var MAIN = cc.AssetManager.BuiltinBundleName.MAIN;
  function setLoadingDisplay() {
    var splash = document.getElementById("splash");
    var progressBar = document.getElementById("cake-load-progress");
    onProgress = function(finish, total) {
      var percent = Math.min(100, Math.max(0, Math.round(total ? 100 * finish / total : 0)));
      if (progressBar) {
        progressBar.textContent = percent + "%";
        progressBar.setAttribute("aria-valuenow", String(percent));
      }
    };
    splash.style.display = "grid";
    if (progressBar) progressBar.textContent = "0%";
    cc.director.once(cc.Director.EVENT_AFTER_SCENE_LAUNCH, function() {
      splash.style.display = "none";
    });
  }
  var onStart = function() {
    cc.view.enableRetina(true);
    cc.view.resizeWithBrowserSize(false);
    if (cc.sys.isBrowser) {
      setLoadingDisplay();
    }
    if (cc.sys.isMobile) {
      if (settings.orientation === "landscape") {
        cc.view.setOrientation(cc.macro.ORIENTATION_LANDSCAPE);
      } else if (settings.orientation === "portrait") {
        cc.view.setOrientation(cc.macro.ORIENTATION_PORTRAIT);
      }
      cc.view.enableAutoFullScreen(false);
    }
    if (cc.sys.isBrowser && cc.sys.os === cc.sys.OS_ANDROID) {
      cc.assetManager.downloader.maxConcurrency = 2;
      cc.assetManager.downloader.maxRequestsPerFrame = 2;
    }
    var launchScene = settings.launchScene;
    var bundle = cc.assetManager.bundles.find(function(b) {
      return b.getSceneInfo(launchScene);
    });
    bundle.loadScene(launchScene, null, onProgress, function(err, scene) {
      if (!err) {
        cc.director.runSceneImmediate(scene);
        if (cc.sys.isBrowser) {
          var canvas = document.getElementById("GameCanvas");
          canvas.style.visibility = "";
          var div = document.getElementById("GameDiv");
          if (div) {
            div.style.backgroundImage = "";
          }
          console.log("Success to load scene: " + launchScene);
        }
      }
    });
  };
  var option = {
    id: "GameCanvas",
    debugMode: settings.debug ? cc.debug.DebugMode.INFO : cc.debug.DebugMode.ERROR,
    showFPS: settings.debug,
    frameRate: 60,
    groupList: settings.groupList,
    collisionMatrix: settings.collisionMatrix
  };
  cc.macro.ENABLE_WEBGL_ANTIALIAS = true;
  cc.assetManager.init({
    bundleVers: settings.bundleVers,
    remoteBundles: settings.remoteBundles,
    server: settings.server
  });
  var bundleRoot = [INTERNAL];
  settings.hasResourcesBundle && bundleRoot.push(RESOURCES);
  var count = 0;
  function cb(err) {
    if (err)
      return console.error(err.message, err.stack);
    count++;
    if (count === bundleRoot.length + 1) {
      cc.assetManager.loadBundle(MAIN, function(err2) {
        if (!err2)
          cc.game.run(option, onStart);
      });
    }
  }
  cc.assetManager.loadScript(settings.jsList.map(function(x) {
    return "src/" + x;
  }), cb);
  for (var i = 0; i < bundleRoot.length; i++) {
    cc.assetManager.loadBundle(bundleRoot[i], cb);
  }
};
if (window.jsb) {
  var isRuntime = typeof loadRuntime === "function";
  if (isRuntime) {
    require("src/settings.js");
    require("src/cocos2d-runtime.js");
    if (CC_PHYSICS_BUILTIN || CC_PHYSICS_CANNON) {
      require("src/physics.js");
    }
    require("jsb-adapter/engine/index.js");
  } else {
    require("src/settings.js");
    require("src/cocos2d-jsb.js");
    if (CC_PHYSICS_BUILTIN || CC_PHYSICS_CANNON) {
      require("src/physics.js");
    }
    require("jsb-adapter/jsb-engine.js");
  }
  cc.macro.CLEANUP_IMAGE_CACHE = true;
  window.boot();
}
