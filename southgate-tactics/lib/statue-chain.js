/**
 * Robinhood Chain Testnet helpers for staking character NFTs into the statue.
 * Browser-only wallet access goes through window.ethereum; this module
 * never accepts or stores a private key.
 */
"use strict";

import {
  CHARACTER_NFT,
  ROBINHOOD_TESTNET,
  STATUE_CONTRACT,
  callCharacterOf,
  classKeyOf,
  encodeOwnerOf,
  hexToBigInt,
  mapWalletError,
  pad32,
  receiptFailed,
  requireProvider,
  waitForReceipt
} from "./mint-chain.js?v=20261211b";

export { CHARACTER_NFT, STATUE_CONTRACT, ROBINHOOD_TESTNET };

var STAKE_SELECTOR = "0xa694fc3a";
var UNSTAKE_SELECTOR = "0x2e17de78";
var STAKED_BY_SELECTOR = "0x9ee4af10";
var BUSY_SELECTOR = "0x67884344";
var EXIT_LOCKED_SELECTOR = "0x79747645";
var EXITS_PAUSED_SELECTOR = "0x0d577f2d";
var CAN_EXIT_SELECTOR = "0xaaff9440";
var IS_STAKED_SELECTOR = "0xbaa51f86";
var APPROVE_SELECTOR = "0x095ea7b3";
var SET_APPROVAL_FOR_ALL_SELECTOR = "0xa22cb465";
var GET_APPROVED_SELECTOR = "0x081812fc";
var IS_APPROVED_FOR_ALL_SELECTOR = "0xe985e9c5";
var TOTAL_MINTED_SELECTOR = "0xa2309ff8";
var NEXT_TOKEN_ID_SELECTOR = "0x75794a3c";
var STAKED_TOPIC = "0x9e71bc8eea02a63969f509818f2dafb9254532904319f9dbda79b67bd34a5f3d";
var UNSTAKED_TOPIC = "0x0f5bb82176feb1b5e747e28471aa92156a04d9f3ab9f45f28e2d704232b93f75";

var ERROR_CODES = {
  "0x0ae3514d": "alreadyStaked",
  "0x59dc379f": "notOwner",
  "0x039f2e18": "notStaked",
  "0x59cc8a2f": "notStaker",
  "0x87c32119": "characterBusy",
  "0x65ed3b21": "exitLocked",
  "0xeefef576": "exitsPaused"
};

function bumpHexGas(hex, extraNumer, extraDenom) {
  var n = BigInt(hex);
  n = (n * BigInt(extraNumer)) / BigInt(extraDenom);
  if (n === 0n) n = 1n;
  return "0x" + n.toString(16);
}


export function parseTokenId(value) {
  if (typeof value === "bigint") {
    if (value < 0n) throw new Error("invalid token id");
    return value;
  }
  if (typeof value === "number") {
    if (!Number.isFinite(value) || value < 0) throw new Error("invalid token id");
    return BigInt(Math.floor(value));
  }
  var s = String(value || "").trim().toLowerCase();
  if (!s) throw new Error("invalid token id");
  if (s.indexOf("0x") === 0) return BigInt(s);
  if (!/^[0-9]+$/.test(s)) throw new Error("invalid token id");
  return BigInt(s);
}

export function sameAddress(a, b) {
  return String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();
}

export function isZeroAddress(address) {
  var s = String(address || "").trim().toLowerCase();
  if (s.indexOf("0x") === 0) s = s.slice(2);
  return !s || /^0+$/.test(s);
}

export function decodeAddress(hex) {
  var s = String(hex || "").trim().toLowerCase();
  if (s.indexOf("0x") === 0) s = s.slice(2);
  if (s.length < 40) return null;
  return "0x" + s.slice(-40);
}

export function decodeBool(hex) {
  var n = hexToBigInt(hex);
  return !!(n && n !== 0n);
}

export function decodeUint(hex) {
  return hexToBigInt(hex);
}

export function encodeStake(tokenId) {
  return STAKE_SELECTOR + pad32(parseTokenId(tokenId));
}

export function encodeUnstake(tokenId) {
  return UNSTAKE_SELECTOR + pad32(parseTokenId(tokenId));
}

export function encodeStakedBy(tokenId) {
  return STAKED_BY_SELECTOR + pad32(parseTokenId(tokenId));
}

export function encodeBusy(tokenId) {
  return BUSY_SELECTOR + pad32(parseTokenId(tokenId));
}

export function encodeExitLocked(tokenId) {
  return EXIT_LOCKED_SELECTOR + pad32(parseTokenId(tokenId));
}

export function encodeExitsPaused() {
  return EXITS_PAUSED_SELECTOR;
}

export function encodeCanExit(tokenId) {
  return CAN_EXIT_SELECTOR + pad32(parseTokenId(tokenId));
}

export function encodeIsStaked(tokenId) {
  return IS_STAKED_SELECTOR + pad32(parseTokenId(tokenId));
}

export function encodeApprove(spender, tokenId) {
  return APPROVE_SELECTOR + pad32(spender) + pad32(parseTokenId(tokenId));
}

export function encodeSetApprovalForAll(operator, approved) {
  return SET_APPROVAL_FOR_ALL_SELECTOR + pad32(operator) + pad32(approved ? 1 : 0);
}

export function encodeGetApproved(tokenId) {
  return GET_APPROVED_SELECTOR + pad32(parseTokenId(tokenId));
}

export function encodeIsApprovedForAll(owner, operator) {
  return IS_APPROVED_FOR_ALL_SELECTOR + pad32(owner) + pad32(operator);
}

export function encodeTotalMinted() {
  return TOTAL_MINTED_SELECTOR;
}

export function encodeNextTokenId() {
  return NEXT_TOKEN_ID_SELECTOR;
}

export function extractErrorSelector(err) {
  var chunks = [];
  function walk(value, depth) {
    if (value == null || depth > 5) return;
    if (typeof value === "string") {
      chunks.push(value);
      return;
    }
    if (typeof value !== "object") return;
    if (value.data != null) walk(value.data, depth + 1);
    if (value.message) walk(value.message, depth + 1);
    if (value.reason) walk(value.reason, depth + 1);
    if (value.shortMessage) walk(value.shortMessage, depth + 1);
    if (value.error) walk(value.error, depth + 1);
    if (value.originalError) walk(value.originalError, depth + 1);
  }
  walk(err, 0);
  var i, m, text;
  for (i = 0; i < chunks.length; i++) {
    text = String(chunks[i]);
    m = text.match(/0x([0-9a-f]{8})/i);
    if (m) return "0x" + m[1].toLowerCase();
  }
  return null;
}

export function mapStatueError(err) {
  var selector = extractErrorSelector(err);
  if (selector && ERROR_CODES[selector]) return ERROR_CODES[selector];
  var msg = String((err && (err.message || err.reason || err.shortMessage)) || "");
  if (/AlreadyStaked/i.test(msg)) return "alreadyStaked";
  if (/NotTokenOwner/i.test(msg)) return "notOwner";
  if (/NotStaker/i.test(msg)) return "notStaker";
  if (/NotStaked/i.test(msg)) return "notStaked";
  if (/CharacterBusy/i.test(msg)) return "characterBusy";
  if (/ExitLocked/i.test(msg)) return "exitLocked";
  if (/ExitsArePaused/i.test(msg)) return "exitsPaused";
  return mapWalletError(err);
}

export function parseStakedTokenId(receipt, contractAddress) {
  return parseIndexedTokenEvent(receipt, contractAddress || STATUE_CONTRACT, STAKED_TOPIC);
}

export function parseUnstakedTokenId(receipt, contractAddress) {
  return parseIndexedTokenEvent(receipt, contractAddress || STATUE_CONTRACT, UNSTAKED_TOPIC);
}

function parseIndexedTokenEvent(receipt, contractAddress, topic) {
  var logs = (receipt && receipt.logs) || [];
  var target = String(contractAddress || STATUE_CONTRACT).toLowerCase();
  var want = String(topic).toLowerCase();
  var i, log, topics;
  for (i = 0; i < logs.length; i++) {
    log = logs[i];
    if (String(log.address || "").toLowerCase() !== target) continue;
    topics = log.topics || [];
    if (String(topics[0] || "").toLowerCase() === want && topics[2]) {
      return hexToBigInt(topics[2]);
    }
  }
  return null;
}

export function exitBlockReason(flags) {
  if (!flags) return "notStaked";
  if (!flags.staked) return "notStaked";
  if (flags.exitsPaused) return "exitsPaused";
  if (flags.busy) return "characterBusy";
  if (flags.exitLocked) return "exitLocked";
  if (flags.canExit === false) return "cannotExit";
  return null;
}

/**
 * Split a scanned collection into tokens the wallet owns vs tokens it has staked.
 * `rows` is an array of { tokenId, owner, staker, classId, mintedAt, busy, exitLocked, canExit }.
 */
export function partitionWalletTokens(rows, account) {
  var owned = [];
  var staked = [];
  var i, row;
  if (!rows) return { owned: owned, staked: staked };
  for (i = 0; i < rows.length; i++) {
    row = rows[i];
    if (!row) continue;
    if (sameAddress(row.staker, account) && !isZeroAddress(row.staker)) {
      staked.push(row);
    } else if (sameAddress(row.owner, account) && !isZeroAddress(row.owner)) {
      owned.push(row);
    }
  }
  return { owned: owned, staked: staked };
}

export function tokenIdString(tokenId) {
  if (typeof tokenId === "bigint") return tokenId.toString();
  return String(tokenId);
}

async function ethCall(eth, to, data) {
  var provider = eth || requireProvider();
  return provider.request({
    method: "eth_call",
    params: [{ to: to, data: data }, "latest"]
  });
}

async function sendTx(eth, from, to, data) {
  var provider = eth || requireProvider();
  var tx = { from: from, to: to, data: data, value: "0x0" };
  try {
    var gas = await provider.request({ method: "eth_estimateGas", params: [tx] });
    if (gas) tx.gas = bumpHexGas(gas, 12n, 10n);
  } catch (err) {
    var mapped = mapStatueError(err);
    if (
      mapped === "rejected" ||
      mapped === "pendingRequest" ||
      mapped === "noFunds" ||
      mapped === "wrongNetwork" ||
      mapped === "alreadyStaked" ||
      mapped === "notOwner" ||
      mapped === "notStaked" ||
      mapped === "notStaker" ||
      mapped === "characterBusy" ||
      mapped === "exitLocked" ||
      mapped === "exitsPaused"
    ) {
      throw err;
    }
    var fail = new Error(err && err.message ? err.message : "estimate failed");
    fail.code = "txFailed";
    fail.cause = err;
    throw fail;
  }
  return provider.request({ method: "eth_sendTransaction", params: [tx] });
}

export async function callTotalMinted(eth) {
  var result = await ethCall(eth, CHARACTER_NFT, encodeTotalMinted());
  return decodeUint(result);
}

export async function callStakedBy(eth, tokenId) {
  var result = await ethCall(eth, STATUE_CONTRACT, encodeStakedBy(tokenId));
  return decodeAddress(result);
}

export async function callOwnerOf(eth, tokenId) {
  var result = await ethCall(eth, CHARACTER_NFT, encodeOwnerOf(tokenId));
  return decodeAddress(result);
}

export async function callExitsPaused(eth) {
  var result = await ethCall(eth, STATUE_CONTRACT, encodeExitsPaused());
  return decodeBool(result);
}

export async function callTokenFlags(eth, tokenId) {
  var results = await Promise.all([
    ethCall(eth, STATUE_CONTRACT, encodeBusy(tokenId)),
    ethCall(eth, STATUE_CONTRACT, encodeExitLocked(tokenId)),
    ethCall(eth, STATUE_CONTRACT, encodeCanExit(tokenId))
  ]);
  return {
    busy: decodeBool(results[0]),
    exitLocked: decodeBool(results[1]),
    canExit: decodeBool(results[2])
  };
}

export async function isStatueApproved(eth, owner, tokenId) {
  var approvedAll = decodeBool(
    await ethCall(eth, CHARACTER_NFT, encodeIsApprovedForAll(owner, STATUE_CONTRACT))
  );
  if (approvedAll) return true;
  var approved = decodeAddress(await ethCall(eth, CHARACTER_NFT, encodeGetApproved(tokenId)));
  return sameAddress(approved, STATUE_CONTRACT);
}

async function mapLimited(list, limit, fn) {
  var out = new Array(list.length);
  var index = 0;
  async function worker() {
    var i;
    while (index < list.length) {
      i = index;
      index += 1;
      out[i] = await fn(list[i], i);
    }
  }
  var n = Math.max(1, Math.min(limit || 6, list.length || 1));
  var workers = [];
  var w;
  for (w = 0; w < n; w++) workers.push(worker());
  await Promise.all(workers);
  return out;
}

export async function listWalletCharacters(eth, account) {
  var total = await callTotalMinted(eth);
  if (total == null) total = 0n;
  var exitsPaused = await callExitsPaused(eth);
  var ids = [];
  var id;
  for (id = 1n; id <= total; id++) ids.push(id);
  var rows = await mapLimited(ids, 6, async function (tokenId) {
    var staker = null;
    var owner = null;
    var meta = null;
    var flags = { busy: false, exitLocked: false, canExit: false };
    try {
      staker = await callStakedBy(eth, tokenId);
    } catch (e1) {
      staker = null;
    }
    try {
      owner = await callOwnerOf(eth, tokenId);
    } catch (e2) {
      owner = null;
    }
    var relevant = sameAddress(staker, account) || sameAddress(owner, account);
    if (!relevant) {
      return { tokenId: tokenId, owner: owner, staker: staker, classId: null, mintedAt: 0n, busy: false, exitLocked: false, canExit: false };
    }
    try {
      meta = await callCharacterOf(eth, tokenId);
    } catch (e3) {
      meta = null;
    }
    if (sameAddress(staker, account) && !isZeroAddress(staker)) {
      try {
        flags = await callTokenFlags(eth, tokenId);
      } catch (e4) {
        flags = { busy: false, exitLocked: false, canExit: false };
      }
    }
    return {
      tokenId: tokenId,
      owner: owner,
      staker: staker,
      classId: meta ? meta.classId : null,
      mintedAt: meta ? meta.mintedAt : 0n,
      classKey: classKeyOf(meta ? meta.classId : null),
      busy: !!flags.busy,
      exitLocked: !!flags.exitLocked,
      canExit: !!flags.canExit
    };
  });
  var split = partitionWalletTokens(rows, account);
  return { owned: split.owned, staked: split.staked, exitsPaused: exitsPaused, totalMinted: total };
}

export async function sendSetApprovalForAll(eth, from) {
  return sendTx(eth, from, CHARACTER_NFT, encodeSetApprovalForAll(STATUE_CONTRACT, true));
}

export async function sendStake(eth, from, tokenId) {
  return sendTx(eth, from, STATUE_CONTRACT, encodeStake(tokenId));
}

export async function sendUnstake(eth, from, tokenId) {
  return sendTx(eth, from, STATUE_CONTRACT, encodeUnstake(tokenId));
}

export async function stakeCharacter(eth, from, tokenId) {
  var approveHash = null;
  var approved = await isStatueApproved(eth, from, tokenId);
  if (!approved) {
    approveHash = await sendSetApprovalForAll(eth, from);
    var approveReceipt = await waitForReceipt(eth, approveHash);
    if (receiptFailed(approveReceipt)) {
      var approveErr = new Error("approval failed");
      approveErr.code = "txFailed";
      throw approveErr;
    }
  }
  var hash = await sendStake(eth, from, tokenId);
  var receipt = await waitForReceipt(eth, hash);
  if (receiptFailed(receipt)) {
    var err = new Error("stake failed");
    err.code = "txFailed";
    throw err;
  }
  return {
    hash: hash,
    approveHash: approveHash,
    tokenId: parseStakedTokenId(receipt) || (typeof tokenId === "bigint" ? tokenId : hexToBigInt(String(tokenId))),
    receipt: receipt
  };
}

export async function unstakeCharacter(eth, from, tokenId) {
  var hash = await sendUnstake(eth, from, tokenId);
  var receipt = await waitForReceipt(eth, hash);
  if (receiptFailed(receipt)) {
    var err = new Error("unstake failed");
    err.code = "txFailed";
    throw err;
  }
  return {
    hash: hash,
    tokenId: parseUnstakedTokenId(receipt) || (typeof tokenId === "bigint" ? tokenId : hexToBigInt(String(tokenId))),
    receipt: receipt
  };
}

export default {
  CHARACTER_NFT: CHARACTER_NFT,
  STATUE_CONTRACT: STATUE_CONTRACT,
  parseTokenId: parseTokenId,
  sameAddress: sameAddress,
  isZeroAddress: isZeroAddress,
  decodeAddress: decodeAddress,
  decodeBool: decodeBool,
  decodeUint: decodeUint,
  encodeStake: encodeStake,
  encodeUnstake: encodeUnstake,
  encodeStakedBy: encodeStakedBy,
  encodeBusy: encodeBusy,
  encodeExitLocked: encodeExitLocked,
  encodeExitsPaused: encodeExitsPaused,
  encodeCanExit: encodeCanExit,
  encodeIsStaked: encodeIsStaked,
  encodeApprove: encodeApprove,
  encodeSetApprovalForAll: encodeSetApprovalForAll,
  encodeGetApproved: encodeGetApproved,
  encodeIsApprovedForAll: encodeIsApprovedForAll,
  encodeTotalMinted: encodeTotalMinted,
  encodeNextTokenId: encodeNextTokenId,
  extractErrorSelector: extractErrorSelector,
  mapStatueError: mapStatueError,
  parseStakedTokenId: parseStakedTokenId,
  parseUnstakedTokenId: parseUnstakedTokenId,
  exitBlockReason: exitBlockReason,
  partitionWalletTokens: partitionWalletTokens,
  tokenIdString: tokenIdString,
  callTotalMinted: callTotalMinted,
  callStakedBy: callStakedBy,
  callOwnerOf: callOwnerOf,
  callExitsPaused: callExitsPaused,
  callTokenFlags: callTokenFlags,
  isStatueApproved: isStatueApproved,
  listWalletCharacters: listWalletCharacters,
  sendSetApprovalForAll: sendSetApprovalForAll,
  sendStake: sendStake,
  sendUnstake: sendUnstake,
  stakeCharacter: stakeCharacter,
  unstakeCharacter: unstakeCharacter
};
