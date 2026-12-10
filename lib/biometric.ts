import { BRAND } from "@/lib/brand";

/**
 * Device fingerprint / screen-lock check through WebAuthn (a platform authenticator
 * with user verification). Demo only: there is no server, so the result is trusted
 * as-is and no signature is checked. The credential id is kept in localStorage.
 */

const STORAGE_KEY = "zo-biometric-credential";

export type BiometricResult = "ok" | "cancelled" | "unavailable";

/** True when this device can verify the user with fingerprint, face or screen lock. */
export async function isBiometricAvailable(): Promise<boolean> {
  try {
    if (typeof window === "undefined" || !window.isSecureContext || !window.PublicKeyCredential) return false;
    return await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
  } catch {
    return false;
  }
}

const randomBytes = (n: number) => crypto.getRandomValues(new Uint8Array(n));

function toBase64Url(buf: ArrayBuffer): string {
  let s = "";
  new Uint8Array(buf).forEach((b) => (s += String.fromCharCode(b)));
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(s: string): Uint8Array<ArrayBuffer> {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  const out = new Uint8Array(new ArrayBuffer(bin.length));
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function register(): Promise<void> {
  const cred = (await navigator.credentials.create({
    publicKey: {
      challenge: randomBytes(32),
      rp: { name: BRAND.name },
      user: { id: randomBytes(16), name: `${BRAND.shortName ?? BRAND.name} user`, displayName: BRAND.name },
      pubKeyCredParams: [
        { type: "public-key", alg: -7 }, // ES256
        { type: "public-key", alg: -257 }, // RS256
      ],
      authenticatorSelection: { authenticatorAttachment: "platform", userVerification: "required", residentKey: "discouraged" },
      attestation: "none",
      timeout: 60_000,
    },
  })) as PublicKeyCredential | null;
  if (!cred) throw new DOMException("No credential", "NotAllowedError");
  localStorage.setItem(STORAGE_KEY, toBase64Url(cred.rawId));
}

/**
 * Ask the device to verify the user. The first call registers a credential (that prompt
 * already needs the fingerprint, so it counts as a successful check). Call it straight
 * from a tap handler: Safari only shows the prompt during a user gesture.
 */
export async function verifyWithBiometric(): Promise<BiometricResult> {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      await register();
      return "ok";
    }
    const assertion = await navigator.credentials.get({
      publicKey: {
        challenge: randomBytes(32),
        allowCredentials: [{ type: "public-key", id: fromBase64Url(saved) }],
        userVerification: "required",
        timeout: 60_000,
      },
    });
    return assertion ? "ok" : "cancelled";
  } catch (e) {
    const name = e instanceof DOMException ? e.name : "";
    // NotAllowedError: dismissed, timed out, or not recognised. Anything else means the
    // device or browser cannot do it here (e.g. insecure origin), so use the PIN.
    return name === "NotAllowedError" || name === "AbortError" ? "cancelled" : "unavailable";
  }
}

