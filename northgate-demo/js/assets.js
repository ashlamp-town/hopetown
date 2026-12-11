/* Hope Town Real Assets Manifest, Full v6 Atlases (incl. Prep), Hero Roster & Elongated ASTLIBRA Stages */
window.PTD = window.PTD || {};

(function (PTD) {
  // Exact v6 atlas frame rects from Hope Town (all natively facing RIGHT)
  const V6_FRAMES = {
    sword: [
      { x: 123, y: 40, w: 154, h: 236 },   // 0: idle
      { x: 445, y: 76, w: 310, h: 200 },   // 1: forward slash
      { x: 921, y: 43, w: 158, h: 234 },   // 2: flourish / leap / upward
      { x: 98, y: 320, w: 203, h: 238 },   // 3: prep / rise
      { x: 455, y: 354, w: 290, h: 202 },  // 4: wide finisher
      { x: 875, y: 362, w: 250, h: 195 },  // 5: guard / dodge / stride
      { x: 0, y: 560, w: 188, h: 162 },    // 6: low sprint / dash
      { x: 0, y: 722, w: 202, h: 238 },    // 7..12: 6-frame smooth iaido coil
      { x: 0, y: 960, w: 188, h: 234 },
      { x: 0, y: 1195, w: 186, h: 226 },
      { x: 0, y: 1421, w: 205, h: 202 },
      { x: 0, y: 1624, w: 220, h: 188 },
      { x: 0, y: 1813, w: 241, h: 170 }
    ],
    thief: [
      { x: 121, y: 36, w: 158, h: 240 },   // 0: idle
      { x: 466, y: 88, w: 267, h: 190 },   // 1: slash
      { x: 932, y: 56, w: 136, h: 222 },   // 2: rising / flourish
      { x: 114, y: 406, w: 170, h: 151 },  // 3: low dash
      { x: 458, y: 381, w: 284, h: 176 },  // 4: crit / finisher
      { x: 882, y: 367, w: 234, h: 190 }   // 5: guard / dodge
    ],
    thiefPrep: [
      { x: 128, y: 40, w: 144, h: 237 },
      { x: 528, y: 42, w: 143, h: 235 },
      { x: 924, y: 47, w: 152, h: 230 },
      { x: 109, y: 344, w: 182, h: 212 },
      { x: 488, y: 356, w: 222, h: 200 },
      { x: 887, y: 386, w: 226, h: 172 }
    ],
    fighter: [
      { x: 110, y: 50, w: 181, h: 228 },   // 0: idle
      { x: 484, y: 75, w: 233, h: 202 },   // 1: axe cleave
      { x: 898, y: 43, w: 202, h: 234 },   // 2: prep
      { x: 116, y: 318, w: 168, h: 238 },  // 3: overhead windup
      { x: 500, y: 307, w: 198, h: 250 },  // 4: heavy slam
      { x: 866, y: 351, w: 268, h: 206 },  // 5: guard / follow
      { x: 0, y: 560, w: 207, h: 230 },    // 6: stride
      { x: 0, y: 790, w: 220, h: 229 },    // 7: dash charge
      { x: 0, y: 1020, w: 246, h: 234 },   // 8..11: heavy swing chain
      { x: 0, y: 1254, w: 168, h: 253 },
      { x: 0, y: 1508, w: 230, h: 254 },
      { x: 0, y: 1762, w: 250, h: 214 }
    ],
    fighterPrep: [
      { x: 122, y: 53, w: 156, h: 224 },
      { x: 522, y: 54, w: 156, h: 222 },
      { x: 916, y: 58, w: 169, h: 219 },
      { x: 122, y: 331, w: 156, h: 226 },
      { x: 518, y: 316, w: 162, h: 242 },
      { x: 912, y: 302, w: 176, h: 255 }
    ],
    armor: [
      { x: 88, y: 32, w: 144, h: 236 },
      { x: 378, y: 70, w: 204, h: 198 },
      { x: 722, y: 77, w: 157, h: 190 },
      { x: 51, y: 368, w: 218, h: 170 },
      { x: 361, y: 354, w: 238, h: 184 },
      { x: 702, y: 367, w: 196, h: 170 }
    ]
  };

  const HEROES = {
    sword: {
      id: "sword",
      name: "里奥 · 沃恩",
      title: "一线金",
      desc: "腰缠焦边太阳旗的通缉剑士 · 疾风三连斩、无敌凭依技与完美格挡「断命一线金」处决",
      accent: "#f5c842",
      accentDark: "#3b2608",
      slashCol: "#e8f3ff",
      critCol: "#ffd859",
      skillCol: "#ff4757",
      cutFocusY: 0.17,
      maxHp: 220,
      atkSpeed: 1.2,
      dmgMult: 1.0,
      critChance: 34,
      moveSpeed: 400,
      skills: {
        skillSlash: { name: "一线金 · 残影乱舞", sub: "GOLDEN FLASH // 全程无敌多段穿斩", cost: 30 },
        skillRain: { name: "希望镇灯 · 天降圣剑雨", sub: "PRAISE TOMORROW // 全屏圣剑裁决", cost: 45 },
        skillVortex: { name: "赤渊旋风 · 升龙破", sub: "RISING EMBER // 周围全敌挑飞空连", cost: 35 }
      }
    }
  };

  const STAGES = PTD.Field.stages;

  // Prologue-critical visuals that must be decoded before the player enters combat.
  // Prefer these over later-campaign maps so a slow link does not stall on unused assets.
  const PROLOGUE_CRITICAL_URLS = [
    "assets/fields/prologue-r1-vault.webp",
    "assets/fields/prologue-r2-corridor.webp",
    "assets/fields/prologue-r3-courtyard.webp",
    "assets/motion/sword.webp",
    "assets/v6/atlases/sword.png",
    "assets/fields/sword-run.webp",
    "assets/units/portraits/leo.png",
    "assets/units/portraits/assassin-boss.png",
    "assets/motion/assassin-bow.png",
    "assets/motion/assassin-blade.png",
    "assets/motion/assassin-boss.png",
    "assets/units/enemies/stand-assassin-blade-r.png",
    "assets/units/enemies/stand-assassin-bow-r.png",
    "assets/units/enemies/stand-assassin-boss-r.png",
    "assets/props/prop-gothic-balcony.png",
    "assets/props/prop-fg-foliage.png",
    "assets/props/prop-fort-rampart.png",
    "assets/ui/title-bg.webp",
    "assets/ui/login-bg.webp",
    "assets/vfx/hit-burst.png"
  ];

  // Known-optional / often-missing slots — never block the gate on these.
  const PROLOGUE_OPTIONAL_URLS = [
    "assets/motion/assassin-blade.webp",
    "assets/motion/assassin-bow.webp",
    "assets/vfx/shockwave.png",
    "assets/vfx/slash-gold.png",
    "assets/vfx/slash-enemy.png"
  ];

  const cache = new Map();
  let prologueReady = false;
  let prologueReadyPromise = null;

  function getImage(url) {
    if (!url) return null;
    let img = cache.get(url);
    if (!img) {
      img = new Image();
      img.decoding = "async";
      img.src = url;
      cache.set(url, img);
    }
    return img;
  }

  function isImageReady(url) {
    if (!url) return true;
    const img = cache.get(url);
    return !!(img && img.complete && img.naturalWidth > 0);
  }

  // Optional extra Codex-generated sprite slots (silently ignored if 404, auto-activated once added!)
  const optionalStatus = new Map();
  function getOptionalImage(url) {
    const st = optionalStatus.get(url);
    if (st === "missing") return null;
    let img = cache.get(url);
    if (!img) {
      img = new Image();
      img.decoding = "async";
      img.onload = () => optionalStatus.set(url, "ok");
      img.onerror = () => optionalStatus.set(url, "missing");
      img.src = url;
      cache.set(url, img);
    }
    return optionalStatus.get(url) === "ok" && img.naturalWidth > 0 ? img : null;
  }

  function decodeImage(img) {
    if (!img) return Promise.resolve(false);
    if (img.complete && img.naturalWidth > 0) {
      if (typeof img.decode === "function") {
        return img.decode().then(function () { return true; }).catch(function () { return true; });
      }
      return Promise.resolve(true);
    }
    return Promise.resolve(false);
  }

  function loadRequiredImage(url, maxAttempts) {
    maxAttempts = maxAttempts == null ? 6 : maxAttempts;
    return new Promise(function (resolve) {
      var attempt = 0;

      function tryOnce() {
        attempt += 1;
        // Fresh Image on retry so a failed src can be requested again.
        var img = cache.get(url);
        if (!img || (img.complete && !img.naturalWidth)) {
          img = new Image();
          img.decoding = "async";
          cache.set(url, img);
        }

        function succeed() {
          decodeImage(img).then(function () { resolve(true); });
        }

        function fail() {
          if (attempt >= maxAttempts) {
            resolve(false);
            return;
          }
          setTimeout(tryOnce, Math.min(2500, 350 * attempt));
        }

        if (img.complete && img.naturalWidth > 0) {
          succeed();
          return;
        }

        img.onload = succeed;
        img.onerror = fail;
        // Bust cache key only on retries after a failure so first load stays shareable.
        img.src = attempt <= 1 ? url : url + (url.indexOf("?") >= 0 ? "&" : "?") + "_retry=" + attempt + "&t=" + Date.now();
      }

      tryOnce();
    });
  }

  function loadOptionalImage(url) {
    return new Promise(function (resolve) {
      var img = getOptionalImage(url);
      if (optionalStatus.get(url) === "missing") {
        resolve(false);
        return;
      }
      if (img && img.naturalWidth > 0) {
        resolve(true);
        return;
      }
      // getOptionalImage already kicked the request; wait briefly then settle.
      var settled = false;
      function finish(ok) {
        if (settled) return;
        settled = true;
        resolve(ok);
      }
      var cached = cache.get(url);
      if (!cached) {
        finish(false);
        return;
      }
      if (cached.complete) {
        finish(cached.naturalWidth > 0);
        return;
      }
      cached.addEventListener("load", function () { finish(true); }, { once: true });
      cached.addEventListener("error", function () { finish(false); }, { once: true });
      setTimeout(function () { finish(optionalStatus.get(url) === "ok"); }, 8000);
    });
  }

  function preloadPrologueCritical(onProgress) {
    if (prologueReady) {
      if (typeof onProgress === "function") onProgress(PROLOGUE_CRITICAL_URLS.length, PROLOGUE_CRITICAL_URLS.length);
      return Promise.resolve(true);
    }
    if (prologueReadyPromise) return prologueReadyPromise;

    var total = PROLOGUE_CRITICAL_URLS.length;
    var settled = 0;

    function tick() {
      settled += 1;
      if (typeof onProgress === "function") onProgress(settled, total);
    }

    prologueReadyPromise = Promise.all(
      PROLOGUE_CRITICAL_URLS.map(function (url) {
        return loadRequiredImage(url).then(function (ok) {
          tick();
          return ok;
        });
      })
    ).then(function (results) {
      var allOk = results.every(Boolean);
      if (allOk) {
        prologueReady = true;
        // Optional assets fire-and-forget; never gate on them.
        PROLOGUE_OPTIONAL_URLS.forEach(function (url) { loadOptionalImage(url); });
        return true;
      }
      // Keep trying as a group rather than unlocking a black scene.
      prologueReadyPromise = null;
      return new Promise(function (resolve) {
        setTimeout(function () {
          resolve(preloadPrologueCritical(onProgress));
        }, 900);
      });
    });

    return prologueReadyPromise;
  }

  function isPrologueReady() {
    return prologueReady;
  }

  function preloadRest() {
    const urls = [];
    STAGES.forEach((st) => {
      urls.push(st.bg);
      urls.push(PTD.Field.portraitUrl(st.boss.portraitId));
    });
    Object.values(PTD.Field.specs).forEach((sp) => {
      urls.push(PTD.Field.spriteUrl(sp.spriteId));
    });
    if (PTD.Maps) {
      Object.values(PTD.Maps.PROP_CATALOG).forEach((p) => urls.push(p.url));
    }
    const criticalSet = new Set(PROLOGUE_CRITICAL_URLS);
    Array.from(new Set(urls))
      .filter((u) => u && !criticalSet.has(u))
      .forEach(getImage);
    ["bandit-axe", "bandit-sword", "bandit-bow", "bandit-cav"].forEach((id) => {
      getOptionalImage(`assets/motion/${id}.png`);
    });
  }

  function preloadAll() {
    // Kick prologue-critical first; campaign maps wait until critical settles so they
    // do not starve the vault/corridor/courtyard download on a slow link.
    preloadPrologueCritical().then(function () {
      preloadRest();
    });
    // Also start optional assassin sheets (png) via critical path already.
  }

  PTD.Assets = {
    V6_FRAMES,
    HEROES,
    STAGES,
    PROLOGUE_CRITICAL_URLS,
    getImage,
    getOptionalImage,
    isImageReady,
    isPrologueReady,
    preloadPrologueCritical,
    preloadRest,
    preloadAll
  };
})(window.PTD);
