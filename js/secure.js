/* =====================================================
   secure.js - end-to-end encryption helpers (WebCrypto)
   The secret chat key is handed out by the gate Worker only after the
   VIP code is correct. It lives in memory only; it is never saved and
   never sent to Firebase. Everything that goes to the database is
   AES-GCM encrypted with a key derived from it.
   ===================================================== */
(function (root) {
  const subtle = root.crypto.subtle;
  const te = new TextEncoder(), td = new TextDecoder();
  let encKey = null, macKey = null;

  function b64(bytes) {                         // bytes -> url-safe base64 (chunked: big photos are fine)
    let s = "";
    for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function unb64(str) {
    str = str.replace(/-/g, "+").replace(/_/g, "/"); while (str.length % 4) str += "=";
    const bin = atob(str), out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  // master key (base64 from the gate Worker) -> one AES key for content, one HMAC key for names/ids
  async function setKey(masterB64) {
    const raw = unb64(masterB64);
    const hk = await subtle.importKey("raw", raw, "HKDF", false, ["deriveKey"]);
    const salt = te.encode("akirah-chat-v1");
    encKey = await subtle.deriveKey({ name: "HKDF", hash: "SHA-256", salt, info: te.encode("content") }, hk, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
    macKey = await subtle.deriveKey({ name: "HKDF", hash: "SHA-256", salt, info: te.encode("ids") }, hk, { name: "HMAC", hash: "SHA-256", length: 256 }, false, ["sign"]);
  }

  // object -> "v1.<iv>.<ciphertext>"
  async function enc(obj) {
    const iv = root.crypto.getRandomValues(new Uint8Array(12));
    const ct = new Uint8Array(await subtle.encrypt({ name: "AES-GCM", iv }, encKey, te.encode(JSON.stringify(obj))));
    return "v1." + b64(iv) + "." + b64(ct);
  }
  // "v1...." -> object, or null if it was not made with our key (or was tampered with)
  async function dec(str) {
    try {
      if (typeof str !== "string") return null;
      const p = str.split(".");
      if (p.length !== 3 || p[0] !== "v1") return null;
      const pt = await subtle.decrypt({ name: "AES-GCM", iv: unb64(p[1]) }, encKey, unb64(p[2]));
      return JSON.parse(td.decode(pt));
    } catch (e) { return null; }
  }
  // a person's id in the database: a keyed hash of their name, so the database never contains the name
  async function hid(name) {
    const norm = String(name || "").toLowerCase().replace(/[^\p{L}\p{N}\p{M}]+/gu, "") || String(name || "").trim();
    const sig = new Uint8Array(await subtle.sign("HMAC", macKey, te.encode("id|" + norm)));
    return "p" + Array.from(sig.subarray(0, 8)).map(b => b.toString(16).padStart(2, "0")).join("");
  }

  root.Secure = { setKey, enc, dec, hid, _b64: b64, _unb64: unb64 };
})(typeof window !== "undefined" ? window : globalThis);
