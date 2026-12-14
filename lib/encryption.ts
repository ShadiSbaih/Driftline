import "server-only";
import crypto from "crypto";

// lib/encryption.ts — symmetric encryption for stored credentials.
// AES algorithm string is [uncertain] in the transcript (best reading
// `aes-256-cbc`); the IV is prepended to the ciphertext, hex-encoded,
// and the key comes from ENCRYPTION_KEY (32-byte hex from
// `openssl rand -hex 32`), never NEXT_PUBLIC_.
// The "unknown cipher" fix from the video: the algorithm name uses a
// dash (aes-256-cbc), never an underscore.

const ALG = "aes-256-cbc";

function getKey(): Buffer {
  const key = process.env.ENCRYPTION_KEY;
  if (!key) {
    throw new Error(
      "ENCRYPTION_KEY is not set. Generate one with: openssl rand -hex 32"
    );
  }
  const buf = Buffer.from(key, "hex");
  if (buf.length !== 32) {
    throw new Error("ENCRYPTION_KEY must be 32 bytes (64 hex characters)");
  }
  return buf;
}

export const symmetricEncrypt = (data: string): string => {
  const key = getKey();
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(ALG, key, iv);
  const encrypted = Buffer.concat([
    cipher.update(data, "utf8"),
    cipher.final(),
  ]);
  // iv:ciphertext, both hex — decrypt splits on the first ":".
  return `${iv.toString("hex")}:${encrypted.toString("hex")}`;
};

export const symmetricDecrypt = (encryptedData: string): string => {
  const key = getKey();
  const separatorIndex = encryptedData.indexOf(":");
  if (separatorIndex === -1) {
    throw new Error("Cannot decrypt credential: malformed encrypted value");
  }
  const iv = Buffer.from(encryptedData.slice(0, separatorIndex), "hex");
  const encrypted = Buffer.from(encryptedData.slice(separatorIndex + 1), "hex");
  const decipher = crypto.createDecipheriv(ALG, key, iv);
  const decrypted = Buffer.concat([
    decipher.update(encrypted),
    decipher.final(),
  ]);
  return decrypted.toString("utf8");
};
