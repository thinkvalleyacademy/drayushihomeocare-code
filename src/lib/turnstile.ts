/** Cloudflare Turnstile server-side check (HLD ADR-9). */
export type VerifyTurnstile = (token: string, ip?: string) => Promise<boolean>;

export const turnstileVerifier =
  (secret: string, fetchFn: typeof fetch = fetch): VerifyTurnstile =>
  async (token, ip) => {
    const body = new FormData();
    body.append("secret", secret);
    body.append("response", token);
    if (ip) body.append("remoteip", ip);
    try {
      const res = await fetchFn("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body });
      const data = (await res.json()) as { success?: boolean };
      return data.success === true;
    } catch {
      return false;
    }
  };
