import { useState, type FormEvent } from "react";
import { Check, Copy, ArrowUpRight } from "lucide-react";
import { INQUIRY_TRACKS } from "../data/galfold";
import { GalfoldMark } from "./Wordmark";

export function ColloquiumSection() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [affiliation, setAffiliation] = useState("");
  const [track, setTrack] = useState<string>(INQUIRY_TRACKS[0]);
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "error" | "drafted">("idle");
  const [copied, setCopied] = useState(false);

  const buildDraft = () =>
    [
      `Subject: GALFOLD Inquiry — ${track}`,
      `From: ${name.trim()}${affiliation.trim() ? ` (${affiliation.trim()})` : ""} <${email.trim()}>`,
      `Topic: ${track}`,
      "",
      message.trim(),
    ].join("\n");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.includes("@") || message.trim().length < 12) {
      setStatus("error");
      return;
    }
    setStatus("drafted");
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildDraft());
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard may be blocked in sandboxed frames
    }
  };

  return (
    <section
      id="colloquium"
      className="relative z-10 pt-28 pb-16 sm:pt-36"
      aria-labelledby="colloquium-heading"
    >
      {/* Gentle bottom-weighted veil so the receding 3D galaxy breathes above the footer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(var(--bg-rgb), 0.72) 0%, rgba(var(--bg-rgb), 0.88) 45%, rgba(var(--bg-rgb), 0.96) 100%)",
        }}
      />

      <div className="relative mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-14 xl:pl-24">
        <div className="flex flex-wrap items-center justify-between gap-3 hairline-t pt-5 font-telemetry text-[10px] uppercase tracking-[0.18em] text-[var(--ink-muted)]">
          <span>06 · COLLOQUIUM — INQUIRY &amp; COLLABORATION</span>
          <span>Open Scientific Dialogue</span>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-14 lg:grid-cols-12">
          {/* Left invitation */}
          <div className="lg:col-span-5 space-y-6">
            <h2
              id="colloquium-heading"
              className="font-display text-[clamp(2.5rem,5vw,4.4rem)] leading-[0.98] text-[var(--ink)]"
            >
              An open bench for{" "}
              <em className="italic text-[var(--accent)]">careful</em> inquiry.
            </h2>
            <p className="text-[15px] leading-[1.75] text-[var(--ink-secondary)]">
              GALFOLD welcomes correspondence from researchers, students, and
              practitioners working across galactic morphology, cosmological
              simulations, radiative transfer, geometric machine learning, inverse
              problems, and scientific visualisation — including skeptical critique
              and methodological discussion.
            </p>

            <div className="hairline-t pt-5 space-y-3 text-[13px] text-[var(--ink-secondary)]">
              <div className="font-telemetry text-[9.5px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                Areas of Conversation
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1.5 font-serif text-lg text-[var(--ink)]">
                {INQUIRY_TRACKS.map((t, i) => (
                  <span key={t}>
                    {t}
                    {i < INQUIRY_TRACKS.length - 1 && (
                      <span className="ml-4 text-[var(--ink-muted)]">·</span>
                    )}
                  </span>
                ))}
              </div>
            </div>

            <p className="font-telemetry text-[10px] leading-relaxed text-[var(--ink-muted)]">
              PROTOTYPE NOTE · This standalone site prototype does not transmit form
              submissions to a remote server. Submitting formats a structured local
              correspondence draft ready to copy into your mail client once an
              official contact endpoint is connected.
            </p>
          </div>

          {/* Right correspondence form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="reticle-frame hairline-box bg-[var(--surface)] p-6 sm:p-8 space-y-5"
            >
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <label className="block">
                  <span className="font-telemetry text-[9.5px] uppercase tracking-[0.15em] text-[var(--ink-muted)]">
                    Name *
                  </span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (status !== "idle") setStatus("idle");
                    }}
                    placeholder="Your name"
                    className="mt-1.5 w-full border-b bg-transparent py-2 text-[14px] text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none"
                    style={{ borderColor: "var(--rule-strong)" }}
                  />
                </label>

                <label className="block">
                  <span className="font-telemetry text-[9.5px] uppercase tracking-[0.15em] text-[var(--ink-muted)]">
                    Email *
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (status !== "idle") setStatus("idle");
                    }}
                    placeholder="name@domain.org"
                    className="mt-1.5 w-full border-b bg-transparent py-2 text-[14px] text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none"
                    style={{ borderColor: "var(--rule-strong)" }}
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <label className="block">
                  <span className="font-telemetry text-[9.5px] uppercase tracking-[0.15em] text-[var(--ink-muted)]">
                    Affiliation (Optional)
                  </span>
                  <input
                    type="text"
                    value={affiliation}
                    onChange={(e) => setAffiliation(e.target.value)}
                    placeholder="Independent / group / lab"
                    className="mt-1.5 w-full border-b bg-transparent py-2 text-[14px] text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none"
                    style={{ borderColor: "var(--rule-strong)" }}
                  />
                </label>

                <label className="block">
                  <span className="font-telemetry text-[9.5px] uppercase tracking-[0.15em] text-[var(--ink-muted)]">
                    Topic
                  </span>
                  <select
                    value={track}
                    onChange={(e) => setTrack(e.target.value)}
                    className="mt-1.5 w-full border-b bg-[var(--surface)] py-2 text-[14px] text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                    style={{ borderColor: "var(--rule-strong)" }}
                  >
                    {INQUIRY_TRACKS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="block">
                <span className="font-telemetry text-[9.5px] uppercase tracking-[0.15em] text-[var(--ink-muted)]">
                  Message *
                </span>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (status !== "idle") setStatus("idle");
                  }}
                  placeholder="Share a research question, feedback, or potential collaboration context..."
                  className="mt-1.5 w-full resize-y border-b bg-transparent py-2 text-[14px] leading-relaxed text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none"
                  style={{ borderColor: "var(--rule-strong)" }}
                />
              </label>

              {status === "error" && (
                <p className="font-telemetry text-[10.5px] text-[var(--dust)]" role="alert">
                  Please enter your name, a valid email address, and a brief message
                  (at least 12 characters).
                </p>
              )}

              {status === "drafted" && (
                <div
                  className="hairline-box p-4 space-y-3"
                  style={{ backgroundColor: "rgba(var(--accent-rgb), 0.08)" }}
                  role="status"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-telemetry text-[10px] uppercase tracking-[0.15em] text-[var(--accent)]">
                      Local Draft Prepared (Not Transmitted)
                    </span>
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="inline-flex items-center gap-1.5 font-telemetry text-[10px] uppercase tracking-[0.14em] text-[var(--ink)] hover:text-[var(--accent)] cursor-pointer"
                    >
                      {copied ? <Check size={12} /> : <Copy size={12} />}
                      <span>{copied ? "Copied" : "Copy Draft"}</span>
                    </button>
                  </div>
                  <pre className="whitespace-pre-wrap break-words font-mono text-[11.5px] leading-relaxed text-[var(--ink-secondary)]">
                    {buildDraft()}
                  </pre>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <span className="font-telemetry text-[9.5px] uppercase tracking-[0.13em] text-[var(--ink-muted)]">
                  Client-side draft · Zero external tracking
                </span>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 border border-[var(--accent)] px-5 py-2.5 font-telemetry text-[10.5px] uppercase tracking-[0.18em] text-[var(--accent)] transition-colors cursor-pointer hover:bg-[var(--accent)] hover:text-[var(--bg)] focus-visible:outline-1 focus-visible:outline-[var(--accent)]"
                >
                  <span>Prepare Inquiry Draft</span>
                  <ArrowUpRight size={13} strokeWidth={1.6} />
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Colophon & Scientific Integrity Footer */}
        <footer className="mt-24 hairline-t pt-10">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-end">
            <div className="md:col-span-5 space-y-3">
              <div className="flex items-center gap-3">
                <GalfoldMark size={24} />
                <span className="font-telemetry text-[11px] font-medium uppercase tracking-[0.28em] text-[var(--ink)]">
                  GALFOLD
                </span>
              </div>
              <p className="max-w-sm text-[12.5px] leading-relaxed text-[var(--ink-muted)]">
                An ongoing computational astrophysics research initiative exploring
                three-dimensional galactic structure inference from incomplete
                two-dimensional observations.
              </p>
            </div>

            <div className="md:col-span-4 space-y-1.5 font-telemetry text-[9.5px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
              <div>Colophon · Self-Contained Prototype</div>
              <div>Type · Instrument Serif / IBM Plex Sans &amp; Mono</div>
              <div>Graphics · Procedural GLSL &amp; Analytic Canvas</div>
              <div>Keys · [P] Polarity · [F] Toggle 2D/3D Fold</div>
            </div>

            <div className="md:col-span-3 md:text-right font-telemetry text-[9.5px] uppercase tracking-[0.14em] text-[var(--ink-muted)] space-y-1.5">
              <div>No real observations or model outputs shown</div>
              <a
                href="#aperture"
                onClick={(e) => {
                  e.preventDefault();
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="inline-block text-[var(--accent)] hover:text-[var(--ink)] transition-colors"
              >
                Return to Aperture ↑
              </a>
            </div>
          </div>
        </footer>
      </div>
    </section>
  );
}
