/* Praise Tomorrow - Hope Town Hub Controller (Campaign, Shop, 4-Tab Backpack, 4-Color Growth Board & Story Dialogues) */
window.PTD = window.PTD || {};

PTD.Town = (() => {
  let activeTab = "campaign";
  let shopFilter = "all";
  let bagFilter = "equip";
  let growthFilter = "all"; // 'all' | 'near' | 'milestone'

  // Dialogue state
  let dlgLines = [];
  let dlgIdx = 0;
  let dlgDoneCb = null;

  const townContent = document.getElementById("townContent");
  const townToast = document.getElementById("townToast");
  const dlgOverlay = document.getElementById("dialogueOverlay");
  const dlgSpeaker = document.getElementById("dlgSpeaker");
  const dlgText = document.getElementById("dlgText");
  const dlgPortraitLeft = document.getElementById("dlgPortraitLeft");
  const dlgPortraitRight = document.getElementById("dlgPortraitRight");
  const dlgProgress = document.getElementById("dlgProgress");

  let toastTimer = null;
  function showToast(msg, isError) {
    if (!townToast) return;
    townToast.textContent = msg;
    townToast.classList.toggle("err", !!isError);
    townToast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => townToast.classList.remove("show"), 2300);
  }

  function formatStats(stats) {
    if (!stats) return "";
    const parts = [];
    if (stats.atk) parts.push(`攻击 +${stats.atk}`);
    if (stats.def) parts.push(`防御 +${stats.def}`);
    if (stats.hp) parts.push(`生命 +${stats.hp}`);
    if (stats.crit) parts.push(`暴击 +${stats.crit}%`);
    if (stats.stMax) parts.push(`技力 +${stats.stMax}`);
    if (stats.goldBonus) parts.push(`金币 +${Math.round(stats.goldBonus * 100)}%`);
    return parts.join(" · ");
  }

  function countUnlockableNodes() {
    let n = 0;
    for (const node of PTD.RPG.GROWTH_NODES) {
      if (PTD.RPG.canUnlockNode(node.id).ok) n++;
    }
    return n;
  }

  function updateHeader() {
    const s = PTD.RPG.getSave();
    const expNeed = PTD.RPG.expToNext(s.level);
    document.getElementById("townLvText").textContent = `Lv.${s.level} / ${PTD.RPG.MAX_LEVEL}`;
    document.getElementById("townExpText").textContent =
      s.level >= PTD.RPG.MAX_LEVEL ? "MAX" : `EXP ${s.exp}/${expNeed}`;
    document.getElementById("townGold").textContent = s.gold;
    document.getElementById("townCrR").textContent = s.crystals.r;
    document.getElementById("townCrB").textContent = s.crystals.b;
    document.getElementById("townCrY").textContent = s.crystals.y;
    document.getElementById("townCrG").textContent = s.crystals.g;

    const avail = countUnlockableNodes();
    const badge = document.getElementById("growthBadge");
    if (badge) {
      badge.textContent = avail > 0 ? String(avail) : "";
      badge.classList.toggle("hidden", avail <= 0);
    }

    document.querySelectorAll(".town-nav-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.tab === activeTab);
    });
  }

  // ==================== TAB 1: CAMPAIGN MAP (出征王都) ====================
  function renderCampaign() {
    const s = PTD.RPG.getSave();
    const stats = PTD.RPG.getComputedStats(false);
    const hpPots = PTD.RPG.getHpPotionCount();
    const stPots = PTD.RPG.getStPotionCount();

    const potWarn =
      hpPots === 0
        ? `<span class="prep-warn">⚠️ 生命药水已空！本游戏打怪不掉血球，建议先去「希望镇商店」买药水！</span>`
        : `<span class="prep-ok">🧪 生命药水 [Q] ×${hpPots} · 技力瓶 [E] ×${stPots} · 攻击 ${stats.atk} · 防御 ${stats.def} · 生命 ${stats.maxHp}</span>`;

    const cardsHtml = PTD.Field.stages
      .map((st, idx) => {
        const unlocked = idx < s.unlockedStageCount;
        const cleared = s.clearedStages.includes(st.id);
        const relic = st.relicReward && PTD.RPG.ITEMS[st.relicReward];
        const lvReady = s.level >= st.minRecLv;
        return `
        <div class="stage-card ${unlocked ? "" : "locked"} ${cleared ? "cleared" : ""}">
          <div class="sc-top">
            <img class="sc-boss-img" src="${PTD.Field.portraitUrl(st.boss.portraitId)}" alt="${st.boss.name}" />
            <div class="sc-head">
              <div class="sc-meta">
                <span class="sc-chap">${st.chapter}</span>
                <span class="sc-lv ${lvReady ? "ok" : "warn"}">推荐 ${st.recLv}</span>
                ${cleared ? '<span class="sc-clear">✓ 已突破</span>' : ""}
              </div>
              <div class="sc-name">${st.name}</div>
              <div class="sc-boss">关底主将：<b>${st.boss.name}</b></div>
            </div>
          </div>
          <div class="sc-desc">${st.subtitle}</div>
          <div class="sc-foot">
            <div class="sc-drops">
              <span class="sc-drop-pill">${st.dropFocus}</span>
              ${relic ? `<span class="sc-relic-pill">遗物：${relic.name}</span>` : ""}
            </div>
            <button class="town-btn ${unlocked ? "primary" : "disabled"}" data-launch-stage="${idx}" ${unlocked ? "" : "disabled"}>
              ${unlocked ? (cleared ? "⚔️ 再次讨伐" : "⚔️ 立刻出征") : "🔒 通关上一幕解锁"}
            </button>
          </div>
        </div>`;
      })
      .join("");

    townContent.innerHTML = `
      <div class="prep-strip">
        <div>${potWarn}</div>
        <button class="town-mini-link" data-jump-tab="shop">去商店买药/装备 →</button>
      </div>
      <div class="stage-grid">${cardsHtml}</div>
    `;
  }

  // ==================== TAB 2: HOPE TOWN SHOP (希望镇商店) ====================
  function renderShop() {
    const s = PTD.RPG.getSave();
    const filters = [
      { id: "all", label: "全部商品" },
      { id: "weapon", label: "🗡️ 武器" },
      { id: "armor", label: "🛡️ 护甲" },
      { id: "accessory", label: "💍 饰品" },
      { id: "consumable", label: "🧪 药水补给" }
    ];

    const list = Object.values(PTD.RPG.ITEMS).filter((it) => {
      if (it.category === "relic") return false;
      if (it.id === "w_rusty" || it.id === "a_worn_coat") return false;
      if (shopFilter === "all") return true;
      if (shopFilter === "consumable") return it.category === "consumable";
      return it.slot === shopFilter;
    });

    const cards = list
      .map((it) => {
        const rm = PTD.RPG.RARITY_META[it.rarity] || PTD.RPG.RARITY_META.common;
        const isEquip = it.category === "equip";
        const isEquipped = isEquip && s.equipped[it.slot] === it.id;
        const ownedBag = isEquip && s.bagEquips.includes(it.id);
        const ownedQty = !isEquip ? s.consumables[it.id] || 0 : 0;
        const canAfford = s.gold >= it.price;
        const lvMet = s.level >= (it.reqLevel || 1);

        let diffHtml = "";
        if (isEquip && !isEquipped) {
          const cur = s.equipped[it.slot] ? PTD.RPG.ITEMS[s.equipped[it.slot]] : null;
          const curAtk = (cur && cur.stats && cur.stats.atk) || 0;
          const curDef = (cur && cur.stats && cur.stats.def) || 0;
          const curHp = (cur && cur.stats && cur.stats.hp) || 0;
          const dAtk = ((it.stats && it.stats.atk) || 0) - curAtk;
          const dDef = ((it.stats && it.stats.def) || 0) - curDef;
          const dHp = ((it.stats && it.stats.hp) || 0) - curHp;
          const ds = [];
          if (dAtk !== 0) ds.push(`<span class="${dAtk > 0 ? "diff-up" : "diff-dn"}">攻${dAtk > 0 ? "+" : ""}${dAtk}</span>`);
          if (dDef !== 0) ds.push(`<span class="${dDef > 0 ? "diff-up" : "diff-dn"}">防${dDef > 0 ? "+" : ""}${dDef}</span>`);
          if (dHp !== 0) ds.push(`<span class="${dHp > 0 ? "diff-up" : "diff-dn"}">血${dHp > 0 ? "+" : ""}${dHp}</span>`);
          if (ds.length) diffHtml = `<div class="item-diff">对比当前：${ds.join(" ")}</div>`;
        }

        const btnLabel = isEquipped
          ? "已装备"
          : isEquip && ownedBag
          ? `再买 (${it.price}G)`
          : `购买 · ${it.price}G`;

        return `
        <div class="shop-card rarity-${it.rarity}">
          <div class="item-head">
            <span class="item-name" style="color:${rm.color}">${it.name}</span>
            <span class="item-badge" style="border-color:${rm.color};color:${rm.color}">${rm.name}</span>
          </div>
          <div class="item-sub-row">
            <span class="${lvMet ? "lv-ok" : "lv-lock"}">${isEquip ? `穿戴需 Lv.${it.reqLevel}` : `建议 Lv.${it.reqLevel}+`}</span>
            ${!isEquip ? `<span class="own-qty">背包：${ownedQty} 瓶</span>` : isEquipped ? `<span class="own-qty eq">✓ 穿戴中</span>` : ""}
          </div>
          <div class="item-stats">${isEquip ? formatStats(it.stats) : it.desc}</div>
          ${isEquip ? `<div class="item-desc">${it.desc}</div>` : ""}
          ${diffHtml}
          <div class="item-actions">
            <span class="item-price">🪙 ${it.price} G</span>
            <button class="town-btn ${isEquipped ? "disabled" : canAfford ? "primary" : "disabled"}" data-buy-item="${it.id}" ${isEquipped || !canAfford ? "disabled" : ""}>
              ${btnLabel}
            </button>
          </div>
        </div>`;
      })
      .join("");

    townContent.innerHTML = `
      <div class="sub-filter-row">
        ${filters.map((f) => `<button class="filter-pill ${shopFilter === f.id ? "active" : ""}" data-shop-filter="${f.id}">${f.label}</button>`).join("")}
      </div>
      <div class="shop-grid">${cards}</div>
    `;
  }

  // ==================== TAB 3: 4-TAB BACKPACK & EQUIPMENT (背包与装备) ====================
  function renderBackpack() {
    const s = PTD.RPG.getSave();
    const stats = PTD.RPG.getComputedStats(false);

    const slotBox = (slot, label) => {
      const id = s.equipped[slot];
      const it = id && PTD.RPG.ITEMS[id];
      const rm = it ? PTD.RPG.RARITY_META[it.rarity] : null;
      return `
        <div class="eq-slot ${it ? "rarity-" + it.rarity : ""}">
          <div class="eq-slot-lbl">${label}</div>
          <div class="eq-slot-name" style="color:${rm ? rm.color : "#7e786a"}">${it ? it.name : "未装备"}</div>
          <div class="eq-slot-stat">${it ? formatStats(it.stats) : "可在希望镇商店购入"}</div>
        </div>`;
    };

    const subTabs = [
      { id: "equip", label: `装备 (${s.bagEquips.length})` },
      { id: "consumable", label: "消耗品" },
      { id: "crystal", label: "四色结晶" },
      { id: "relic", label: `剧情遗物 (${s.relics.length})` }
    ];

    let rightHtml = "";
    if (bagFilter === "equip") {
      if (s.bagEquips.length === 0) {
        rightHtml = `<div class="empty-tip">背包暂无闲置装备。前往「希望镇商店」购买新装备后，换下的旧装备会存放在这里，可随时切换或出售换金币。</div>`;
      } else {
        rightHtml = `<div class="bag-list">${s.bagEquips
          .map((id, i) => {
            const it = PTD.RPG.ITEMS[id];
            if (!it) return "";
            const rm = PTD.RPG.RARITY_META[it.rarity];
            const lvMet = s.level >= it.reqLevel;
            return `
            <div class="bag-row rarity-${it.rarity}">
              <div class="bag-info">
                <div><b style="color:${rm.color}">${it.name}</b> <span class="bag-req ${lvMet ? "lv-ok" : "lv-lock"}">需 Lv.${it.reqLevel}</span></div>
                <div class="bag-stat">${formatStats(it.stats)}</div>
              </div>
              <div class="bag-btns">
                <button class="town-btn small ${lvMet ? "primary" : "disabled"}" data-equip-idx="${i}" ${lvMet ? "" : "disabled"}>穿戴</button>
                <button class="town-btn small secondary" data-sell-idx="${i}">卖 +${it.sellPrice}G</button>
              </div>
            </div>`;
          })
          .join("")}</div>`;
      }
    } else if (bagFilter === "consumable") {
      const pots = ["pot_hp_small", "pot_hp_large", "pot_st"];
      rightHtml = `<div class="bag-list">${pots
        .map((id) => {
          const it = PTD.RPG.ITEMS[id];
          const qty = s.consumables[id] || 0;
          return `
          <div class="bag-row">
            <div class="bag-info">
              <div><b>${it.name}</b> <span class="own-qty">持有 ×${qty}</span></div>
              <div class="bag-stat">${it.desc}</div>
            </div>
            <div class="bag-btns">
              <button class="town-btn small primary" data-buy-item="${id}" ${s.gold >= it.price ? "" : "disabled"}>补货 (${it.price}G)</button>
            </div>
          </div>`;
        })
        .join("")}</div>`;
    } else if (bagFilter === "crystal") {
      const crs = [
        { k: "r", name: "绯红经验结晶", col: "#ff5c6c", hint: "偏向攻击/处决/连斩节点 · 推荐产地：第1幕山贼、第2幕赏金、第5幕亲卫" },
        { k: "b", name: "苍蓝经验结晶", col: "#58b8ff", hint: "偏向防御/光盾/技力节点 · 推荐产地：第3幕王国军、第4幕黑衣死士、第5幕亲卫" },
        { k: "y", name: "琥珀经验结晶", col: "#ffd859", hint: "偏向暴击/重拾技能节点 · 推荐产地：第2幕赏金猎人、第4幕黑衣死士、第5幕亲卫" },
        { k: "g", name: "翠绿经验结晶", col: "#43e084", hint: "偏向生命上限/药理节点 · 推荐产地：第1幕山贼、第3幕王国军、第5幕亲卫" }
      ];
      rightHtml = `<div class="bag-list">${crs
        .map(
          (c) => `
        <div class="bag-row">
          <div class="bag-info">
            <div><span class="cr-dot" style="background:${c.col}"></span> <b style="color:${c.col}">${c.name}</b> <span class="own-qty">库存：${s.crystals[c.k]}</span></div>
            <div class="bag-stat">${c.hint}</div>
          </div>
          <div class="bag-btns">
            <button class="town-btn small primary" data-jump-tab="growth">去成长盘加点</button>
          </div>
        </div>`
        )
        .join("")}</div>`;
    } else {
      rightHtml = `<div class="bag-list">${s.relics
        .map((id) => {
          const it = PTD.RPG.ITEMS[id];
          if (!it) return "";
          const rm = PTD.RPG.RARITY_META[it.rarity];
          return `
          <div class="bag-row rarity-${it.rarity}">
            <div class="bag-info">
              <div><b style="color:${rm.color}">✦ ${it.name}</b> <span class="item-badge" style="border-color:${rm.color};color:${rm.color}">剧情遗物</span></div>
              <div class="bag-stat">${it.desc}</div>
            </div>
          </div>`;
        })
        .join("")}</div>`;
    }

    townContent.innerHTML = `
      <div class="bag-layout">
        <div class="bag-left">
          <div class="hero-stat-card">
            <img src="../assets/units/portraits/leo.png" alt="里奥" />
            <div class="hsc-info">
              <div class="hsc-name">里奥 · 沃恩 <span>Lv.${stats.level}</span></div>
              <div class="hsc-grid">
                <div>攻击 <b>${stats.atk}</b></div>
                <div>防御 <b>${stats.def}</b></div>
                <div>生命 <b>${stats.maxHp}</b></div>
                <div>技力 <b>${stats.maxSt}</b></div>
                <div>暴击 <b>${stats.critChance}%</b></div>
                <div>处决 <b>×${stats.riposteMult.toFixed(2)}</b></div>
              </div>
            </div>
          </div>
          <div class="eq-slots-col">
            ${slotBox("weapon", "武器槽")}
            ${slotBox("armor", "护甲槽")}
            ${slotBox("accessory", "饰品槽")}
          </div>
        </div>
        <div class="bag-right">
          <div class="sub-filter-row">
            ${subTabs.map((t) => `<button class="filter-pill ${bagFilter === t.id ? "active" : ""}" data-bag-filter="${t.id}">${t.label}</button>`).join("")}
          </div>
          ${rightHtml}
        </div>
      </div>
    `;
  }

  // ==================== TAB 4: ASTLIBRA 4x40 DILUTED GROWTH BOARD (星芒成长盘 · 160 节点) ====================
  function renderGrowthBoard() {
    const s = PTD.RPG.getSave();
    const totalDone = s.unlockedNodes.length;
    const totalNodes = PTD.RPG.GROWTH_NODES.length;

    const filterBtns = [
      { id: "all", label: `全部节点 (${totalDone}/${totalNodes})` },
      { id: "near", label: "🎯 当前进度附近" },
      { id: "milestone", label: "★ 关键里程碑 / 技能 (24)" }
    ];

    const colsHtml = PTD.RPG.GROWTH_BRANCHES.map((br) => {
      const allBranchNodes = PTD.RPG.GROWTH_NODES.filter((n) => n.branch === br.id);
      const doneCnt = allBranchNodes.filter((n) => s.unlockedNodes.includes(n.id)).length;
      const pct = Math.round((doneCnt / Math.max(1, allBranchNodes.length)) * 100);
      const nextTier = Math.min(40, doneCnt + 1);

      const nodes = allBranchNodes.filter((n) => {
        if (growthFilter === "milestone") return !!n.isMilestone;
        if (growthFilter === "near") return n.tier >= Math.max(1, nextTier - 1) && n.tier <= Math.min(40, nextTier + 5);
        return true;
      });

      const nodesHtml = nodes
        .map((n) => {
          const unlocked = s.unlockedNodes.includes(n.id);
          const chk = PTD.RPG.canUnlockNode(n.id);
          const c = n.cost;
          const chips = [];
          if (c.r > 0) chips.push(`<span class="cost-chip r ${s.crystals.r >= c.r ? "ok" : "lack"}">红${c.r}</span>`);
          if (c.b > 0) chips.push(`<span class="cost-chip b ${s.crystals.b >= c.b ? "ok" : "lack"}">蓝${c.b}</span>`);
          if (c.y > 0) chips.push(`<span class="cost-chip y ${s.crystals.y >= c.y ? "ok" : "lack"}">黄${c.y}</span>`);
          if (c.g > 0) chips.push(`<span class="cost-chip g ${s.crystals.g >= c.g ? "ok" : "lack"}">绿${c.g}</span>`);
          chips.push(`<span class="cost-chip gold ${s.gold >= c.gold ? "ok" : "lack"}">${c.gold}G</span>`);

          const stateCls = unlocked ? "done" : chk.ok ? "ready" : "locked";
          const msCls = n.isMilestone ? "milestone" : "";
          const isFrontier = !unlocked && n.tier === nextTier;
          return `
          <div class="g-node ${stateCls} ${msCls}" data-unlock-node="${n.id}" ${isFrontier ? 'data-frontier="1"' : ""}>
            <div class="gn-top">
              <span class="gn-name">${n.unlockSkill ? "⚡ " : ""}${n.name}</span>
              <span class="gn-lv ${s.level >= n.reqLevel ? "ok" : "lack"}">Lv.${n.reqLevel}</span>
            </div>
            <div class="gn-desc">${n.desc}</div>
            <div class="gn-foot">
              <div class="gn-costs">${unlocked ? '<span class="gn-done-lbl">✦ 已点亮</span>' : chips.join("")}</div>
              ${!unlocked ? `<span class="gn-action ${chk.ok ? "go" : ""}">${chk.ok ? "点击点亮" : chk.reason}</span>` : ""}
            </div>
          </div>`;
        })
        .join("");

      return `
      <div class="growth-col">
        <div class="gc-head" style="border-color:${br.color}">
          <div class="gc-head-row">
            <div class="gc-title" style="color:${br.color}">${br.name}</div>
            <div class="gc-prog">${doneCnt} / ${allBranchNodes.length}</div>
          </div>
          <div class="gc-sub">${br.sub}</div>
          <div class="gc-bar"><div class="gc-bar-fill" style="width:${pct}%;background:${br.color}"></div></div>
        </div>
        <div class="gc-nodes">${nodesHtml}</div>
      </div>`;
    }).join("");

    townContent.innerHTML = `
      <div class="growth-top-bar">
        <div class="growth-tip">四条分支各铺满 <b>40 阶（共 160 节点，每升 1 级解锁 1 阶）</b>——消耗四色结晶 + 金币循序强化；三大绝技 [U Lv.3 / O Lv.7 / I Lv.12] 位于「琥珀·星芒绝技」。</div>
        <div class="sub-filter-row growth-filters">
          ${filterBtns.map((f) => `<button class="filter-pill ${growthFilter === f.id ? "active" : ""}" data-growth-filter="${f.id}">${f.label}</button>`).join("")}
        </div>
      </div>
      <div class="growth-grid">${colsHtml}</div>
    `;

    // Smoothly position each 40-node scroll column right at the player's next unlit node!
    requestAnimationFrame(() => {
      townContent.querySelectorAll(".gc-nodes").forEach((colEl) => {
        const frontier = colEl.querySelector('[data-frontier="1"]');
        if (frontier) {
          colEl.scrollTop = Math.max(0, frontier.offsetTop - colEl.offsetTop - 42);
        }
      });
    });
  }

  function renderCurrentTab() {
    updateHeader();
    if (activeTab === "campaign") renderCampaign();
    else if (activeTab === "shop") renderShop();
    else if (activeTab === "backpack") renderBackpack();
    else if (activeTab === "growth") renderGrowthBoard();
  }

  function open(tab) {
    if (tab) activeTab = tab;
    renderCurrentTab();
  }

  // ==================== STORY DIALOGUE CONTROLLER ====================
  function renderDialogueLine() {
    const line = dlgLines[dlgIdx];
    if (!line) {
      finishDialogue();
      return;
    }
    dlgSpeaker.textContent = line.speaker || "";
    dlgSpeaker.style.color = line.accent || "#ffd859";
    dlgText.textContent = line.text || "";
    dlgProgress.textContent = `${dlgIdx + 1} / ${dlgLines.length}`;

    if (line.portrait && line.right) {
      dlgPortraitRight.src = line.portrait;
      dlgPortraitRight.classList.remove("hidden");
      dlgPortraitLeft.classList.add("hidden");
    } else if (line.portrait) {
      dlgPortraitLeft.src = line.portrait;
      dlgPortraitLeft.classList.remove("hidden");
      dlgPortraitRight.classList.add("hidden");
    } else {
      dlgPortraitLeft.classList.add("hidden");
      dlgPortraitRight.classList.add("hidden");
    }
  }

  function playDialogue(lines, onDone) {
    dlgLines = lines || [];
    dlgIdx = 0;
    dlgDoneCb = onDone || null;
    if (!dlgLines.length) {
      finishDialogue();
      return;
    }
    dlgOverlay.classList.remove("hidden");
    renderDialogueLine();
  }

  function advanceDialogue() {
    if (dlgOverlay.classList.contains("hidden")) return;
    dlgIdx += 1;
    if (dlgIdx >= dlgLines.length) finishDialogue();
    else renderDialogueLine();
  }

  function skipDialogue() {
    if (dlgOverlay.classList.contains("hidden")) return;
    finishDialogue();
  }

  function finishDialogue() {
    dlgOverlay.classList.add("hidden");
    const cb = dlgDoneCb;
    dlgDoneCb = null;
    if (cb) cb();
  }

  // ==================== EVENT DELEGATION ====================
  document.querySelectorAll(".town-nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeTab = btn.dataset.tab;
      renderCurrentTab();
    });
  });

  document.getElementById("btnTownToTitle").addEventListener("click", () => {
    PTD.Game.returnToTitle();
  });
  document.getElementById("btnTownReplayPrologue").addEventListener("click", () => {
    PTD.Game.launchPrologue();
  });

  townContent.addEventListener("click", (e) => {
    const launchBtn = e.target.closest("[data-launch-stage]");
    if (launchBtn && !launchBtn.disabled) {
      const idx = parseInt(launchBtn.dataset.launchStage, 10);
      PTD.Game.startCampaignStage(idx);
      return;
    }

    const jumpBtn = e.target.closest("[data-jump-tab]");
    if (jumpBtn) {
      activeTab = jumpBtn.dataset.jumpTab;
      renderCurrentTab();
      return;
    }

    const shopF = e.target.closest("[data-shop-filter]");
    if (shopF) {
      shopFilter = shopF.dataset.shopFilter;
      renderCurrentTab();
      return;
    }

    const bagF = e.target.closest("[data-bag-filter]");
    if (bagF) {
      bagFilter = bagF.dataset.bagFilter;
      renderCurrentTab();
      return;
    }

    const growthF = e.target.closest("[data-growth-filter]");
    if (growthF) {
      growthFilter = growthF.dataset.growthFilter;
      renderCurrentTab();
      return;
    }

    const buyBtn = e.target.closest("[data-buy-item]");
    if (buyBtn && !buyBtn.disabled) {
      const res = PTD.RPG.buyItem(buyBtn.dataset.buyItem);
      showToast(res.msg, !res.ok);
      if (res.ok) PTD.Audio.playOrbPickup(6);
      renderCurrentTab();
      return;
    }

    const eqBtn = e.target.closest("[data-equip-idx]");
    if (eqBtn && !eqBtn.disabled) {
      const res = PTD.RPG.equipFromBag(parseInt(eqBtn.dataset.equipIdx, 10));
      showToast(res.msg, !res.ok);
      if (res.ok) PTD.Audio.playOrbPickup(4);
      renderCurrentTab();
      return;
    }

    const sellBtn = e.target.closest("[data-sell-idx]");
    if (sellBtn) {
      const res = PTD.RPG.sellFromBag(parseInt(sellBtn.dataset.sellIdx, 10));
      showToast(res.msg, !res.ok);
      if (res.ok) PTD.Audio.playOrbPickup(2);
      renderCurrentTab();
      return;
    }

    const nodeCard = e.target.closest("[data-unlock-node]");
    if (nodeCard) {
      const id = nodeCard.dataset.unlockNode;
      const res = PTD.RPG.unlockNode(id);
      if (res.ok) {
        PTD.Audio.playLevelUp();
        showToast(res.msg, false);
        renderCurrentTab();
      } else if (res.msg !== "已点亮") {
        showToast(res.msg, true);
      }
    }
  });

  document.getElementById("dlgNextBtn").addEventListener("click", advanceDialogue);
  document.getElementById("dlgSkipBtn").addEventListener("click", skipDialogue);
  document.getElementById("dlgBox").addEventListener("click", (e) => {
    if (e.target.closest("button")) return;
    advanceDialogue();
  });

  return {
    open,
    renderCurrentTab,
    playDialogue,
    advanceDialogue,
    skipDialogue
  };
})();
