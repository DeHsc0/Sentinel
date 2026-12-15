"use client";

import bs58 from "bs58";

/* Client authentication for the Sentinel API.
   Contract (app/api/auth): POST /api/auth/nonce { address } -> { nonce }
   (nonce is a Redis key, 10-minute TTL), then POST /api/auth with the signed
   SIWS message; the response sets the httpOnly session cookie. */

const NONCE_TTL_MS = 10 * 60 * 1000;

export type AuthProgress =
  | "requesting-nonce"
  | "awaiting-signature"
  | "verifying"
  | "done";

export async function requestNonce(address: string): Promise<string> {
  const res = await fetch("/api/auth/nonce", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ address }),
  });
  if (!res.ok) throw new Error(`Could not get a nonce (status ${res.status}).`);
  const { nonce } = (await res.json()) as { nonce?: string };
  if (!nonce) throw new Error("Could not get a nonce.");
  return nonce;
}

export function buildAuthMessage(address: string, nonce: string): string {
  const issuedAt = new Date().toISOString();
  const expiresAt = new Date(Date.now() + NONCE_TTL_MS).toISOString();
  return [
    `${window.location.host} wants you to sign in with your Solana account:`,
    address,
    "",
    "Sign in with Solana to Sentinel.",
    "",
    `URI: ${window.location.origin}`,
    "Version: 1",
    "Chain ID: solana:devnet",
    `Nonce: ${nonce}`,
    `Issued At: ${issuedAt}`,
    `Expiration Time: ${expiresAt}`,
  ].join("\n");
}

export async function authenticateWithWallet(
  address: string,
  signMessage: (message: Uint8Array) => Promise<Uint8Array>,
  onProgress?: (progress: AuthProgress) => void,
): Promise<void> {
  onProgress?.("requesting-nonce");
  const nonce = await requestNonce(address);
  const message = buildAuthMessage(address, nonce);

  onProgress?.("awaiting-signature");
  let rawSignature: Uint8Array;
  try {
    rawSignature = new Uint8Array(
      await signMessage(new TextEncoder().encode(message)),
    );
  } catch {
    throw new Error("Signature request was rejected or unsupported by this wallet.");
  }

  onProgress?.("verifying");
  const res = await fetch("/api/auth", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      address,
      message,
      signature: bs58.encode(rawSignature),
      nonce,
      username: address,
    }),
  });
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { message?: string } | null;
    throw new Error(body?.message || `Login failed with status ${res.status}.`);
  }
  onProgress?.("done");
}
