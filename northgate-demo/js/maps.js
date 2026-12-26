/* Praise Tomorrow - Unified Map Store: Hand-Painted PNG Props, Foreground Parallax, Invisible Slopes & Custom Spawns */
window.PTD = window.PTD || {};

PTD.Maps = (() => {
  const STORAGE_KEY = "ptd_custom_maps_v1";
  const GROUND_Y = 446;

  // Hand-painted cel-shaded transparent PNG prop library calibrated to exact cropped dimensions!
  const PROP_CATALOG = {
    "timber-tower": {
      id: "timber-tower",
      name: "山贼木质哨台",
      tag: "可踩高台",
      url: "../assets/props/prop-timber-tower.png",
      w: 286,
      h: 104,
      defaultLayer: "mid",
      defaultPlatform: true,
      platTopOffset: 4,
      platInsetX: 10
    },
    "stone-cliff": {
      id: "stone-cliff",
      name: "青苔山崖石台",
      tag: "可踩高台",
      url: "../assets/props/prop-stone-cliff.png",
      w: 276,
      h: 97,
      defaultLayer: "mid",
      defaultPlatform: true,
      platTopOffset: 14,
      platInsetX: 14
    },
    "fort-rampart": {
      id: "fort-rampart",
      name: "王国军铁铆城垛",
      tag: "可踩高台",
      url: "../assets/props/prop-fort-rampart.png",
      w: 324,
      h: 99,
      defaultLayer: "mid",
      defaultPlatform: true,
      platTopOffset: 4,
      platInsetX: 10
    },
    "gothic-balcony": {
      id: "gothic-balcony",
      name: "灰烬哥特石廊",
      tag: "可踩高台",
      url: "../assets/props/prop-gothic-balcony.png",
      w: 312,
      h: 110,
      defaultLayer: "mid",
      defaultPlatform: true,
      platTopOffset: 34,
      platInsetX: 12
    },
    "wood-crate": {
      id: "wood-crate",
      name: "三贡木箱灯油桶",
      tag: "场景装饰",
      url: "../assets/props/prop-wood-crate.png",
      w: 78,
      h: 94,
      defaultLayer: "back",
      defaultPlatform: false,
      platTopOffset: 24,
      platInsetX: 8
    },
    "fg-foliage": {
      id: "fg-foliage",
      name: "前景暗影草木",
      tag: "2.5D前景",
      url: "../assets/props/prop-fg-foliage.png",
      w: 440,
      h: 96,
      defaultLayer: "front",
      defaultPlatform: false,
      platTopOffset: 0,
      platInsetX: 0
    }
  };

  function getStageById(stageId) {
    if (stageId === "prologue") return PTD.Field.prologueStage;
    return PTD.Field.stages.find((s) => s.id === stageId) || PTD.Field.stages[0];
  }

  function styleToPropId(style) {
    if (style === "cliff") return "stone-cliff";
    if (style === "fort") return "fort-rampart";
    if (style === "ruin" || style === "ashgate") return "gothic-balcony";
    return "timber-tower";
  }

  // Build rich default hand-painted layout (mid-layer elevated PNG props + back crates + 2.5D foreground foliage!)
  function buildDefaultMap(stageId) {
    const st = getStageById(stageId);
    const mainPropId = styleToPropId(st.platformStyle);
    const props = [];
    let seq = 1;

    // 1. Convert stage elevation ledges into real hand-painted transparent PNG structures with exact proportions!
    const rawPlats = st.platforms || [];
    rawPlats.forEach((pl, idx) => {
      const isTier2 = pl.y < 295;
      let useProp = mainPropId;
      if (isTier2) {
        useProp = st.platformStyle === "ruin" || st.platformStyle === "ashgate" ? "gothic-balcony" : "stone-cliff";
      } else if ((st.platformStyle === "timber" || st.platformStyle === "mill") && idx % 3 === 1) {
        useProp = "stone-cliff";
      }
      const uCat = PROP_CATALOG[useProp];
      const w = uCat.w;
      const h = uCat.h;
      const topY =
        !isTier2 && (useProp === "timber-tower" || useProp === "fort-rampart")
          ? GROUND_Y - h + 4
          : pl.y - uCat.platTopOffset;

      props.push({
        id: "p" + seq++,
        propId: useProp,
        x: Math.round(pl.x - (w - pl.w) * 0.5),
        y: Math.round(topY),
        w,
        h,
        layer: "mid",
        flipX: idx % 2 === 1,
        hasPlatform: true,
        platTopOffset: uCat.platTopOffset,
        platInsetX: uCat.platInsetX
      });
    });

    // 2. 2.5D Foreground Parallax Silhouette Foliage (Zero crates/chests/easter eggs!)
    const worldW = st.worldWidth || 3200;
    const isIndoor = st.platformStyle === "ruin" || st.platformStyle === "ashgate";
    const fgStep = isIndoor ? 980 : 680;
    for (let fx = 110; fx < worldW - 240; fx += fgStep) {
      const idx = Math.floor(fx / fgStep);
      const w = 420 + (idx % 2) * 48;
      const h = Math.round(w * (156 / 720));
      props.push({
        id: "p" + seq++,
        propId: "fg-foliage",
        x: fx,
        y: 540 - h + 14,
        w,
        h,
        layer: "front",
        flipX: idx % 2 === 1,
        hasPlatform: false,
        platTopOffset: 0,
        platInsetX: 0
      });
    }

    return {
      stageId: st.id,
      props,
      surfaces: [], // Invisible collision lines & true diagonal slopes: { id, x1, y1, x2, y2, oneWay: true }
      spawns: null  // Custom enemy placements from map-editor.html (null = use default chapter squads)
    };
  }

  function loadAllCustom() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") return parsed;
      }
    } catch (_) {}
    return {};
  }

  function saveAllCustom(dict) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dict));
    } catch (_) {}
  }

  function getMap(stageId) {
    const custom = loadAllCustom();
    if (custom[stageId]) {
      const m = custom[stageId];
      return {
        stageId,
        props: Array.isArray(m.props) ? m.props : [],
        surfaces: Array.isArray(m.surfaces) ? m.surfaces : [],
        spawns: Array.isArray(m.spawns) ? m.spawns : null
      };
    }
    return buildDefaultMap(stageId);
  }

  function saveMap(stageId, mapObj) {
    const custom = loadAllCustom();
    custom[stageId] = {
      stageId,
      props: mapObj.props || [],
      surfaces: mapObj.surfaces || [],
      spawns: mapObj.spawns || null
    };
    saveAllCustom(custom);
  }

  function resetMap(stageId) {
    const custom = loadAllCustom();
    delete custom[stageId];
    saveAllCustom(custom);
    return buildDefaultMap(stageId);
  }

  // Extract ALL walkable surfaces (both hand-painted PNG props with hasPlatform AND invisible flat/diagonal slopes!)
  function getWalkableSegments(stageId, mapOverride) {
    const map = mapOverride || getMap(stageId);
    const segs = [];

    for (const pr of map.props) {
      if (!pr.hasPlatform) continue;
      const inset = pr.platInsetX !== undefined ? pr.platInsetX : 14;
      const topOff = pr.platTopOffset !== undefined ? pr.platTopOffset : 10;
      const x1 = pr.x + inset;
      const x2 = pr.x + pr.w - inset;
      const y = pr.y + topOff;
      if (x2 > x1 + 16) {
        segs.push({ x1, y1: y, x2, y2: y, oneWay: true, source: "prop" });
      }
    }

    for (const sf of map.surfaces) {
      const left = sf.x1 <= sf.x2 ? { x: sf.x1, y: sf.y1 } : { x: sf.x2, y: sf.y2 };
      const right = sf.x1 <= sf.x2 ? { x: sf.x2, y: sf.y2 } : { x: sf.x1, y: sf.y1 };
      if (right.x > left.x + 8) {
        segs.push({ x1: left.x, y1: left.y, x2: right.x, y2: right.y, oneWay: sf.oneWay !== false, source: "surface" });
      }
    }

    return segs;
  }

  function sampleSegmentY(seg, x) {
    const span = Math.max(1, seg.x2 - seg.x1);
    const t = Math.max(0, Math.min(1, (x - seg.x1) / span));
    return seg.y1 + (seg.y2 - seg.y1) * t;
  }

  function preloadPropImages() {
    Object.values(PROP_CATALOG).forEach((p) => PTD.Assets.getImage(p.url));
  }

  function exportAllJson() {
    const out = {};
    const ids = ["prologue", ...PTD.Field.stages.map((s) => s.id)];
    ids.forEach((id) => { out[id] = getMap(id); });
    return JSON.stringify(out, null, 2);
  }

  return {
    PROP_CATALOG,
    getStageById,
    buildDefaultMap,
    getMap,
    saveMap,
    resetMap,
    getWalkableSegments,
    sampleSegmentY,
    preloadPropImages,
    exportAllJson
  };
})();
