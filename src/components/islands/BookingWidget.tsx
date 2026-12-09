/** Booking widget island (LLD section 3.3): type → date and slot → details → confirmation. */
import { useEffect, useRef, useState } from "preact/hooks";
import { todayIst } from "../../lib/slots";
import { classifyResponse, icsFile, monthGrid, shiftMonth, slotLabel12, whenLabel, type ApiError } from "../../lib/booking-ui";

type Strings = Record<string, string>;
type Slot = { start: string; label: string; available: boolean };
type Props = { lang: "hi" | "en"; s: Strings; siteKey: string };

declare global {
  interface Window {
    turnstile?: { render: (el: HTMLElement, o: Record<string, unknown>) => string; reset: (id?: string) => void };
    ahcTrack?: (name: string, params?: Record<string, string>) => void;
  }
}
// The consent-gated analytics helper (week 4) defines window.ahcTrack; until then this is a no-op.
const track = (name: string, params: Record<string, string> = {}) => window.ahcTrack?.(name, params);

type Field = "fullName" | "phone" | "age" | "gender" | "city" | "concern" | "consent";
type Form = Record<Field, string>;
const EMPTY: Form = { fullName: "", phone: "", age: "", gender: "", city: "", concern: "", consent: "" };

export default function BookingWidget({ lang, s, siteKey }: Props) {
  // Computed in the browser: the page itself is prerendered
  const [todayMonth] = useState(() => todayIst().slice(0, 7));
  const months = s["bk.months"].split(",");
  const weekdays = s["bk.weekdays"].split(",");
  const lastMonth = shiftMonth(todayMonth, 1); // max advance is 30 days
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [visitMode, setVisitMode] = useState<"video" | "audio" | "">("");
  const [patientType, setPatientType] = useState<"new" | "followup" | "">("");
  const [month, setMonth] = useState(todayMonth);
  const [freeByDay, setFreeByDay] = useState<Record<string, number> | null>(null);
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [slot, setSlot] = useState<Slot | null>(null);
  const [form, setForm] = useState<Form>(EMPTY);
  const [website, setWebsite] = useState(""); // honeypot
  const [errors, setErrors] = useState<Set<string>>(new Set());
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ bookingCode: string; slotStart: string; waLink: string } | null>(null);
  const tsBox = useRef<HTMLDivElement>(null);
  const tsId = useRef<string | undefined>(undefined);
  const tsToken = useRef("");
  const heading = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  // Move focus to the step heading for keyboard and screen-reader users (not on first load)
  useEffect(() => {
    if (firstRender.current) firstRender.current = false;
    else heading.current?.focus();
  }, [step]);

  useEffect(() => {
    if (step !== 2) return;
    setFreeByDay(null);
    fetch(`/api/availability?month=${month}`)
      .then((r) => r.json() as Promise<{ days: { date: string; free: number }[] }>)
      .then((d: { days: { date: string; free: number }[] }) => setFreeByDay(Object.fromEntries(d.days.map((x) => [x.date, x.free]))))
      .catch(() => setFreeByDay({}));
  }, [step, month]);

  const loadSlots = (d: string) => {
    setDate(d);
    setSlot(null);
    setSlots(null);
    fetch(`/api/slots?date=${d}`)
      .then((r) => r.json() as Promise<{ slots: Slot[] }>)
      .then((x: { slots: Slot[] }) => setSlots(x.slots))
      .catch(() => setSlots([]));
  };

  // Turnstile, loaded only on the details step
  useEffect(() => {
    if (step !== 3 || !tsBox.current) return;
    const render = () => {
      if (!window.turnstile || !tsBox.current || tsId.current) return;
      tsId.current = window.turnstile.render(tsBox.current, {
        sitekey: siteKey,
        language: lang,
        callback: (tok: string) => (tsToken.current = tok),
        "expired-callback": () => (tsToken.current = ""),
      });
    };
    if (window.turnstile) render();
    else {
      const sc = document.createElement("script");
      sc.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      sc.async = true;
      sc.onload = render;
      document.head.appendChild(sc);
    }
    return () => {
      tsId.current = undefined;
      tsToken.current = "";
    };
  }, [step]);

  const set = (k: Field) => (e: Event) => {
    const el = e.currentTarget as HTMLInputElement;
    setForm({ ...form, [k]: el.type === "checkbox" ? (el.checked ? "1" : "") : el.value });
  };

  const submit = async (e: Event) => {
    e.preventDefault();
    if (!slot || !visitMode || !patientType) return;
    setBusy(true);
    setNotice("");
    setErrors(new Set());
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          slotStart: slot.start, visitMode, patientType, lang,
          fullName: form.fullName, phone: form.phone, age: Number(form.age), gender: form.gender,
          city: form.city, concern: form.concern, consent: form.consent === "1",
          turnstileToken: tsToken.current, website,
        }),
      });
      const body = (await res.json().catch(() => ({}))) as ApiError & { bookingCode?: string; slotStart?: string; waLink?: string };
      const kind = classifyResponse(res.status, body);
      if (kind === "ok") {
        setResult({ bookingCode: body.bookingCode!, slotStart: body.slotStart!, waLink: body.waLink! });
        track("booking_submitted", { lang });
        setStep(4);
      } else if (kind === "slot_taken") {
        setNotice(s["bk.err.slotTaken"]);
        setStep(2);
        loadSlots(date);
      } else if (kind === "fields") {
        setErrors(new Set(body.error!.fields));
      } else {
        setNotice(s[kind === "rate" ? "bk.err.rate" : kind === "spam" ? "bk.err.spam" : "bk.err.server"]);
        if (tsId.current) window.turnstile?.reset(tsId.current);
      }
    } catch {
      setNotice(s["bk.err.server"]);
    } finally {
      setBusy(false);
    }
  };

  const downloadIcs = () => {
    if (!result) return;
    const ics = icsFile({
      code: result.bookingCode, slotStartUtc: result.slotStart, minutes: 20,
      title: `Dr. Ayushi HomeoCare (${result.bookingCode})`, description: s["bk.doneNote"],
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    a.download = `${result.bookingCode}.ics`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const steps = [s["bk.step1"], s["bk.step2"], s["bk.step3"], s["bk.step4"]];
  const err = (f: Field) => errors.has(f);
  const fieldError = (f: Field) => err(f) && <small class="bk-err" id={`${f}-err`}>{s["bk.err.field"]}</small>;
  const input = (f: Field, label: string, extra: Record<string, unknown> = {}) => (
    <label class="bk-field">
      <span>{label}</span>
      <input name={f} value={form[f]} onInput={set(f)} aria-invalid={err(f)} aria-describedby={err(f) ? `${f}-err` : undefined} required {...extra} />
      {fieldError(f)}
    </label>
  );

  return (
    <div class="bk" data-clarity-mask="true">
      <ol class="bk-steps">
        {steps.map((label, i) => <li aria-current={step === i + 1 ? "step" : undefined}>{label}</li>)}
      </ol>
      <h2 tabIndex={-1} ref={heading}>{steps[step - 1]}</h2>
      {notice && <p class="bk-notice" role="alert">{notice}</p>}

      {step === 1 && (
        <div>
          <div class="bk-cards" role="group" aria-label={s["bk.step1"]}>
            {(["video", "audio"] as const).map((m) => (
              <button type="button" class="bk-card" aria-pressed={visitMode === m} onClick={() => setVisitMode(m)}>{s[`bk.${m}`]}</button>
            ))}
          </div>
          <div class="bk-cards" role="group">
            {(["new", "followup"] as const).map((p) => (
              <button type="button" class="bk-card" aria-pressed={patientType === p} onClick={() => setPatientType(p)}>{s[`bk.${p}`]}</button>
            ))}
          </div>
          <button type="button" class="btn btn-primary" disabled={!visitMode || !patientType}
            onClick={() => { track("booking_started", { lang }); setStep(2); }}>{s["bk.next"]}</button>
        </div>
      )}

      {step === 2 && (
        <div>
          <div class="bk-month">
            <button type="button" aria-label={s["bk.prevMonth"]} disabled={month <= todayMonth} onClick={() => setMonth(shiftMonth(month, -1))}>‹</button>
            <strong aria-live="polite">{months[Number(month.slice(5)) - 1]} {month.slice(0, 4)}</strong>
            <button type="button" aria-label={s["bk.nextMonth"]} disabled={month >= lastMonth} onClick={() => setMonth(shiftMonth(month, 1))}>›</button>
          </div>
          <div class="bk-grid" aria-label={s["bk.pickDay"]}>
            {weekdays.map((w) => <span class="bk-wd">{w}</span>)}
            {monthGrid(month).map((d) =>
              d === null ? <span /> : (
                <button type="button" class="bk-day" aria-pressed={d === date}
                  disabled={!freeByDay || !freeByDay[d]} onClick={() => loadSlots(d)}>{Number(d.slice(8))}</button>
              ),
            )}
          </div>
          {!freeByDay && <p>{s["bk.loading"]}</p>}
          {date && (
            <div>
              <h3>{s["bk.pickSlot"]}</h3>
              {!slots ? <p>{s["bk.loading"]}</p> : slots.some((x) => x.available) ? (
                <div class="bk-slots">
                  {slots.map((x) => (
                    <button type="button" class="bk-slot" disabled={!x.available} aria-pressed={slot?.start === x.start} onClick={() => setSlot(x)}>{slotLabel12(x.label)}</button>
                  ))}
                </div>
              ) : <p>{s["bk.noSlots"]}</p>}
            </div>
          )}
          <div class="bk-nav">
            <button type="button" class="btn btn-outline" onClick={() => setStep(1)}>{s["bk.back"]}</button>
            <button type="button" class="btn btn-primary" disabled={!slot} onClick={() => { setNotice(""); setStep(3); }}>{s["bk.next"]}</button>
          </div>
        </div>
      )}

      {step === 3 && slot && (
        <form onSubmit={submit} noValidate>
          <p><strong>{whenLabel(slot.start, months)}</strong> · {s[`bk.${visitMode}`]}</p>
          {input("fullName", s["bk.fullName"], { autocomplete: "name", maxLength: 80 })}
          {input("phone", s["bk.phone"], { type: "tel", inputMode: "tel", autocomplete: "tel", maxLength: 14 })}
          {input("age", s["bk.age"], { type: "number", min: 0, max: 120, inputMode: "numeric" })}
          <label class="bk-field">
            <span>{s["bk.gender"]}</span>
            <select name="gender" value={form.gender} onChange={set("gender")} aria-invalid={err("gender")} required>
              <option value="" />
              {(["male", "female", "other"] as const).map((g) => <option value={g}>{s[`bk.${g}`]}</option>)}
            </select>
            {fieldError("gender")}
          </label>
          {input("city", s["bk.city"], { autocomplete: "address-level2", maxLength: 60 })}
          <label class="bk-field">
            <span>{s["bk.concern"]}</span>
            <textarea name="concern" value={form.concern} onInput={set("concern")} aria-invalid={err("concern")} maxLength={500} rows={3} required />
            {fieldError("concern")}
          </label>
          {/* Honeypot: hidden from people, filled by bots */}
          <label class="bk-hp" aria-hidden="true">
            Website
            <input name="website" tabIndex={-1} autoComplete="off" value={website} onInput={(e) => setWebsite((e.currentTarget as HTMLInputElement).value)} />
          </label>
          <label class="bk-consent">
            <input type="checkbox" checked={form.consent === "1"} onChange={set("consent")} aria-invalid={err("consent")} required />
            <span>{s["bk.consent"]} <a href={`/${lang}/legal/privacy`} target="_blank">{s["bk.privacyLink"]}</a></span>
          </label>
          {fieldError("consent")}
          <div ref={tsBox} class="bk-turnstile" />
          <div class="bk-nav">
            <button type="button" class="btn btn-outline" onClick={() => setStep(2)}>{s["bk.back"]}</button>
            <button type="submit" class="btn btn-primary" disabled={busy}>{busy ? s["bk.submitting"] : s["bk.submit"]}</button>
          </div>
        </form>
      )}

      {step === 4 && result && (
        <div class="bk-done">
          <p class="bk-done-title">{s["bk.done"]}</p>
          <dl>
            <dt>{s["bk.code"]}</dt><dd><strong>{result.bookingCode}</strong></dd>
            <dt>{s["bk.when"]}</dt><dd>{whenLabel(result.slotStart, months)}</dd>
            <dt>{s["bk.mode"]}</dt><dd>{s[`bk.${visitMode}`]}</dd>
          </dl>
          <p>{s["bk.doneNote"]}</p>
          <div class="bk-nav">
            <a class="btn btn-primary" target="_blank" rel="noopener" href={result.waLink}
              data-track="whatsapp_click" data-track-location="confirmation">{s["bk.sendWhatsapp"]}</a>
            <button type="button" class="btn btn-outline" onClick={downloadIcs}>{s["bk.addCalendar"]}</button>
          </div>
        </div>
      )}
    </div>
  );
}
