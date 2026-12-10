/** Review submission form (BRD FR-REV-02). Saved as pending until approved. */
import { useEffect, useRef, useState } from "preact/hooks";

type Props = { lang: "hi" | "en"; s: Record<string, string>; siteKey: string };

export default function ReviewForm({ lang, s, siteKey }: Props) {
  const [f, setF] = useState({ name: "", city: "", rating: 0, comment: "", consent: false, website: "" });
  const [errors, setErrors] = useState<Set<string>>(new Set());
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [notice, setNotice] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const token = useRef("");
  const widget = useRef<string | undefined>(undefined);

  useEffect(() => {
    const render = () => {
      if (!window.turnstile || !box.current || widget.current) return;
      widget.current = window.turnstile.render(box.current, { sitekey: siteKey, language: lang, callback: (t: string) => (token.current = t) });
    };
    if (window.turnstile) render();
    else {
      const sc = document.createElement("script");
      sc.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      sc.async = true;
      sc.onload = render;
      document.head.appendChild(sc);
    }
  }, []);

  const submit = async (e: Event) => {
    e.preventDefault();
    setState("busy");
    setNotice("");
    setErrors(new Set());
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...f, city: f.city || undefined, turnstileToken: token.current }),
    }).catch(() => null);
    const body = (await res?.json().catch(() => ({}))) as { error?: { code?: string; fields?: string[] } } | undefined;
    if (res?.status === 202) return setState("done");
    setState("idle");
    if (body?.error?.fields?.length) setErrors(new Set(body.error.fields));
    else setNotice(s[res?.status === 429 ? "bk.err.rate" : body?.error?.code === "spam_check_failed" ? "bk.err.spam" : "bk.err.server"]);
    if (widget.current) window.turnstile?.reset(widget.current);
  };

  if (state === "done") return <p class="bk-notice" role="status" style="border-color:var(--c-primary);background:#eef6f1">{s["reviews.thanks"]}</p>;
  const err = (k: string) => errors.has(k);
  return (
    <form class="bk" onSubmit={submit} noValidate data-clarity-mask="true">
      <h2>{s["reviews.formTitle"]}</h2>
      {notice && <p class="bk-notice" role="alert">{notice}</p>}
      <label class="bk-field"><span>{s["reviews.name"]}</span>
        <input value={f.name} maxLength={60} required aria-invalid={err("name")} onInput={(e) => setF({ ...f, name: e.currentTarget.value })} />
        {err("name") && <small class="bk-err">{s["bk.err.field"]}</small>}</label>
      <label class="bk-field"><span>{s["reviews.city"]}</span>
        <input value={f.city} maxLength={60} onInput={(e) => setF({ ...f, city: e.currentTarget.value })} /></label>
      <fieldset class="bk-field stars" aria-invalid={err("rating")}>
        <legend>{s["reviews.rating"]}</legend>
        {[1, 2, 3, 4, 5].map((n) => (
          <label class="star">
            <input type="radio" name="rating" value={n} checked={f.rating === n} onChange={() => setF({ ...f, rating: n })} />
            <span aria-hidden="true">{n <= f.rating ? "★" : "☆"}</span>
            <span class="sr-only">{s["reviews.stars"].replace("{n}", String(n))}</span>
          </label>
        ))}
        {err("rating") && <small class="bk-err">{s["bk.err.field"]}</small>}
      </fieldset>
      <label class="bk-field"><span>{s["reviews.comment"]}</span>
        <textarea rows={4} maxLength={600} required aria-invalid={err("comment")} aria-describedby="rv-help" value={f.comment} onInput={(e) => setF({ ...f, comment: e.currentTarget.value })} />
        <small id="rv-help">{s["reviews.commentHelp"]}</small>
        {err("comment") && <small class="bk-err">{s["bk.err.field"]}</small>}</label>
      <label class="bk-hp" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={f.website} onInput={(e) => setF({ ...f, website: e.currentTarget.value })} /></label>
      <label class="bk-consent"><input type="checkbox" checked={f.consent} onChange={(e) => setF({ ...f, consent: e.currentTarget.checked })} aria-invalid={err("consent")} />
        <span>{s["reviews.consent"]}</span></label>
      {err("consent") && <small class="bk-err">{s["bk.err.field"]}</small>}
      <div ref={box} class="bk-turnstile" />
      <button class="btn btn-primary" type="submit" disabled={state === "busy"}>{s["reviews.submit"]}</button>
    </form>
  );
}
