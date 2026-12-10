/* Scrolling Parallax Hope Town World Renderer + Multi-Frame Hero/Goblin/Boss Choreography */
window.PTD = window.PTD || {};

(function (PTD) {
  const LW = 960;
  const LH = 540;
  const GROUND_Y = 446;

  const tintCanvas = document.createElement("canvas");
  tintCanvas.width = 460;
  tintCanvas.height = 460;
  const tintCtx = tintCanvas.getContext("2d");

  const motes = [];
  for (let i = 0; i < 36; i++) {
    motes.push({
      x: Math.random() * LW,
      y: 70 + Math.random() * 380,
      vx: (Math.random() - 0.5) * 18,
      vy: -8 - Math.random() * 18,
      phase: Math.random() * Math.PI * 2,
      size: Math.random() < 0.55 ? 2 : 3
    });
  }

  function easeOutCubic(t) {
    t = Math.max(0, Math.min(1, t));
    return 1 - Math.pow(1 - t, 3);
  }

  function easeInQuad(t) {
    t = Math.max(0, Math.min(1, t));
    return t * t;
  }

  function drawTintedImage(ctx, drawFn, dw, dh, tintColor, oyOffset, smooth) {
    const pad = 12;
    const tw = Math.min(tintCanvas.width, Math.ceil(dw) + pad * 2);
    const th = Math.min(tintCanvas.height, Math.ceil(dh) + pad * 2);
    tintCtx.clearRect(0, 0, tw, th);
    tintCtx.globalCompositeOperation = "source-over";
    tintCtx.imageSmoothingEnabled = !!smooth;
    drawFn(tintCtx, pad, pad);
    tintCtx.globalCompositeOperation = "source-atop";
    tintCtx.fillStyle = tintColor;
    tintCtx.fillRect(0, 0, tw, th);
    tintCtx.globalCompositeOperation = "source-over";
    ctx.imageSmoothingEnabled = !!smooth;
    ctx.drawImage(tintCanvas, 0, 0, tw, th, -dw / 2 - pad, -dh - pad + (oyOffset || 0), tw, th);
  }

  function drawPanorama(ctx, stage, camera) {
    if (stage.field) {
      const image=PTD.Assets.getImage(stage.bg);
      if (!image.naturalWidth) return false;
      const zoom=1.32, progress=Math.max(0,Math.min(1,camera/(stage.worldWidth-LW)));
      ctx.drawImage(image,-progress*LW*(zoom-1),GROUND_Y*(1-zoom),LW*zoom,LH*zoom);
      return true;
    }
    if (!stage.panorama) return false;
    const images = stage.panorama.map(url => PTD.Assets.getImage(url));
    if (!images.every(img => img.complete && img.naturalWidth > 0)) return false;
    const tileWidth = LH * images[0].naturalWidth / images[0].naturalHeight;
    const progress = Math.max(0, Math.min(1, camera / (stage.worldWidth - LW)));
    const offset = progress * (tileWidth * images.length - LW);
    ctx.imageSmoothingEnabled = true;
    for (let i = 0; i < images.length; i++) {
      const left = Math.round(tileWidth * i - offset);
      const right = Math.round(tileWidth * (i + 1) - offset);
      if (right > 0 && left < LW) ctx.drawImage(images[i], left, 0, right - left, LH);
    }
    return true;
  }

  // Seamless Mirrored-Tile Side-Scrolling Parallax Backdrop (ASTLIBRA feel!)
  function renderBackground(ctx, stageDef, timeSec, camX) {
    const img = PTD.Assets.getImage(stageDef.bg);
    ctx.fillStyle = "#12131c";
    ctx.fillRect(0, 0, LW, LH);

    if (!drawPanorama(ctx, stageDef, camX || 0) && img && img.complete && img.naturalWidth > 0) {
      const cover = Math.max(LW / img.naturalWidth, LH / img.naturalHeight);
      const bw = Math.ceil(img.naturalWidth * cover);
      const bh = Math.ceil(img.naturalHeight * cover);
      const scroll = (camX || 0) * 0.62;
      const firstTile = Math.floor(scroll / bw);
      const startDrawX = -(scroll - firstTile * bw);

      ctx.imageSmoothingEnabled = true;
      for (let i = 0; i <= 2; i++) {
        const tileIdx = firstTile + i;
        const dx = Math.round(startDrawX + i * bw);
        if (dx > LW) break;
        ctx.save();
        if (Math.abs(tileIdx) % 2 === 1) {
          // Seamless horizontal mirror on odd tiles -> zero visible seam across 5600px!
          ctx.translate(dx + bw, LH - bh);
          ctx.scale(-1, 1);
          ctx.drawImage(img, 0, 0, bw, bh);
        } else {
          ctx.drawImage(img, dx, LH - bh, bw, bh);
        }
        ctx.restore();
      }
    }

    // Drifting ambient lantern dust / embers (screen-wrapped with gentle parallax)
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pxShift = (camX || 0) * 0.85;
    for (const m of motes) {
      const mx = (((m.x + timeSec * m.vx - pxShift) % LW) + LW) % LW;
      const my = (((m.y + timeSec * m.vy) % 380) + 380) % 380 + 70;
      const a = 0.22 + 0.55 * (0.5 + 0.5 * Math.sin(timeSec * 3.4 + m.phase));
      ctx.fillStyle = stageDef.moteColor || "#ffd86b";
      ctx.globalAlpha = a;
      ctx.fillRect(Math.round(mx), Math.round(my), m.size, m.size);
    }
    ctx.restore();
  }

  // 1.0x World-Space Bridge Lanterns, Stone Bollards & Zone Mileposts (gives crisp running speed feel!)
  function renderWorldProps(ctx, stageDef, timeSec, camX, worldWidth) {
    if (stageDef.field || worldWidth <= 1500) return;

    ctx.save();
    const minX = camX - 140;
    const maxX = camX + LW + 140;

    if (!stageDef.panorama) {
      // Stone floor speed seams every 140px (1.0x ground tracking)
      ctx.fillStyle = "rgba(18, 22, 26, 0.34)";
      for (let x = 80; x < worldWidth; x += 140) {
        if (x < minX || x > maxX) continue;
        ctx.fillRect(x, GROUND_Y + 6, 36, 4);
        ctx.fillRect(x + 48, GROUND_Y + 18, 22, 3);
      }

      // Hope Town Wrought-Iron Streetlamps & Mileposts every 520px
      for (let lx = 360; lx < worldWidth - 180; lx += 520) {
        if (lx < minX || lx > maxX) continue;

        // Stone bollard at lamp base
        ctx.fillStyle = "#262b30";
        ctx.fillRect(lx - 9, GROUND_Y - 18, 18, 20);
        ctx.fillStyle = "#485257";
        ctx.fillRect(lx - 7, GROUND_Y - 16, 14, 4);

        // Tall iron lamp post
        ctx.fillStyle = "#191b24";
        ctx.fillRect(lx - 3, GROUND_Y - 164, 6, 148);
        ctx.fillStyle = "#363b4a";
        ctx.fillRect(lx - 1, GROUND_Y - 162, 2, 144);
        // Curved bracket
        ctx.fillRect(lx - 3, GROUND_Y - 160, 26, 4);
        // Lantern box
        const gx = lx + 17;
        const gy = GROUND_Y - 146;
        ctx.fillStyle = "#1a1b24";
        ctx.fillRect(gx - 8, gy - 12, 16, 24);
        ctx.fillStyle = "#f5a832";
        ctx.fillRect(gx - 5, gy - 8, 10, 16);
        ctx.fillStyle = "#fff4bd";
        ctx.fillRect(gx - 2, gy - 5, 4, 10);

        // Warm lantern glow halo
        const flick = 0.88 + Math.sin(timeSec * 6.5 + lx * 0.01) * 0.1;
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        const grad = ctx.createRadialGradient(gx, gy, 4, gx, gy, 95 * flick);
        grad.addColorStop(0, "rgba(255, 224, 120, 0.48)");
        grad.addColorStop(0.45, "rgba(245, 168, 50, 0.16)");
        grad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(gx, gy, 95 * flick, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

    }

    // Glowing Boss Gate Portal at the far right end of the 5600px bridge
    const gateX = worldWidth - 78;
    if (gateX >= minX && gateX <= maxX) {
      const pulse = 0.75 + 0.25 * Math.sin(timeSec * 4.5);
      ctx.save();
      ctx.fillStyle = "#222630";
      ctx.fillRect(gateX - 42, GROUND_Y - 196, 16, 198);
      ctx.fillRect(gateX + 26, GROUND_Y - 196, 16, 198);
      ctx.fillRect(gateX - 48, GROUND_Y - 210, 96, 18);
      ctx.globalCompositeOperation = "lighter";
      const g = ctx.createRadialGradient(gateX, GROUND_Y - 96, 10, gateX, GROUND_Y - 96, 90);
      g.addColorStop(0, `rgba(255, 224, 120, ${0.42 * pulse})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(gateX - 70, GROUND_Y - 190, 140, 190);
      ctx.restore();
    }

    ctx.restore();
  }

  // Pick multi-frame { atlasKey, frameIdx } utilizing BOTH main + Prep atlases for fluid motion!

  const motionClips = {
"sword": {
"slash1": [
0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,0
],"slash2": [
10,18,19,20,21,22,23,24,25,26,15,27,28,29,30,31,19,32,33,0
],"slash3": [
19,34,35,36,37,21,38,39,40,41,42,43,10,44,45,46,47,48,49,50,0,0,0,0
],"upSlash": [
0,1,2,51,15,52,53,54,55,56,57,21,58,59,60,61,62,63,15,16,17,0
],"airSlash": [
15,35,64,4,5,6,7,8,9,10,65,66,67,15,16,17,0
],"plunge": [
15,68,69,70,21,71,38,72,39,73,40,74,41,75,42,76,43,77,10,78,79,80,81,82,83,15,16,17,0
],"skillSlash": [
0,84,85,2,3,4,86,87,88,89,19,90,20,91,21,92,93,94,95,96,2,97,3,98,4,99,100,101,102,103,21,104,105,106,107,10,44,45,46,47,48,49,50,0
],"skillVortex": [
0,1,2,3,4,108,109,110,111,21,104,105,106,107,10,112,113,114,115,116,4,99,100,101,102,103,21,117,118,119,120,15,121,122,123,124,125,126,0
],"skillRain": [
0,127,128,129,19,130,131,132,133,15,15,15,15,15,15,15,15,15,15,15,15,15,134,135,136,137,0
],"dash": [
0,1,2,138,139,139,139,139,139,140,141,142,0
],"jump": [
0,1,2,143,144,15,145,146,147,10,148,149,15
],"land": [
15,146,10,150,151,152,153,0
],"walk": [
154,155,156,157,158,159,160,161,162,163,164,165,166,167,168,169
],"riposte": [
0,84,85,2,3,4,138,139,86,87,88,89,92,93,94,95,96,99,100,101,102,103,51,53,55,57,59,61,21,38,39,40,41,42,43,10,44,45,46,47,48,49,50,50,0
]
},"thief": {
"slash1": [
0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,0
],"slash2": [
10,18,19,20,21,22,23,24,25,26,15,27,28,29,30,31,32,33,34,0
],"slash3": [
15,35,36,37,38,10,39,40,41,42,43,44,21,45,46,47,48,49,50,51,0,0,0,0
],"upSlash": [
0,1,2,52,15,53,54,55,56,57,58,21,59,60,61,62,63,64,15,16,17,0
],"airSlash": [
15,19,65,4,5,6,7,8,9,10,66,67,68,15,16,17,0
],"plunge": [
15,69,70,71,21,72,73,74,75,76,77,78,79,80,81,82,83,84,10,85,86,87,88,89,90,15,16,17,0
],"skillSlash": [
0,91,92,2,3,4,93,94,95,96,19,97,20,98,21,99,100,101,102,103,2,104,3,105,4,106,107,108,109,110,21,111,112,113,114,10,115,116,117,118,119,120,121,0
],"skillVortex": [
0,1,2,3,4,122,123,124,125,21,111,112,113,114,10,126,127,128,129,130,4,106,107,108,109,110,21,131,132,133,134,15,135,136,137,138,139,140,0
],"skillRain": [
0,141,142,143,19,144,145,146,147,15,15,15,15,15,15,15,15,15,15,15,15,15,148,149,150,151,0
],"dash": [
0,1,2,152,70,70,70,70,70,153,154,155,0
],"jump": [
0,1,2,156,157,15,158,159,160,10,161,162,15
],"land": [
15,159,10,163,164,165,166,0
],"walk": [
167,168,169,170,171,172,173,174,175,176,177,178,179,180,181,182
]
},"fighter": {
"slash1": [
0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,0
],"slash2": [
15,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,2,33,34,0
],"slash3": [
2,35,19,36,37,27,38,39,40,41,42,43,10,44,45,46,47,48,49,50,0,0,0,0
],"upSlash": [
0,51,52,53,21,54,55,56,57,58,59,60,61,62,63,64,65,66,2,33,34,0
],"airSlash": [
67,19,68,4,5,6,7,8,9,10,69,70,71,2,33,34,0
],"plunge": [
67,72,60,73,27,74,38,75,39,76,40,77,41,78,42,79,43,80,10,81,82,83,84,85,86,15,16,17,0
],"skillSlash": [
0,87,88,2,3,4,89,90,91,92,19,93,20,94,21,95,96,97,98,99,2,100,3,101,4,102,103,104,105,106,21,107,108,109,110,10,44,45,46,47,48,49,50,0
],"skillVortex": [
0,1,2,3,4,111,112,113,114,21,107,108,109,110,10,115,116,117,118,119,4,102,103,104,105,106,21,120,121,122,123,27,124,125,126,127,128,129,0
],"skillRain": [
0,130,131,132,19,133,134,135,136,21,21,21,21,21,21,21,21,21,137,24,138,27,139,140,141,142,0
],"dash": [
0,1,2,143,15,15,15,15,15,144,145,146,0
],"jump": [
0,1,2,147,148,21,149,150,151,10,152,153,15
],"land": [
15,154,10,155,156,157,158,0
],"walk": [
159,160,161,162,163,164,165,166,167,168,169,170,171,172,173,174
]
},"goblin": {
"walk": [
0,1,2,3,4,5,6,7,8,9,10,11
],"attack": [
12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27
],"hurt": [
28,29,30,31
]
},"stonegate": {
"walk": [
0,1,2,3,4,5,6,7,8,9,10,11
],"attack": [
12,13,14,15,16,17,18,18,18,18,19,19,19,19,19,20,21,18,22,23,12
],"crit": [
12,13,14,15,16,17,18,18,18,18,24,24,24,24,24,25,26,18,22,23,12
]
},"axefiend": {
"walk": [
0,1,2,3,4,5,6,7,8,9,10,11
],"attack": [
12,13,14,15,16,17,18,18,18,18,19,19,19,19,19,20,21,18,22,23,12
],"crit": [
12,13,14,15,16,17,18,18,18,18,24,24,24,24,24,25,26,18,22,23,12
]
},"ashgate": {
"walk": [
0,1,2,3,4,5,6,7,8,9,10,11
],"attack": [
12,13,14,15,16,17,18,18,18,18,19,19,19,19,19,20,21,18,22,23,12
],"crit": [
12,13,14,15,16,17,18,18,18,18,24,24,24,24,24,25,26,18,22,23,12
]
}
};
  function motionCell(id, clip, frame) {
    const frames = motionClips[id]?.[clip];
    if (!frames) return null;
    const image = PTD.Assets.getImage('assets/motion/' + id + '.webp');
    if (!image.complete || !image.naturalWidth) return null;
    const n = frames[Math.min(frames.length - 1, Math.max(0, Math.floor(frame)))];
    return {image, x: (n % 16) * 240, y: Math.floor(n / 16) * 168, w: 240, h: 168};
  }
  function heroMotion(id, p, time) {
    if (p.state === 'idle' || p.state === 'walk' || p.state === 'run') {
      if (!p.onGround) return motionCell(id,'jump', Math.max(0, (p.vy + 595) / 96));
      if (p.landSquashTimer > 0) return motionCell(id,'land',(1 - p.landSquashTimer / 0.12) * 7);
    }
    if (p.state === 'run' && p.onGround && id==='sword') {
      const image=PTD.Assets.getImage('assets/fields/sword-run.webp');
      if(image.naturalWidth)return {image,x:240*(Math.floor(p.runPhase||0)%6),y:0,w:240,h:168};
    }
    if (p.state === 'walk' && p.onGround) return motionCell(id, 'walk', (time * 26) % 16);
    if (p.state === 'dash') return motionCell(id, 'dash', p.stateFrame || 0);
    if (p.state === 'riposte') {
      const rFrames = motionClips[id]?.riposte;
      return rFrames && motionCell(id, 'riposte', Math.round((p.stateProgress || 0) * (rFrames.length - 1)));
    }
    if (p.state !== 'attack' && p.state !== 'skill') return null;
    const frames = motionClips[id][p.currentMove];
    return frames && motionCell(id, p.currentMove, Math.round((p.stateProgress || 0) * (frames.length - 1)));
  }
  function enemyMotion(e, time) {
    const id = e.enemyType;
    if (e.isBoss && e.parryStaggerTimer > 0) return null;
    if (!e.isBoss && e.stunTimer > 0) return motionCell(id, 'hurt', Math.min(3, e.stunTimer * 18));
    if (e.state === 'walk') return motionCell(id, 'walk', (time * (e.isBoss ? 17 : 24) + e.id) % 12);
    if (e.state !== 'attack') return null;
    const key = e.isBoss && e.isHeavyAttack ? 'crit' : 'attack';
    const frames = motionClips[id]?.[key];
    if (!frames) return null;
    const spec=e.spec, contact=10, f=e.stateFrame, hit=spec.startupF;
    const index=f < hit ? contact*f/hit : contact+(frames.length-1-contact)*(f-hit)/(spec.activeF+spec.recF);
    return motionCell(id,key,index);
  }
  function getHeroAtlasPose(heroId, p, timeSec) {
    const s = p.state;
    const t = p.stateProgress || 0;
    const m = p.currentMove;

    if (!p.onGround && (s === "idle" || s === "walk" || s === "run")) {
      return {key:heroId, idx:p.vy < 0 ? (heroId === "fighter" ? 3 : 2) : 5};
    }
    if (heroId === "sword") {
      if (s === "idle") return { key: "sword", idx: 0 };
      if (s === "run") {
        const seq = [6, 6, 5, 2];
        return { key: "sword", idx: seq[Math.floor(timeSec * 18) % seq.length] };
      }
      if (s === "walk") {
        // 4-frame dynamic running stride cycle!
        const seq = [6, 5, 0, 2];
        return { key: "sword", idx: seq[Math.floor(timeSec * 12) % seq.length] };
      }
      if (s === "dash") return { key: "sword", idx: 6 };
      if (s === "shield" || s === "hurt") return { key: "sword", idx: 5 };
      if (s === "attack") {
        if (m === "slash1") {
          const seq = [7, 8, 9, 6, 1, 4];
          return { key: "sword", idx: seq[Math.min(seq.length - 1, Math.floor(t * seq.length))] };
        }
        if (m === "slash2") {
          const seq = [10, 3, 2, 4, 5];
          return { key: "sword", idx: seq[Math.min(seq.length - 1, Math.floor(t * seq.length))] };
        }
        if (m === "slash3") {
          const seq = [8, 11, 12, 6, 1, 4];
          return { key: "sword", idx: seq[Math.min(seq.length - 1, Math.floor(t * seq.length))] };
        }
        if (m === "upSlash") {
          const seq = [10, 3, 2, 1, 5];
          return { key: "sword", idx: seq[Math.min(seq.length - 1, Math.floor(t * seq.length))] };
        }
        if (m === "airSlash") {
          const seq = [3, 1, 4, 2];
          return { key: "sword", idx: seq[Math.min(seq.length - 1, Math.floor(t * seq.length))] };
        }
        if (m === "plunge") {
          const seq = [2, 12, 1, 4];
          return { key: "sword", idx: seq[Math.min(seq.length - 1, Math.floor(t * seq.length))] };
        }
      }
      if (s === "skill") {
        if (m === "skillSlash") {
          const seq = [9, 11, 12, 6, 1, 4, 2, 4];
          return { key: "sword", idx: seq[Math.min(seq.length - 1, Math.floor(t * seq.length))] };
        }
        if (m === "skillRain") return { key: "sword", idx: t < 0.35 ? 3 : t < 0.7 ? 2 : 4 };
        if (m === "skillVortex") {
          const seq = [1, 4, 2, 6];
          return { key: "sword", idx: seq[Math.floor(t * 16) % seq.length] };
        }
      }
      // Airborne idle jump/fall poses
      if (!p.onGround) return { key: "sword", idx: p.vy < 0 ? 2 : 5 };
      return { key: "sword", idx: 0 };
    }

    if (heroId === "thief") {
      if (s === "idle") return { key: "thief", idx: 0 };
      if (s === "walk") {
        const seq = [
          { key: "thief", idx: 3 },
          { key: "thiefPrep", idx: 3 },
          { key: "thief", idx: 5 },
          { key: "thiefPrep", idx: 2 }
        ];
        return seq[Math.floor(timeSec * 14) % seq.length];
      }
      if (s === "dash") return { key: "thief", idx: 3 };
      if (s === "shield" || s === "hurt") return { key: "thief", idx: 5 };
      if (s === "attack") {
        const seq =
          m === "slash2" || m === "upSlash"
            ? [
                { key: "thiefPrep", idx: 4 },
                { key: "thiefPrep", idx: 5 },
                { key: "thief", idx: 2 },
                { key: "thief", idx: 4 },
                { key: "thief", idx: 5 }
              ]
            : [
                { key: "thiefPrep", idx: 1 },
                { key: "thiefPrep", idx: 3 },
                { key: "thief", idx: 1 },
                { key: "thief", idx: 4 },
                { key: "thief", idx: 5 }
              ];
        return seq[Math.min(seq.length - 1, Math.floor(t * seq.length))];
      }
      if (s === "skill") {
        const seq = [
          { key: "thiefPrep", idx: 5 },
          { key: "thief", idx: 3 },
          { key: "thief", idx: 1 },
          { key: "thief", idx: 4 }
        ];
        return seq[Math.floor(t * 14) % seq.length];
      }
      if (!p.onGround) return { key: "thief", idx: p.vy < 0 ? 2 : 5 };
      return { key: "thief", idx: 0 };
    }

    // Fighter (18 real frames across fighter + fighterPrep!)
    if (s === "idle") return { key: "fighter", idx: 0 };
    if (s === "walk") {
      const seq = [
        { key: "fighter", idx: 6 },
        { key: "fighter", idx: 7 },
        { key: "fighter", idx: 5 },
        { key: "fighterPrep", idx: 2 }
      ];
      return seq[Math.floor(timeSec * 11) % seq.length];
    }
    if (s === "dash") return { key: "fighter", idx: 7 };
    if (s === "shield" || s === "hurt") return { key: "fighter", idx: 5 };
    if (s === "attack") {
      const seq =
        m === "slash3" || m === "plunge"
          ? [
              { key: "fighterPrep", idx: 4 },
              { key: "fighterPrep", idx: 5 },
              { key: "fighter", idx: 9 },
              { key: "fighter", idx: 10 },
              { key: "fighter", idx: 4 },
              { key: "fighter", idx: 11 }
            ]
          : [
              { key: "fighterPrep", idx: 1 },
              { key: "fighterPrep", idx: 3 },
              { key: "fighter", idx: 2 },
              { key: "fighter", idx: 1 },
              { key: "fighter", idx: 4 },
              { key: "fighter", idx: 5 }
            ];
      return seq[Math.min(seq.length - 1, Math.floor(t * seq.length))];
    }
    if (s === "skill") {
      const seq = [
        { key: "fighterPrep", idx: 5 },
        { key: "fighter", idx: 8 },
        { key: "fighter", idx: 10 },
        { key: "fighter", idx: 1 },
        { key: "fighter", idx: 4 },
        { key: "fighter", idx: 11 }
      ];
      return seq[Math.floor(t * 14) % seq.length];
    }
    if (!p.onGround) return { key: "fighter", idx: p.vy < 0 ? 3 : 5 };
    return { key: "fighter", idx: 0 };
  }

  function renderHero(ctx, player, heroDef, timeSec, overrideAlpha, overrideTint) {
    const baked = heroMotion(heroDef.id, player, timeSec);
    const pose = baked ? null : getHeroAtlasPose(heroDef.id, player, timeSec);
    const atlas = baked ? baked.image : PTD.Assets.getImage('assets/v6/atlases/' + pose.key + '.png');
    if (!atlas || !atlas.complete || !atlas.naturalWidth) return;
    const fr = baked || PTD.Assets.V6_FRAMES[pose.key][pose.idx];
    const scale = 190 / (baked ? 143 : PTD.Assets.V6_FRAMES[heroDef.id][0].h);
    const dw = fr.w * scale;
    const dh = fr.h * scale;

    if (overrideAlpha === undefined) {
      const heightOff = Math.max(0, GROUND_Y - player.y);
      const sScale = Math.max(0.4, 1 - heightOff / 280);
      ctx.save();
      ctx.fillStyle = "rgba(8, 8, 16, 0.42)";
      ctx.beginPath();
      ctx.ellipse(player.x, GROUND_Y + 4, 42 * sScale, 9 * sScale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    let bobY = 0;
    let lean = 0;
    let sx = 1;
    let sy = 1;

    if (player.landSquashTimer > 0) {
      const k = player.landSquashTimer / 0.12;
      sx = 1 + 0.16 * k;
      sy = 1 - 0.14 * k;
    } else if (player.state === "run" && player.onGround) {
      // Forward lean and lift are already drawn into the six running poses.
      bobY=-Math.abs(Math.sin((player.runPhase||0)*Math.PI/3))*1.2;
    } else if (player.state === "walk" && player.onGround) {
      bobY = -Math.abs(Math.sin(timeSec * 11.78)) * 2;
      lean = 0.085;
      sx = 1 + Math.sin(timeSec * 26) * 0.03;
      sy = 1 - Math.sin(timeSec * 26) * 0.03;
    } else if (player.state === "idle" && player.onGround) {
      sy = 1 + Math.sin(timeSec * 4.2) * 0.016;
      sx = 1 - Math.sin(timeSec * 4.2) * 0.01;
    } else if (!player.onGround) {
      lean = player.vy < 0 ? 0.1 : -0.06;
      sy = player.vy < -150 ? 1.09 : 0.95;
      sx = 2 - sy;
    } else if (player.state === "dash") {
      lean = 0.18;
      sx = 1.14;
      sy = 0.88;
    } else if (player.state === "attack" && player.stateProgress > 0.22 && player.stateProgress < 0.68) {
      lean = 0.11;
      sx = 1.09;
      sy = 0.93;
    }

    // Double-jump 360° airborne somersault!
    const flipSpin = player.doubleJumpSpin > 0 ? (1 - player.doubleJumpSpin / 0.28) * Math.PI * 2 : 0;

    ctx.save();
    ctx.translate(Math.round(player.x), Math.round(player.y + bobY));
    ctx.scale(player.facing * sx, sy);
    if (flipSpin > 0) {
      ctx.translate(0, -dh * 0.48);
      ctx.rotate(flipSpin);
      ctx.translate(0, dh * 0.48);
    } else {
      ctx.rotate(lean);
    }
    if (overrideAlpha !== undefined) ctx.globalAlpha = overrideAlpha;

    if (baked) ctx.translate(0, 8 * scale);
    else if (pose.idx === 0 && heroDef.id !== 'fighter') {
      ctx.translate(dw * (0.5 - (heroDef.id === 'sword' ? 0.65 : 0.52)), 0);
    }
    const tint = overrideTint || (player.hitFlashTimer > 0 ? "#ffffff" : null);
    const drawFrame = (c, ox, oy) => {
      c.imageSmoothingEnabled = false;
      c.drawImage(atlas, fr.x, fr.y, fr.w, fr.h, ox, oy, dw, dh);
    };

    if (tint) drawTintedImage(ctx, drawFrame, dw, dh, tint);
    else drawFrame(ctx, -dw / 2, -dh);

    ctx.restore();

    if (overrideAlpha === undefined && player.state === "shield") {
      ctx.save();
      const isJust = player.justGuardTimer > 0;
      ctx.strokeStyle = isJust ? "#ffe382" : "#78d8ff";
      ctx.shadowColor = isJust ? "#ffe382" : "#78d8ff";
      ctx.shadowBlur = 16;
      ctx.lineWidth = isJust ? 5.5 : 4;
      ctx.beginPath();
      const cx = player.x + player.facing * 28;
      const cy = player.y - 84;
      ctx.arc(cx, cy, 52, player.facing > 0 ? -1.15 : Math.PI - 1.15, player.facing > 0 ? 1.15 : Math.PI + 1.15);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Render Human Faction Warriors & Bosses (with dynamic cel-shaded multi-phase combat choreography!)
  function renderEnemy(ctx, e, timeSec, overrideTint) {
    const assetId = e.enemyType;
    const baked = e.spec.role ? PTD.Field.cell(e) : enemyMotion(e, timeSec);
    if (e.spec.role && !baked) return;
    let img = baked?.image;
    if (!img) return;
    if (!img.complete || !img.naturalWidth) return;

    const isHuman = !!(baked && baked.humanSprite) || !!e.spec.humanSprite;
    const baseH = e.spec.baseH || (e.isBoss ? 236 : 188);
    const targetH = e.isElite ? Math.round(baseH * 1.13) : baseH;
    const dh = targetH;
    const dw = dh * (baked ? baked.w / baked.h : img.naturalWidth / img.naturalHeight);
    const footOff = isHuman ? dh * 0.041 : targetH * 0.03;

    const heightOff = Math.max(0, GROUND_Y - e.y);
    const sScale = Math.max(0.35, 1 - heightOff / 300);
    ctx.save();
    ctx.fillStyle = "rgba(8, 8, 16, 0.46)";
    ctx.beginPath();
    ctx.ellipse(e.x, GROUND_Y + 4, (e.isBoss ? 64 : e.isElite ? 48 : 40) * sScale, (e.isBoss ? 12 : 8.5) * sScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Rich dynamic multi-phase motion choreography tailored for human cel-shaded warriors!
    let bobY = 0;
    let lungeX = 0;
    let lean = 0;
    let sx = 1;
    let sy = 1;

    const isAgile = e.spec.faction === "assassin" || e.spec.faction === "bounty" || e.spec.role === "ambush";
    const isRanged = e.spec.role === "ranged";

    if (e.isBoss && e.parryStaggerTimer > 0) {
      // Clear staggered kneel/recoil pose after Perfect Guard!
      lean = -0.22;
      bobY = 12;
      lungeX = -10;
      sx = 0.94;
      sy = 0.92;
    } else if (!e.isBoss && e.stunTimer > 0) {
      // Dramatic juggle / recoil tumble!
      lean = e.onGround ? -0.22 : Math.max(-0.55, Math.min(0.45, e.vy * 0.0012 - 0.15));
      sx = 0.93;
      sy = 1.07;
    } else if (e.state === "attack") {
      if (e.stateProgress < 0.46) {
        // Readable wind-up coil back (or bow draw recoil)!
        const k = e.stateProgress / 0.46;
        lean = (isRanged ? -0.14 : -0.24) * k;
        lungeX = (isRanged ? -8 : -12) * k;
        sx = 1 - 0.08 * k;
        sy = 1 + 0.08 * k;
        bobY = (isRanged ? 2 : 5) * k;
      } else if (e.stateProgress < 0.74) {
        // Snappy forward strike lunge or sharp bow release!
        lean = isRanged ? -0.05 : 0.26;
        lungeX = isRanged ? -4 : e.isBoss ? 26 : 18;
        sx = isRanged ? 1.04 : 1.14;
        sy = isRanged ? 0.97 : 0.9;
      } else {
        const k = (e.stateProgress - 0.74) / 0.26;
        lean = (isRanged ? 0 : 0.12) * (1 - k);
        lungeX = (isRanged ? 0 : 8) * (1 - k);
      }
    } else if (e.state === "walk" && e.onGround) {
      const freq = e.isBoss ? 7.5 : isAgile ? 13.5 : 10.5;
      const cyc = timeSec * freq + e.id * 1.7;
      bobY = -Math.abs(Math.sin(cyc)) * (e.isBoss ? 5.5 : isAgile ? 8.5 : 6);
      lean = (isAgile ? 0.12 : 0.06) + Math.sin(cyc) * 0.055;
      sx = 1 + Math.cos(cyc * 2) * 0.035;
      sy = 1 - Math.cos(cyc * 2) * 0.035;
    } else if (e.onGround) {
      sy = 1 + Math.sin(timeSec * 3.8 + e.id) * 0.018;
      sx = 1 - Math.sin(timeSec * 3.8 + e.id) * 0.01;
    }

    // Boss Phase 2 Enrage / Parry Stagger Aura & Elite Golden Aura!
    if (((e.isBoss && (e.enraged || e.parryStaggerTimer > 0)) || e.isElite) && !overrideTint) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const auraR = (e.isBoss ? 124 : 84) + Math.sin(timeSec * 12) * 10;
      const g = ctx.createRadialGradient(e.x, e.y - targetH * 0.48, 10, e.x, e.y - targetH * 0.48, auraR);
      if (e.isBoss && e.parryStaggerTimer > 0) {
        g.addColorStop(0, "rgba(120, 230, 255, 0.44)");
        g.addColorStop(0.55, "rgba(255, 227, 130, 0.2)");
      } else if (e.isBoss) {
        g.addColorStop(0, "rgba(255, 64, 52, 0.42)");
        g.addColorStop(0.55, "rgba(255, 110, 30, 0.16)");
      } else {
        g.addColorStop(0, "rgba(255, 204, 72, 0.34)");
        g.addColorStop(0.55, "rgba(255, 130, 40, 0.12)");
      }
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(e.x, e.y - targetH * 0.48, auraR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const jitterX =
      e.hitFlashTimer > 0
        ? Math.sin(timeSec * 160) * 5.5
        : e.isBoss && e.parryStaggerTimer > 0
        ? Math.sin(timeSec * 42) * 2.5
        : 0;

    ctx.save();
    ctx.translate(Math.round(e.x + jitterX + e.facing * lungeX), Math.round(e.y + bobY));
    ctx.scale(e.facing * sx, sy);
    ctx.rotate(lean);

    const tint = overrideTint || (e.hitFlashTimer > 0 ? "#ffffff" : null);
    const drawImg = (c, ox, oy) => {
      c.imageSmoothingEnabled = isHuman;
      if (baked && !isHuman) c.drawImage(img, baked.x, baked.y, baked.w, baked.h, ox, oy, dw, dh);
      else c.drawImage(img, ox, oy, dw, dh);
    };

    if (tint) drawTintedImage(ctx, drawImg, dw, dh, tint, footOff, isHuman);
    else drawImg(ctx, -dw / 2, -dh + footOff);

    // Attack Telegraph glint star (blazing crimson for Heavy/Lunge/Shockwave strikes, bright gold/violet for ranged!)
    if (e.state === "attack" && e.stateProgress > 0.2 && e.stateProgress < 0.48 && !overrideTint) {
      const k = (e.stateProgress - 0.2) / 0.28;
      const gx = dw * 0.16;
      const gy = -dh * 0.56;
      const isDanger = e.isHeavyAttack || e.attackKind === "lunge" || e.attackKind === "shockwave";
      const r = (isDanger ? 16 : 11) + Math.sin(k * Math.PI) * (isDanger ? 26 : 18);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = isDanger ? "#ff3844" : e.spec.color || "#ffd859";
      ctx.fillRect(gx - r, gy - 2.5, r * 2, 5);
      ctx.fillRect(gx - 2.5, gy - r, 5, r * 2);
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(gx, gy, isDanger ? 7 : 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();

    // Heavy/Lunge "危" Danger Indicator above enemy!
    if (e.state === "attack" && (e.isHeavyAttack || e.attackKind === "lunge" || e.attackKind === "shockwave") && e.stateProgress < 0.45 && !overrideTint) {
      ctx.save();
      ctx.font = '900 22px "Microsoft YaHei", sans-serif';
      ctx.textAlign = "center";
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#1a060a";
      ctx.strokeText("危", e.x, e.y - targetH - 12);
      ctx.fillStyle = "#ff3b47";
      ctx.fillText("危", e.x, e.y - targetH - 12);
      ctx.restore();
    }

    // Golden-Crimson Lock-On Execution Sigil when Just-Guard Riposte is READY on this enemy!
    if (e.riposteMarked && !overrideTint) {
      const cy = e.y - targetH * 0.52;
      const pulse = 1 + Math.sin(timeSec * 18) * 0.12;
      ctx.save();
      ctx.translate(e.x, cy);
      ctx.rotate(timeSec * 3.2);
      ctx.strokeStyle = "#ffd859";
      ctx.shadowColor = "#ff4757";
      ctx.shadowBlur = 16;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 36 * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#ff4757";
      ctx.lineWidth = 2;
      ctx.strokeRect(-22 * pulse, -22 * pulse, 44 * pulse, 44 * pulse);
      ctx.restore();

      ctx.save();
      ctx.font = '900 16px "Microsoft YaHei", sans-serif';
      ctx.textAlign = "center";
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#14080e";
      ctx.strokeText("⚡ 按 J 断命处决!", e.x, cy - 48);
      ctx.fillStyle = "#ffe382";
      ctx.fillText("⚡ 按 J 断命处决!", e.x, cy - 48);
      ctx.restore();
    }

    // Alert "!" icon when a patrolling goblin spots the hero
    if (e.alertTimer > 0 && !overrideTint) {
      ctx.save();
      ctx.font = '900 22px "Microsoft YaHei", sans-serif';
      ctx.textAlign = "center";
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#14111b";
      ctx.strokeText("!", e.x, e.y - targetH - 16);
      ctx.fillStyle = "#ff5c5c";
      ctx.fillText("!", e.x, e.y - targetH - 16);
      ctx.restore();
    }

    // Floating HP bar (shown when damaged, aggroed, or Elite)
    if (!e.isBoss && !overrideTint && (e.hp < e.maxHp || e.aggroed || e.isElite)) {
      const bw = e.isElite ? 74 : 56;
      const bx = e.x - bw / 2;
      const by = e.y - targetH - 6;
      ctx.fillStyle = "rgba(10, 10, 16, 0.85)";
      ctx.fillRect(bx - 1, by - 1, bw + 2, e.isElite ? 8 : 7);
      ctx.fillStyle = e.isElite ? "#f5b83d" : "#e04646";
      ctx.fillRect(bx, by, bw * Math.max(0, e.hp / e.maxHp), e.isElite ? 6 : 5);
      if (e.isElite) {
        ctx.font = '800 11px "Microsoft YaHei", sans-serif';
        ctx.textAlign = "center";
        ctx.lineWidth = 3;
        ctx.strokeStyle = "#14111b";
        ctx.strokeText(e.name, e.x, by - 4);
        ctx.fillStyle = "#ffe382";
        ctx.fillText(e.name, e.x, by - 4);
      }
    }
  }

  // Diagonal HD Portrait Cut-In Banner
  function renderPortraitCutIn(ctx, cutin, timeSec) {
    if (!cutin) return;
    const prog = 1 - cutin.life / cutin.maxLife;
    const inK = easeOutCubic(Math.min(1, prog / 0.18));
    const outK = prog > 0.78 ? easeInQuad((prog - 0.78) / 0.22) : 0;
    const openScale = inK * (1 - outK);
    if (openScale <= 0.02) return;

    const isRight = !!cutin.fromRight;
    const bandY = LH * 0.42;
    const bandH = 166 * openScale;
    const skew = isRight ? 20 : -20;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, bandY - bandH / 2 + skew);
    ctx.lineTo(LW, bandY - bandH / 2 - skew);
    ctx.lineTo(LW, bandY + bandH / 2 - skew);
    ctx.lineTo(0, bandY + bandH / 2 + skew);
    ctx.closePath();

    const grad = ctx.createLinearGradient(0, bandY - 85, LW, bandY + 85);
    grad.addColorStop(0, "#090712");
    grad.addColorStop(0.5, cutin.accentDark || "#3b2608");
    grad.addColorStop(1, "#090712");
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.save();
    ctx.clip();

    for (let i = 0; i < 22; i++) {
      const ly = bandY - 82 + (i * 164) / 22;
      const shift = ((timeSec * 1850 + i * 137) % (LW + 340)) - 170;
      const lx = isRight ? LW - shift : shift;
      const len = 85 + (i % 5) * 52;
      ctx.fillStyle = i % 3 === 0 ? "rgba(255,255,255,0.24)" : cutin.accent;
      ctx.globalAlpha = i % 3 === 0 ? 0.35 : 0.22;
      ctx.fillRect(lx, ly, len, i % 4 === 0 ? 4 : 2);
    }
    ctx.globalAlpha = 1;

    const pUrl = cutin.portraitPath || `assets/v6/portraits/${cutin.portraitId}.png`;
    const pImg = PTD.Assets.getImage(pUrl);
    if (pImg && pImg.complete && pImg.naturalWidth > 0) {
      const pScale = 1.04 + prog * 0.12;
      const baseW = cutin.isSquarePortrait ? 256 : 420;
      const drawW = baseW * pScale;
      const drawH = drawW * (pImg.naturalHeight / pImg.naturalWidth);
      const slide = (1 - inK) * 140 + outK * 90;
      const pxPos = isRight ? LW * 0.77 + slide : LW * 0.28 - slide;
      const pyPos = bandY - drawH * (cutin.cutFocusY || (cutin.isSquarePortrait ? 0.38 : 0.18));

      const halo = ctx.createRadialGradient(pxPos, bandY, 10, pxPos, bandY, 200);
      halo.addColorStop(0, cutin.accent);
      halo.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalAlpha = 0.4;
      ctx.fillStyle = halo;
      ctx.fillRect(pxPos - 210, bandY - 130, 420, 260);
      ctx.globalAlpha = 1;

      ctx.save();
      ctx.translate(pxPos, pyPos);
      if (isRight) ctx.scale(-1, 1);
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(pImg, -drawW / 2, 0, drawW, drawH);
      ctx.restore();
    }

    const tx = isRight ? 46 : LW * 0.49;
    ctx.font = '900 34px "Microsoft YaHei", sans-serif';
    ctx.fillStyle = "#fff9e2";
    ctx.shadowColor = cutin.accent;
    ctx.shadowBlur = 16;
    ctx.fillText(cutin.title, tx, bandY + 4);
    ctx.shadowBlur = 0;
    ctx.font = isRight ? '700 13px "Microsoft YaHei", sans-serif' : '700 14px "Microsoft YaHei", sans-serif';
    ctx.fillStyle = cutin.accent;
    ctx.fillText(cutin.subtitle, tx + 2, bandY + 30);

    ctx.restore();

    ctx.strokeStyle = cutin.accent;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(0, bandY - bandH / 2 + skew);
    ctx.lineTo(LW, bandY - bandH / 2 - skew);
    ctx.moveTo(0, bandY + bandH / 2 + skew);
    ctx.lineTo(LW, bandY + bandH / 2 - skew);
    ctx.stroke();
    ctx.restore();
  }

  PTD.Renderer = {
    LW,
    LH,
    GROUND_Y,
    renderBackground,
    renderWorldProps,
    renderHero,
    renderEnemy,
    renderPortraitCutIn
  };
})(window.PTD);
