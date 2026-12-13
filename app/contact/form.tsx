"use client";
import { useEffect, useRef, useState } from "react";
import { CircleAlert, CircleCheck, LoaderCircle, Send } from "lucide-react";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Textarea } from "../../components/ui/textarea";
import { dictionaries } from "../../lib/i18n";
import type { Locale } from "../../lib/routes";
export default function ContactForm({ locale = "en" }: { locale?: Locale }) {
  const d = dictionaries[locale];
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const submitting = useRef(false);
  const started = useRef(0);
  useEffect(() => {
    started.current = Date.now();
  }, []);
  return (
    <form
      className="contact-form form-grid"
      aria-busy={busy}
      onFocus={() => {
        if (!started.current || Date.now() - started.current > 86400000)
          started.current = Date.now();
      }}
      onSubmit={async (e) => {
        e.preventDefault();
        if (submitting.current) return;
        submitting.current = true;
        const form = e.currentTarget;
        const controller = new AbortController();
        const timeout = window.setTimeout(() => controller.abort(), 35000);
        setStatus("");
        setBusy(true);
        setFailed(false);
        try {
          const r = await fetch("/api/contact", {
            method: "POST",
            signal: controller.signal,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              ...Object.fromEntries(new FormData(form)),
              startedAt: started.current,
            }),
          });
          const response = await r.json().catch(() => null);
          if (r.ok && response?.code === "sent") {
            setStatus(d.success);
            form.reset();
            started.current = 0;
          } else {
            setFailed(true);
            const errors: Record<number, string> = {
              400: d.invalid,
              408: d.sendUnavailable,
              413: d.invalid,
              429: d.rate,
              502:
                response?.code === "delivery_unconfirmed"
                  ? d.sendTimeout
                  : d.sendError,
              503: d.sendUnavailable,
              504: d.sendTimeout,
            };
            setStatus(errors[r.status] ?? d.sendError);
          }
        } catch {
          setFailed(true);
          // A lost response cannot establish whether Telegram accepted the POST.
          setStatus(d.sendTimeout);
        } finally {
          window.clearTimeout(timeout);
          submitting.current = false;
          setBusy(false);
        }
      }}
    >
      <h2>{d.formTitle}</h2>
      <div className="field">
        <Label htmlFor="contact-name">{d.name}</Label>
        <Input
          id="contact-name"
          name="name"
          autoComplete="name"
          required
          minLength={2}
          maxLength={100}
          disabled={busy}
        />
      </div>
      <div className="field">
        <Label htmlFor="contact-email">{d.email}</Label>
        <Input
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength={254}
          disabled={busy}
        />
      </div>
      <div className="field">
        <Label htmlFor="contact-message">{d.message}</Label>
        <Textarea
          id="contact-message"
          name="message"
          required
          minLength={10}
          maxLength={3000}
          rows={5}
          disabled={busy}
        />
      </div>
      <div className="honeypot" aria-hidden="true">
        <label htmlFor="website">{d.url}</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <Button type="submit" className="contact-submit" disabled={busy}>
        {busy ? (
          <LoaderCircle
            className="motion-safe:animate-spin"
            size={17}
            aria-hidden="true"
          />
        ) : (
          <Send size={17} aria-hidden="true" />
        )}
        {busy ? d.sending : d.send}
      </Button>
      <p className="privacy">{d.privacy}</p>
      <p
        className={`form-status ${failed ? "error" : ""}`}
        role="status"
        aria-live="polite"
      >
        {status &&
          (failed ? (
            <CircleAlert size={17} aria-hidden="true" />
          ) : (
            <CircleCheck size={17} aria-hidden="true" />
          ))}
        {status}
      </p>
    </form>
  );
}
