/**
 * Hope Town / 希望镇 — Bilingual Localization (CN / EN)
 * Player-visible title: 希望镇 / Hope Town (总名：赞美明天 / Praise Tomorrow)
 * Mode name: 战旗 / Tactics
 * Never mentions external game titles in any player-visible text.
 */

export const STRINGS = {
  zh: {
    gameTitle: '希望镇',
    gameSubTitle: '战旗',
    modeName: '战旗',
    langSwitch: 'EN',
    enterBattle: '出击',
    backToTown: '返回希望镇',
    backToSouthGate: '返回南门',
    retryBattle: '重新挑战',
    nextStronghold: '下一处南门据点',
    squadPickerLabel: '选择 NFT 出战（最多 6 个）',
    nftConnect: '连接钱包',
    nftLoading: '正在读取你的 NFT…',
    nftNoWallet: '这个浏览器里没有钱包。用装了钱包的浏览器打开，才能看到你的 NFT。',
    nftDisconnected: '连接钱包后，这里会列出你的角色 NFT。出战人数按你有多少 NFT 来。',
    nftNone: '这个钱包没有角色 NFT，不能出击。',
    nftReady: '沿用进入游戏时已经连上的角色 NFT，共 {n} 个。点选要带进这场的 NFT。',
    nftError: '没能读到 NFT。请确认钱包在罗宾汉测试网上，然后再试。',
    nftFromGame: '出战名单沿用进入游戏时已经连上的角色 NFT，这里不再单独连接钱包。',
    nftNeedSelect: '先选择要出战的 NFT。',
    nftStaked: '已质押',
    classSword: '剑士',
    classArcher: '弓箭手',
    classArmor: '重甲兵',
    classCavalier: '骑士',
    classThief: '盗贼',
    classFighter: '战士',
    clearedBadge: '已讨伐',
    readyBadge: '可出击',
    promotedBadge: '已转职',
    rewardLabel: '讨伐奖励',
    southGateTitle: '南门讨伐',
    // HUD & Phase
    playerPhase: '我方阶段',
    enemyPhase: '敌方阶段',
    turnLabel: '回合',
    objectiveLabel: '胜利条件',
    defeatCondLabel: '失败条件',
    terrainLabel: '地形',
    defShort: '防御',
    avoShort: '回避',
    movShort: '移动',
    hpShort: 'HP',
    strShort: '力量',
    sklShort: '技巧',
    spdShort: '速度',
    lckShort: '幸运',
    conShort: '体格',
    asShort: '攻速',
    lvShort: 'Lv',
    // Action Menu
    actAttack: '攻击',
    actEscape: '撤离',
    actItem: '道具',
    actWait: '待机',
    actCancel: '取消',
    itemHealName: '镇上伤药',
    itemHealDesc: '恢复 12 点 HP',
    itemRepairName: '磨刀油',
    itemRepairDesc: '恢复武器 15 点耐久',
    // Battle Forecast
    forecastTitle: '战前预测',
    dmgLabel: '威力',
    hitLabel: '命中',
    critLabel: '必杀',
    doubleTag: '×2 追击',
    noCounter: '无法反击',
    confirmAttack: '确认交战 [Z / 点击]',
    cancelAttack: '取消 [X / 右键]',
    triAdv: '克制 +1威/+15命',
    triDis: '被克 -1威/-15命',
    triNeutral: '无克制',
    // Controls / Top bar
    btnEndTurn: '结束回合',
    btnDanger: '敌军威胁',
    btnAnimFull: '演出: 完整',
    btnAnimFast: '演出: 简略',
    btnMute: '音效: 开',
    btnMuted: '音效: 关',
    btnStatus: '详情',
    btnObjective: '战况',
    // Battle Cut-in
    missText: '闪避!',
    noDmgText: '格挡 0',
    critText: '必杀!!',
    followUpText: '追击!',
    weaponBrokenText: '武器损毁!',
    retreatLog: '负伤撤离本场战斗（无永久死亡）',
    escapedLog: '成功抵达北侧出口撤离！',
    fortHealLog: '关隘休整，恢复 HP',
    // Results
    victoryTitle: '战旗胜利',
    victorySub: '防线已破，继续向希望镇前行',
    defeatTitle: '行动受挫',
    defeatSub: '撤回休整，同伴均已安全脱身（无永久死亡）',
    turnsUsed: '耗时回合',
    foesDefeated: '击破敌军',
    alliesRetreated: '本场撤退',
    // Factions
    factionPlayer: '我方',
    factionBandit: '山贼',
    factionKingdom: '王国军',
    factionRegent: '摄政亲卫',
    factionAssassin: '黑衣死士',
    factionBounty: '赏金猎人',
    // Classes
    class_sword: '剑士',
    class_archer: '弓箭手',
    class_armor: '重甲',
    class_cavalier: '枪骑兵',
    class_thief: '盗贼',
    class_fighter: '战士',
    // Weapons
    wtype_sword: '剑',
    wtype_lance: '枪',
    wtype_axe: '斧',
    wtype_bow: '弓',
    wtype_dagger: '短刃',
    // Boss / Traits
    bossTag: '指挥官',
    relicHolderTag: '信物持有',
    traitWindStep: '断风步',
    traitWindStepDesc: '秘传身法：移动 +1，攻速 +3（极易触发追击）',
    carriedItemLabel: '这一夜带走的东西',
    personalGoalLabel: '个人目标',
    noItemLeft: '无可用道具',
    unitActed: '已行动',
    hintControls: '左键选择/移动 · 右键取消/查详情 · 拖拽平移镜头 · WASD/方向键移光标 · E 威胁范围 · Tab 切换未行动同伴'
  },
  en: {
    gameTitle: 'Hope Town',
    gameSubTitle: 'Tactics',
    modeName: 'Tactics',
    langSwitch: '中文',
    enterBattle: 'Deploy',
    backToTown: 'Return to Hope Town',
    backToSouthGate: 'Back to South Gate',
    retryBattle: 'Retry Battle',
    nextStronghold: 'Next Stronghold',
    squadPickerLabel: 'Choose NFTs (up to 6)',
    nftConnect: 'Connect wallet',
    nftLoading: 'Reading your NFTs…',
    nftNoWallet: 'No wallet in this browser. Open this page in a browser that has a wallet to see your NFTs.',
    nftDisconnected: 'Connect a wallet to list your character NFTs. How many can deploy depends on how many NFTs you have.',
    nftNone: 'This wallet has no character NFTs, so it cannot deploy.',
    nftReady: 'Using the {n} character NFTs already connected when you entered the game. Select the ones for this battle.',
    nftError: 'Could not read NFTs. Check that the wallet is on Robinhood testnet, then try again.',
    nftFromGame: 'The deploy list uses the character NFTs already connected when you entered the game. This mode does not connect a wallet again.',
    nftNeedSelect: 'Select an NFT to deploy.',
    nftStaked: 'Staked',
    classSword: 'Swordsman',
    classArcher: 'Archer',
    classArmor: 'Armor Knight',
    classCavalier: 'Knight',
    classThief: 'Thief',
    classFighter: 'Fighter',
    clearedBadge: 'Cleared',
    readyBadge: 'Ready',
    promotedBadge: 'Promoted',
    rewardLabel: 'Clear Reward',
    southGateTitle: 'South Gate',
    // HUD & Phase
    playerPhase: 'PLAYER PHASE',
    enemyPhase: 'ENEMY PHASE',
    turnLabel: 'TURN',
    objectiveLabel: 'VICTORY',
    defeatCondLabel: 'DEFEAT',
    terrainLabel: 'TERRAIN',
    defShort: 'DEF',
    avoShort: 'AVO',
    movShort: 'MOV',
    hpShort: 'HP',
    strShort: 'STR',
    sklShort: 'SKL',
    spdShort: 'SPD',
    lckShort: 'LCK',
    conShort: 'CON',
    asShort: 'AS',
    lvShort: 'LV',
    // Action Menu
    actAttack: 'Attack',
    actEscape: 'Escape',
    actItem: 'Item',
    actWait: 'Wait',
    actCancel: 'Cancel',
    itemHealName: 'Town Salve',
    itemHealDesc: 'Restores 12 HP',
    itemRepairName: 'Whetstone Oil',
    itemRepairDesc: 'Restores 15 weapon uses',
    // Battle Forecast
    forecastTitle: 'BATTLE FORECAST',
    dmgLabel: 'DMG',
    hitLabel: 'HIT',
    critLabel: 'CRT',
    doubleTag: '×2 DOUBLE',
    noCounter: 'NO COUNTER',
    confirmAttack: 'FIGHT [Z / Click]',
    cancelAttack: 'BACK [X / Right-Click]',
    triAdv: 'ADV +1 Mt/+15 Hit',
    triDis: 'DIS -1 Mt/-15 Hit',
    triNeutral: 'NEUTRAL',
    // Controls
    btnEndTurn: 'End Turn',
    btnDanger: 'Danger Zone',
    btnAnimFull: 'Anim: Full',
    btnAnimFast: 'Anim: Fast',
    btnMute: 'SFX: On',
    btnMuted: 'SFX: Off',
    btnStatus: 'Unit Info',
    btnObjective: 'Briefing',
    // Battle Cut-in
    missText: 'MISS!',
    noDmgText: 'NO DMG',
    critText: 'CRITICAL!!',
    followUpText: 'FOLLOW-UP!',
    weaponBrokenText: 'WEAPON BROKE!',
    retreatLog: 'retreated from this battle (no permadeath).',
    escapedLog: 'reached the northern exit safely!',
    fortHealLog: 'recovered HP at the gate!',
    // Results
    victoryTitle: 'VICTORY',
    victorySub: 'The road north to Hope Town lies open.',
    defeatTitle: 'DEFEAT',
    defeatSub: 'Your party fell back to regroup (no permadeath).',
    turnsUsed: 'Turns',
    foesDefeated: 'Foes Defeated',
    alliesRetreated: 'Retreated',
    // Factions
    factionPlayer: 'Ally',
    factionBandit: 'Bandits',
    factionKingdom: 'Kingdom Army',
    factionRegent: "Regent's Guard",
    factionAssassin: 'Black-Clad',
    factionBounty: 'Bounty Hunters',
    // Classes
    class_sword: 'Swordsman',
    class_archer: 'Archer',
    class_armor: 'Heavy Armor',
    class_cavalier: 'Lance Cavalier',
    class_thief: 'Thief',
    class_fighter: 'Fighter',
    // Weapons
    wtype_sword: 'Sword',
    wtype_lance: 'Lance',
    wtype_axe: 'Axe',
    wtype_bow: 'Bow',
    wtype_dagger: 'Dagger',
    // Boss / Traits
    bossTag: 'COMMANDER',
    relicHolderTag: 'KEY BEARER',
    traitWindStep: 'Wind-Sever Step',
    traitWindStepDesc: 'Secret footwork: +1 MOV, +3 Attack Speed (frequent doubles).',
    carriedItemLabel: 'Carried from That Night',
    personalGoalLabel: 'Personal Goal',
    noItemLeft: 'No items remaining',
    unitActed: 'Done',
    hintControls: 'Left-click: Select/Move · Right-click: Cancel/Inspect · Drag: Pan · WASD/Arrows: Cursor · E: Danger Zone · Tab: Next Ally'
  }
};

let currentLang = 'zh';

export function getLang() {
  return currentLang;
}

export function setLang(lang) {
  currentLang = lang === 'en' ? 'en' : 'zh';
}

export function toggleLang() {
  currentLang = currentLang === 'zh' ? 'en' : 'zh';
  return currentLang;
}

export function t(key) {
  return STRINGS[currentLang]?.[key] ?? STRINGS.zh[key] ?? key;
}

export function pickText(obj) {
  if (!obj) return '';
  if (typeof obj === 'string') return obj;
  return obj[currentLang] ?? obj.zh ?? obj.en ?? '';
}
