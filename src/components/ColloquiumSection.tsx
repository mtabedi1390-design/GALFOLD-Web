import { useState, type FormEvent } from "react";
import { Check, Copy, ArrowUpRight } from "lucide-react";
import { INQUIRY_TRACKS } from "../data/galfold";
import { GalfoldMark } from "./Wordmark";

const CONTACT_EMAIL = (import.meta.env.VITE_GALFOLD_CONTACT_EMAIL || "").trim();
const RESEARCH_REPO = "https://github.com/mtabedi1390-design/GALFOLD";
const WEBSITE_REPO = "https://github.com/mtabedi1390-design/GALFOLD-Web";

export function ColloquiumSection() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [affiliation, setAffiliation] = useState("");
  const [track, setTrack] = useState<string>(INQUIRY_TRACKS[0]);
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "error" | "drafted" | "opened">("idle");
  const [copied, setCopied] = useState(false);

  const buildDraft = () =>
    [
      "Name: " + name.trim(),
      "Reply email: " + email.trim(),
      "Affiliation: " + (affiliation.trim() || "Not provided"),
      "Topic: " + track,
      "",
      message.trim(),
    ].join("\n");

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (
      !name.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      message.trim().length < 12
    ) {
      setStatus("error");
      return;
    }

    if (CONTACT_EMAIL) {
      const subject = encodeURIComponent("GALFOLD inquiry — " + track);
      const body = encodeURIComponent(buildDraft());
      window.location.href = "mailto:" + CONTACT_EMAIL + "?subject=" + subject + "&body=" + body;
      setStatus("opened");
      return;
    }

    setStatus("drafted");
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildDraft());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="colloquium"
      className="relative z-10 pt-28 pb-16 sm:pt-36"
      aria-labelledby="colloquium-heading"
    >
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
          <span>06 · COLLABORATION — CONTACT &amp; RESEARCH EXCHANGE</span>
          <span>Open Scientific Dialogue</span>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-6">
            <h2
              id="colloquium-heading"
              className="font-display text-[clamp(2.5rem,5vw,4.4rem)] leading-[0.98] text-[var(--ink)]"
            >
              Research advances through{" "}
              <em className="italic text-[var(--accent)]">dialogue.</em>
            </h2>
            <p className="text-[15px] leading-[1.75] text-[var(--ink-secondary)]">
              GALFOLD welcomes correspondence, technical feedback, critical
              review, and collaboration discussions across computational
              astrophysics, galaxy formation, inverse problems, geometric
              learning, and scientific computing.
            </p>

            <div className="hairline-t pt-5 space-y-4">
              <div className="font-telemetry text-[9.5px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                Project links &amp; contact
              </div>
              <a
                href={RESEARCH_REPO}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between gap-4 text-[14px] text-[var(--ink)] hover:text-[var(--accent)]"
              >
                <span>GALFOLD · Scientific repository</span>
                <ArrowUpRight size={14} />
              </a>
              <a
                href={WEBSITE_REPO}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between gap-4 text-[14px] text-[var(--ink)] hover:text-[var(--accent)]"
              >
                <span>Website source · GitHub</span>
                <ArrowUpRight size={14} />
              </a>
              {CONTACT_EMAIL ? (
                <a
                  href={"mailto:" + CONTACT_EMAIL}
                  className="flex items-center justify-between gap-4 text-[14px] text-[var(--ink)] hover:text-[var(--accent)]"
                >
                  <span>{CONTACT_EMAIL}</span>
                  <ArrowUpRight size={14} />
                </a>
              ) : (
                <p className="text-[12px] leading-relaxed text-[var(--ink-muted)]">
                  Public contact email has not yet been configured.
                </p>
              )}
            </div>

            <div className="hairline-t pt-5 space-y-3">
              <div className="font-telemetry text-[9.5px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                Areas of conversation
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1.5 font-serif text-lg text-[var(--ink)]">
                {INQUIRY_TRACKS.map((item, index) => (
                  <span key={item}>
                    {item}
                    {index < INQUIRY_TRACKS.length - 1 && (
                      <span className="ml-4 text-[var(--ink-muted)]">·</span>
                    )}
                  </span>
                ))}
              </div>
            </div>

            <p className="font-telemetry text-[9.5px] leading-relaxed text-[var(--ink-muted)]">
              PRIVACY · The site does not store form entries or transmit them
              to an application server. When an address is configured, the
              form opens the visitor's own email application with a prepared
              message.
            </p>
          </div>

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
                    autoComplete="name"
                    value={name}
                    onChange={(event) => {
                      setName(event.target.value);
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
                    autoComplete="email"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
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
                    Affiliation (optional)
                  </span>
                  <input
                    type="text"
                    autoComplete="organization"
                    value={affiliation}
                    onChange={(event) => setAffiliation(event.target.value)}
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
                    onChange={(event) => setTrack(event.target.value)}
                    className="mt-1.5 w-full border-b bg-[var(--surface)] py-2 text-[14px] text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                    style={{ borderColor: "var(--rule-strong)" }}
                  >
                    {INQUIRY_TRACKS.map((item) => (
                      <option key={item} value={item}>{item}</option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="block">
                <span className="font-telemetry text-[9.5px] uppercase tracking-[0.15em] text-[var(--ink-muted)]">
                  Message *
                </span>
                <textarea
                  rows={5}
                  required
                  value={message}
                  onChange={(event) => {
                    setMessage(event.target.value);
                    if (status !== "idle") setStatus("idle");
                  }}
                  placeholder="Share a research question, critical observation, or collaboration idea..."
                  className="mt-1.5 w-full resize-y border-b bg-transparent py-2 text-[14px] leading-relaxed text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none"
                  style={{ borderColor: "var(--rule-strong)" }}
                />
              </label>

              {status === "error" && (
                <p className="font-telemetry text-[10.5px] text-[var(--dust)]" role="alert">
                  Enter your name, a valid reply email, and a message of at least 12 characters.
                </p>
              )}

              {status === "drafted" && (
                <div className="hairline-box p-4 space-y-3" role="status">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-telemetry text-[10px] uppercase tracking-[0.12em] text-[var(--accent)]">
                      Message prepared · email address not configured
                    </span>
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="inline-flex items-center gap-1.5 font-telemetry text-[10px] uppercase tracking-[0.14em] text-[var(--ink)] hover:text-[var(--accent)]"
                    >
                      {copied ? <Check size={12} /> : <Copy size={12} />}
                      <span>{copied ? "Copied" : "Copy message"}</span>
                    </button>
                  </div>
                  <p className="text-[12px] leading-relaxed text-[var(--ink-secondary)]">
                    The message is ready to copy, but no recipient address has
                    been configured for this website yet.
                  </p>
                </div>
              )}

              {status === "opened" && (
                <p className="font-telemetry text-[10.5px] leading-relaxed text-[var(--signal)]" role="status">
                  Your email application should open with the message filled in.
                  Review it there and press Send; this website does not transmit it.
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <span className="font-telemetry text-[9.5px] uppercase tracking-[0.13em] text-[var(--ink-muted)]">
                  No server-side storage
                </span>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 border border-[var(--accent)] px-5 py-2.5 font-telemetry text-[10.5px] uppercase tracking-[0.18em] text-[var(--accent)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--bg)] focus-visible:outline-1 focus-visible:outline-[var(--accent)]"
                >
                  <span>{CONTACT_EMAIL ? "Open email draft" : "Prepare message"}</span>
                  <ArrowUpRight size={13} strokeWidth={1.6} />
                </button>
              </div>
            </form>
          </div>
        </div>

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
                An independent computational astrophysics research initiative
                exploring the hidden three-dimensional structure of galaxies
                from incomplete multi-band images.
              </p>
            </div>

            <div className="md:col-span-4 space-y-2 font-telemetry text-[9.5px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
              <div>Colophon · Interactive research monograph</div>
              <div>Graphics · Procedural WebGL and schematic diagrams</div>
              <a href={RESEARCH_REPO} target="_blank" rel="noreferrer" className="inline-flex text-[var(--accent)] hover:text-[var(--ink)]">
                Scientific repository ↗
              </a>
              <a href={WEBSITE_REPO} target="_blank" rel="noreferrer" className="inline-flex text-[var(--accent)] hover:text-[var(--ink)]">
                Website source ↗
              </a>
              {CONTACT_EMAIL && (
                <a href={"mailto:" + CONTACT_EMAIL} className="inline-flex text-[var(--accent)] hover:text-[var(--ink)]">
                  Email contact ↗
                </a>
              )}
            </div>

            <div className="md:col-span-3 md:text-right font-telemetry text-[9.5px] uppercase tracking-[0.14em] text-[var(--ink-muted)] space-y-1.5">
              <div>No real observations or validated model outputs shown</div>
              <a
                href="#aperture"
                onClick={(event) => {
                  event.preventDefault();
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
