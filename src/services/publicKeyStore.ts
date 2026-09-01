import { invoke } from "@tauri-apps/api/core";
import type { SshKey } from "@/types";

// Offline edition: the server-side public-key directory is removed. Key
// derivation stays (it is a local Rust command); publishing does nothing.
export interface DeriveResult { publicKey: string }
export interface DeriveError { error: "encrypted" | "invalid" }

export async function derivePublicKey(
  privateKey: string,
  passphrase?: string | null,
): Promise<DeriveResult | DeriveError> {
  try {
    const publicKey = await invoke<string>("ssh_public_key_from_private", {
      privateKey,
      passphrase: passphrase || null,
    });
    return { publicKey: publicKey.trim() };
  } catch (err) {
    return { error: String(err).includes("ENCRYPTED") ? "encrypted" : "invalid" };
  }
}

export async function ensurePublicKey(sshKey: SshKey): Promise<string | null> {
  return (sshKey as { public_key?: string }).public_key ?? null;
}
