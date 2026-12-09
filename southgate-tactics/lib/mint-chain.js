/**
 * Robinhood Chain Testnet helpers for the Ashlamp character mint page.
 * Browser-only wallet access goes through window.ethereum; this module
 * never accepts or stores a private key.
 */
"use strict";

export var ROBINHOOD_TESTNET = {
  chainId: 46630,
  chainIdHex: "0xb626",
  name: "Robinhood Chain Testnet",
  rpcUrl: "https://rpc.testnet.chain.robinhood.com",
  explorerUrl: "https://explorer.testnet.chain.robinhood.com",
  faucetUrl: "https://faucet.testnet.chain.robinhood.com",
  currency: { name: "ETH", symbol: "ETH", decimals: 18 }
};

export var CHARACTER_NFT = "0x36F510a3E679f5dead6e9DEa69510A0d50528809";
export var STATUE_CONTRACT = "0xd4bfD5CCF5019A72E5289820bB641E2defbE4cFB";
export var COLLECTION_NAME = "Ashlamp Character";
export var COLLECTION_SYMBOL = "ASHLC";
export var CACHE_BUST = "20261207b";

/** Class ids follow CharacterClasses.sol / the game party display order. */
export var CLASS_KEYS = ["sword", "archer", "armor", "cavalier", "thief", "fighter"];

var MINT_SELECTOR = "0x1249c58b";
var CHARACTER_OF_SELECTOR = "0x2acde78d";
var OWNER_OF_SELECTOR = "0x6352211e";
var TRANSFER_TOPIC = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";
var MINTED_TOPIC = "0xc30180be2c2c1aa53fc6f1f469bdc290a34b0b0cc7d29cc5b0e63839b2206c37";

export function classKeyOf(classId) {
  var id = Number(classId);
  if (!Number.isInteger(id) || id < 0 || id >= CLASS_KEYS.length) return null;
  return CLASS_KEYS[id];
}

export function classI18nKey(classId) {
  var key = classKeyOf(classId);
  return key ? "class." + key : null;
}

export function isCorrectChain(chainId) {
  if (chainId == null || chainId === "") return false;
  if (typeof chainId === "string") {
    var s = chainId.trim().toLowerCase();
    if (s.indexOf("0x") === 0) {
      return Number.parseInt(s, 16) === ROBINHOOD_TESTNET.chainId;
    }
    if (/^\d+$/.test(s)) return Number(s) === ROBINHOOD_TESTNET.chainId;
    return false;
  }
  return Number(chainId) === ROBINHOOD_TESTNET.chainId;
}

export function addChainParams() {
  return {
    chainId: ROBINHOOD_TESTNET.chainIdHex,
    chainName: ROBINHOOD_TESTNET.name,
    nativeCurrency: {
      name: ROBINHOOD_TESTNET.currency.name,
      symbol: ROBINHOOD_TESTNET.currency.symbol,
      decimals: ROBINHOOD_TESTNET.currency.decimals
    },
    rpcUrls: [ROBINHOOD_TESTNET.rpcUrl],
    blockExplorerUrls: [ROBINHOOD_TESTNET.explorerUrl]
  };
}

export function explorerTxUrl(hash) {
  var h = String(hash || "").trim();
  if (!h) return ROBINHOOD_TESTNET.explorerUrl;
  if (h.indexOf("0x") !== 0) h = "0x" + h;
  return ROBINHOOD_TESTNET.explorerUrl + "/tx/" + h;
}

export function explorerTokenUrl(tokenId, contractAddress) {
  var addr = contractAddress || CHARACTER_NFT;
  return ROBINHOOD_TESTNET.explorerUrl + "/token/" + addr + "/instance/" + String(tokenId);
}

export function explorerAddressUrl(address) {
  return ROBINHOOD_TESTNET.explorerUrl + "/address/" + (address || CHARACTER_NFT);
}

export function shortAddress(address) {
  var a = String(address || "");
  if (a.length < 12) return a;
  return a.slice(0, 6) + "…" + a.slice(-4);
}

export function pad32(value) {
  var hex;
  if (typeof value === "bigint") hex = value.toString(16);
  else if (typeof value === "number") {
    if (!Number.isFinite(value) || value < 0) throw new Error("invalid number");
    hex = Math.trunc(value).toString(16);
  } else {
    hex = String(value || "").trim().toLowerCase();
    if (hex.indexOf("0x") === 0) hex = hex.slice(2);
    if (!/^[0-9a-f]*$/.test(hex)) throw new Error("invalid hex");
  }
  if (hex.length > 64) throw new Error("value too large");
  return hex.padStart(64, "0");
}

export function encodeMint() {
  return MINT_SELECTOR;
}

export function encodeCharacterOf(tokenId) {
  return CHARACTER_OF_SELECTOR + pad32(tokenId);
}

export function encodeOwnerOf(tokenId) {
  return OWNER_OF_SELECTOR + pad32(tokenId);
}

export function hexToBigInt(hex) {
  var s = String(hex || "").trim().toLowerCase();
  if (!s) return null;
  if (s.indexOf("0x") !== 0) s = "0x" + s;
  if (s === "0x") return 0n;
  return BigInt(s);
}

export function decodeCharacterOf(resultHex) {
  var s = String(resultHex || "").trim().toLowerCase();
  if (s.indexOf("0x") === 0) s = s.slice(2);
  if (s.length < 128) return null;
  var classId = Number(BigInt("0x" + s.slice(0, 64)));
  var mintedAt = BigInt("0x" + s.slice(64, 128));
  return { classId: classId, mintedAt: mintedAt };
}

function normAddr(a) {
  return String(a || "").toLowerCase();
}

export function parseMintedTokenId(receipt, contractAddress) {
  var logs = (receipt && receipt.logs) || [];
  var target = normAddr(contractAddress || CHARACTER_NFT);
  var i;
  var log;
  var topics;
  var topic0;
  for (i = 0; i < logs.length; i++) {
    log = logs[i];
    if (normAddr(log.address) !== target) continue;
    topics = log.topics || [];
    topic0 = String(topics[0] || "").toLowerCase();
    if (topic0 === MINTED_TOPIC && topics[2]) {
      return hexToBigInt(topics[2]);
    }
  }
  for (i = 0; i < logs.length; i++) {
    log = logs[i];
    if (normAddr(log.address) !== target) continue;
    topics = log.topics || [];
    topic0 = String(topics[0] || "").toLowerCase();
    if (topic0 === TRANSFER_TOPIC && topics.length >= 4 && topics[3]) {
      return hexToBigInt(topics[3]);
    }
  }
  return null;
}

export function receiptFailed(receipt) {
  if (!receipt) return false;
  var status = receipt.status;
  if (status === 0 || status === "0x0" || status === "0") return true;
  return false;
}

/**
 * Map a wallet / RPC error to a stable i18n suffix: mint.<code>
 * Codes: noWallet, rejected, wrongNetwork, noFunds, pendingRequest, txFailed, txUnknown, error
 */
export function mapWalletError(err) {
  if (!err) return "error";
  if (err.code === "noWallet") return "noWallet";
  if (err.code === "timeout" || err.code === "txUnknown") return "txUnknown";
  if (err.code === "txFailed") return "txFailed";
  if (err.code === "wrongNetwork") return "wrongNetwork";
  var code = err.code;
  var msg = String(err.message || err.reason || err.shortMessage || "");
  var nested = err.data && err.data.originalError;
  if (nested && nested.code != null) {
    if (code == null || code === -32603) code = nested.code;
    if (nested.message) msg = String(nested.message);
  }
  if (
    code === 4001 ||
    code === "ACTION_REJECTED" ||
    /user rejected|user denied|rejected the request|denied transaction/i.test(msg)
  ) {
    return "rejected";
  }
  if (code === 4902 || /unrecognized chain|chain.*not (found|added)|added this chain/i.test(msg)) {
    return "wrongNetwork";
  }
  if (code === -32002 || /already pending|request already/i.test(msg)) {
    return "pendingRequest";
  }
  if (/insufficient funds|insufficient balance/i.test(msg)) {
    return "noFunds";
  }
  if (/revert|execution reverted|intrinsic gas too low/i.test(msg)) {
    return "txFailed";
  }
  return "error";
}

export function getInjectedProvider() {
  if (typeof window === "undefined") return null;
  var eth = window.ethereum;
  if (!eth) return null;
  if (Array.isArray(eth.providers) && eth.providers.length) {
    var i;
    for (i = 0; i < eth.providers.length; i++) {
      if (eth.providers[i] && eth.providers[i].isMetaMask) return eth.providers[i];
    }
    return eth.providers[0];
  }
  return eth;
}

export function requireProvider() {
  var eth = getInjectedProvider();
  if (!eth || typeof eth.request !== "function") {
    var err = new Error("no injected wallet");
    err.code = "noWallet";
    throw err;
  }
  return eth;
}

export async function requestAccounts(eth) {
  var provider = eth || requireProvider();
  var accounts = await provider.request({ method: "eth_requestAccounts" });
  if (!accounts || !accounts.length) {
    var err = new Error("no account");
    err.code = "rejected";
    throw err;
  }
  return accounts[0];
}

export async function getAccounts(eth) {
  var provider = eth || requireProvider();
  var accounts = await provider.request({ method: "eth_accounts" });
  return accounts && accounts[0] ? accounts[0] : null;
}

export async function getChainIdHex(eth) {
  var provider = eth || requireProvider();
  return provider.request({ method: "eth_chainId" });
}

export async function ensureTestnet(eth) {
  var provider = eth || requireProvider();
  try {
    await provider.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: ROBINHOOD_TESTNET.chainIdHex }]
    });
  } catch (err) {
    var code = err && err.code;
    var nested = err && err.data && err.data.originalError;
    if (nested && nested.code != null) code = nested.code;
    var msg = String((err && err.message) || "");
    if (code === 4902 || /unrecognized chain/i.test(msg)) {
      await provider.request({
        method: "wallet_addEthereumChain",
        params: [addChainParams()]
      });
      return;
    }
    throw err;
  }
}

function bumpHexGas(hex, extraNumer, extraDenom) {
  var n = BigInt(hex);
  n = (n * BigInt(extraNumer)) / BigInt(extraDenom);
  if (n === 0n) n = 1n;
  return "0x" + n.toString(16);
}

export async function sendMint(eth, from) {
  var provider = eth || requireProvider();
  var tx = {
    from: from,
    to: CHARACTER_NFT,
    data: encodeMint(),
    value: "0x0"
  };
  try {
    var gas = await provider.request({ method: "eth_estimateGas", params: [tx] });
    if (gas) tx.gas = bumpHexGas(gas, 12n, 10n);
  } catch (err) {
    var mapped = mapWalletError(err);
    if (mapped === "rejected" || mapped === "pending" || mapped === "noFunds" || mapped === "wrongNetwork") {
      throw err;
    }
    var fail = new Error(err && err.message ? err.message : "estimate failed");
    fail.code = "txFailed";
    fail.cause = err;
    throw fail;
  }
  return provider.request({ method: "eth_sendTransaction", params: [tx] });
}

export async function waitForReceipt(eth, hash, options) {
  var provider = eth || requireProvider();
  var opts = options || {};
  var timeoutMs = opts.timeoutMs || 180000;
  var intervalMs = opts.intervalMs || 1500;
  var started = Date.now();
  var receipt;
  while (Date.now() - started < timeoutMs) {
    receipt = await provider.request({
      method: "eth_getTransactionReceipt",
      params: [hash]
    });
    if (receipt) return receipt;
    await new Promise(function (resolve) {
      setTimeout(resolve, intervalMs);
    });
  }
  var err = new Error("timed out waiting for receipt");
  err.code = "timeout";
  throw err;
}

export async function callCharacterOf(eth, tokenId) {
  var provider = eth || requireProvider();
  var result = await provider.request({
    method: "eth_call",
    params: [{ to: CHARACTER_NFT, data: encodeCharacterOf(tokenId) }, "latest"]
  });
  return decodeCharacterOf(result);
}
