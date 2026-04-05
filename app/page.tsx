"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Lenis from "@studio-freight/lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/* ─────────────────────────────────────────────
   Sweta Rani — Elite Typographic Portfolio
   Stitch Screen: 898be979d03146859318e10bc7fb2e39
   "No LinkedIn" final version
   + Awwwards-level interactions
   ───────────────────────────────────────────── */

/* ═══════════════════════════════════════════
   Helper: Device detection
   ═══════════════════════════════════════════ */
function isPointerFine(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(pointer: fine)").matches;
}

/* ═══════════════════════════════════════════
   Phase 2(b): Magnetic Button Hook
   Translates button toward cursor on hover,
   snaps back with GSAP spring on leave.
   Disabled on touch devices.
   ═══════════════════════════════════════════ */
function useMagneticButton(strength = 0.35) {
  const ref = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (!isPointerFine()) return;
    const el = ref.current;
    if (!el) return;

    const handleMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) * strength;
      const dy = (e.clientY - cy) * strength;
      gsap.to(el, { x: dx, y: dy, duration: 0.4, ease: "power2.out" });
    };

    const handleLeave = () => {
      gsap.to(el, {
        x: 0,
        y: 0,
        duration: 0.8,
        ease: "elastic.out(1, 0.3)",
      });
    };

    el.addEventListener("mousemove", handleMove);
    el.addEventListener("mouseleave", handleLeave);
    return () => {
      el.removeEventListener("mousemove", handleMove);
      el.removeEventListener("mouseleave", handleLeave);
    };
  }, [strength]);

  return ref;
}

/* ═══════════════════════════════════════════
   Phase 2(c): Elastic Guitar String Hook
   Bends SVG quadratic bezier toward cursor,
   snaps back with elastic ease.
   Disabled on touch devices.
   ═══════════════════════════════════════════ */
function useGuitarString() {
  const svgRef = useRef<SVGSVGElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const animRef = useRef<gsap.core.Tween | null>(null);
  const bendY = useRef({ value: 0 });

  useEffect(() => {
    if (!isPointerFine()) return;
    const svg = svgRef.current;
    const path = pathRef.current;
    if (!svg || !path) return;

    const updatePath = () => {
      path.setAttribute(
        "d",
        `M 0 20 Q ${svg.clientWidth / 2} ${20 + bendY.current.value} ${svg.clientWidth} 20`
      );
    };

    const handleMove = (e: MouseEvent) => {
      const rect = svg.getBoundingClientRect();
      const mouseY = e.clientY - rect.top;
      const mouseX = e.clientX - rect.left;

      // distance factor: stronger when closer horizontally to center
      const centerX = rect.width / 2;
      const proximity = 1 - Math.min(Math.abs(mouseX - centerX) / centerX, 1);
      const distY = mouseY - 20;
      const bend = distY * proximity * 0.6;
      const clamped = Math.max(-30, Math.min(30, bend));

      if (animRef.current) animRef.current.kill();
      animRef.current = gsap.to(bendY.current, {
        value: clamped,
        duration: 0.3,
        ease: "power2.out",
        onUpdate: updatePath,
      });
    };

    const handleLeave = () => {
      if (animRef.current) animRef.current.kill();
      animRef.current = gsap.to(bendY.current, {
        value: 0,
        duration: 1.5,
        ease: "elastic.out(1, 0.15)",
        onUpdate: updatePath,
      });
    };

    // Set initial straight line
    updatePath();

    svg.addEventListener("mousemove", handleMove);
    svg.addEventListener("mouseleave", handleLeave);
    return () => {
      svg.removeEventListener("mousemove", handleMove);
      svg.removeEventListener("mouseleave", handleLeave);
    };
  }, []);

  return { svgRef, pathRef };
}


export default function HomePage() {
  const [connectOpen, setConnectOpen] = useState(false);
  const timelineRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cursorRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const bentoRef = useRef<HTMLDivElement>(null);

  // Magnetic buttons
  const magneticResume = useMagneticButton(0.35);
  const magneticReach = useMagneticButton(0.35);

  // Guitar string dividers
  const guitarString1 = useGuitarString();
  const guitarString2 = useGuitarString();

  /* ═══════════════════════════════════════════
     Phase 1(a): Cinematic Hero Reveal
     ═══════════════════════════════════════════ */
  useEffect(() => {
    if (!heroRef.current) return;
    const els = heroRef.current.querySelectorAll(".hero-reveal");
    if (els.length === 0) return;

    const tl = gsap.timeline({ delay: 0.3 });
    tl.to(els, {
      y: 0,
      opacity: 1,
      duration: 1.5,
      ease: "power4.out",
      stagger: 0.15,
    });

    return () => { tl.kill(); };
  }, []);

  /* ═══════════════════════════════════════════
     Lenis Smooth Scroll + Phase 3 Velocity Skew
     ═══════════════════════════════════════════ */
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);

    /* ── Phase 3: Velocity-Based Scroll Skew ── */
    const bentoCards = bentoRef.current?.querySelectorAll(".skew-on-scroll");
    if (bentoCards && bentoCards.length > 0) {
      const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
      const maxSkew = isMobile ? 1 : 4;

      lenis.on("scroll", (e: { velocity: number }) => {
        const velocity = e.velocity;
        const skew = Math.max(-maxSkew, Math.min(maxSkew, velocity * 0.04));

        bentoCards.forEach((card) => {
          (card as HTMLElement).style.transform = `skewY(${skew}deg)`;
        });

        // Snap back to 0 with easing
        gsap.to(
          {},
          {
            duration: 0.6,
            ease: "power3.out",
            onUpdate: function () {
              const progress = this.progress();
              const dampedSkew = skew * (1 - progress);
              bentoCards.forEach((card) => {
                (card as HTMLElement).style.transform = `skewY(${dampedSkew}deg)`;
              });
            },
          }
        );
      });
    }

    return () => {
      lenis.destroy();
    };
  }, []);

  /* ═══════════════════════════════════════════
     GSAP Stacking Accordion (unchanged logic)
     ═══════════════════════════════════════════ */
  useEffect(() => {
    const cards = cardRefs.current.filter(Boolean) as HTMLDivElement[];
    if (!timelineRef.current || cards.length === 0) return;

    const ctx = gsap.context(() => {
      cards.forEach((card, i) => {
        card.style.setProperty("--card-z", String(i + 1));
      });

      cards.forEach((card, i) => {
        ScrollTrigger.create({
          trigger: card,
          start: `top-=${i * 50} top+=100`,
          end: "bottom top+=160",
          pin: true,
          pinSpacing: i === cards.length - 1,
          id: `card-${i}`,
          onEnter: () => card.classList.add("is-pinned"),
          onLeaveBack: () => card.classList.remove("is-pinned"),
        });

        if (i < cards.length - 1) {
          gsap.to(card, {
            scale: 0.88,
            opacity: 0,
            filter: "blur(4px)",
            scrollTrigger: {
              trigger: cards[i + 1],
              start: "top 85%",
              end: `top top+=${120 + i * 50}`,
              scrub: 0.5,
            },
          });
        }
      });
    }, timelineRef);

    return () => ctx.revert();
  }, []);

  /* ═══════════════════════════════════════════
     Phase 2(a): Difference Cursor (Desktop Only)
     ═══════════════════════════════════════════ */
  useEffect(() => {
    if (!isPointerFine()) return;
    const cursor = cursorRef.current;
    if (!cursor) return;

    cursor.style.display = "block";

    const xTo = gsap.quickTo(cursor, "left", { duration: 0.15, ease: "power2.out" });
    const yTo = gsap.quickTo(cursor, "top", { duration: 0.15, ease: "power2.out" });

    const handleMove = (e: MouseEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);
    };

    const interactiveSelector = "a, button, [role='button'], input, textarea, select";

    const handleEnterInteractive = () => cursor.classList.add("is-hovering");
    const handleLeaveInteractive = () => cursor.classList.remove("is-hovering");

    const attachListeners = () => {
      document.querySelectorAll(interactiveSelector).forEach((el) => {
        el.addEventListener("mouseenter", handleEnterInteractive);
        el.addEventListener("mouseleave", handleLeaveInteractive);
      });
    };

    window.addEventListener("mousemove", handleMove);
    attachListeners();

    // Re-attach on DOM changes (dropdown open/close, etc.)
    const observer = new MutationObserver(attachListeners);
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      window.removeEventListener("mousemove", handleMove);
      observer.disconnect();
    };
  }, []);

  /* ── Smooth scroll helper ── */
  const scrollTo = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
      e.preventDefault();
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    },
    []
  );

  return (
    <>
      {/* ═══ Custom Difference Cursor (hidden on touch) ═══ */}
      <div ref={cursorRef} className="custom-cursor" style={{ display: "none" }} />

      {/* ═══════════════ TOP NAVBAR ═══════════════ */}
      <nav className="fixed top-0 w-full z-50 bg-surface/80 backdrop-blur-xl border-b border-border-sand">
        <div className="flex justify-between items-center px-8 py-6 w-full max-w-screen-2xl mx-auto">
          {/* Logo */}
          <div className="text-2xl font-headline italic tracking-tight text-on-surface">
            Sweta Rani
          </div>

          {/* Nav Links */}
          <div className="hidden md:flex items-center space-x-10">
            <a
              className="text-on-surface/60 hover:text-on-surface tracking-wide uppercase text-[10px] font-bold transition-colors"
              href="#competencies"
              onClick={(e) => scrollTo(e, "competencies")}
            >
              Expertise
            </a>
            <a
              className="text-on-surface/60 hover:text-on-surface tracking-wide uppercase text-[10px] font-bold transition-colors"
              href="#experience"
              onClick={(e) => scrollTo(e, "experience")}
            >
              History
            </a>
            <a
              className="text-on-surface/60 hover:text-on-surface tracking-wide uppercase text-[10px] font-bold transition-colors"
              href="#philosophy"
              onClick={(e) => scrollTo(e, "philosophy")}
            >
              Core Values
            </a>
            <a
              className="text-on-surface/60 hover:text-on-surface tracking-wide uppercase text-[10px] font-bold transition-colors"
              href="#contact"
              onClick={(e) => scrollTo(e, "contact")}
            >
              Contact
            </a>
          </div>

          {/* Connect Dropdown */}
          <div
            className="relative connect-wrapper"
            onMouseEnter={() => setConnectOpen(true)}
            onMouseLeave={() => setConnectOpen(false)}
          >
            <button
              className="bg-on-surface text-surface px-6 py-2.5 rounded-sm text-[10px] font-bold tracking-widest uppercase hover:bg-primary transition-all flex items-center gap-2"
              aria-haspopup="true"
              aria-expanded={connectOpen}
              id="connect-button"
            >
              Connect
              <span
                className={`material-symbols-outlined text-sm transition-transform duration-200 ${
                  connectOpen ? "rotate-180" : ""
                }`}
              >
                expand_more
              </span>
            </button>

            <div
              className={`connect-dropdown absolute right-0 mt-2 w-56 bg-white/95 backdrop-blur-lg shadow-2xl border border-border-sand overflow-hidden ${
                connectOpen ? "!opacity-100 !visible !translate-y-0" : ""
              }`}
            >
              <a
                href="tel:+917488910385"
                className="flex items-center gap-3 px-5 py-3.5 text-on-surface hover:bg-surface-alt transition-colors group"
                id="connect-call"
              >
                <span className="material-symbols-outlined text-primary text-xl group-hover:scale-110 transition-transform">
                  call
                </span>
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-widest">
                    Call
                  </div>
                  <div className="text-[9px] text-on-surface/40">
                    +91 74889 10385
                  </div>
                </div>
              </a>
              <a
                href="https://wa.me/917488910385"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 px-5 py-3.5 text-on-surface hover:bg-surface-alt transition-colors group"
                id="connect-whatsapp"
              >
                <span className="material-symbols-outlined text-[#25D366] text-xl group-hover:scale-110 transition-transform">
                  chat
                </span>
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-widest">
                    WhatsApp
                  </div>
                  <div className="text-[9px] text-on-surface/40">
                    Send a message
                  </div>
                </div>
              </a>
              <a
                href="mailto:swetarani219@gmail.com"
                className="flex items-center gap-3 px-5 py-3.5 text-on-surface hover:bg-surface-alt transition-colors group"
                id="connect-email"
              >
                <span className="material-symbols-outlined text-primary text-xl group-hover:scale-110 transition-transform">
                  mail
                </span>
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-widest">
                    Email
                  </div>
                  <div className="text-[9px] text-on-surface/40">
                    swetarani219@gmail.com
                  </div>
                </div>
              </a>
            </div>
          </div>
        </div>
      </nav>

      {/* ═══════════════ MAIN CONTENT ═══════════════ */}
      <main className="pt-32">
        {/* ────── Hero Section ────── */}
        <section className="px-8 md:px-12 lg:px-24 py-32 text-center" id="hero">
          <div className="max-w-7xl mx-auto" ref={heroRef}>
            {/* Availability Badge — hero-reveal */}
            <div className="hero-reveal inline-flex items-center px-4 py-1.5 rounded-full border border-border-sand text-on-surface/60 text-[10px] font-bold tracking-widest uppercase mb-12">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse mr-2" />
              Available for Strategic Roles
            </div>

            {/* Name — hero-reveal */}
            <h1 className="hero-reveal text-huge font-headline italic tracking-tight text-on-surface mb-8 leading-[0.9]">
              Sweta Rani
            </h1>

            {/* Title — hero-reveal */}
            <p className="hero-reveal text-2xl md:text-3xl font-headline tracking-tight text-on-surface mb-12 max-w-4xl mx-auto leading-tight">
              Assistant Manager — HR Operations, Payroll &amp; Statutory
              Compliance.
            </p>

            {/* Tagline — hero-reveal */}
            <p className="hero-reveal text-lg md:text-xl text-on-surface/70 mb-16 max-w-2xl mx-auto leading-relaxed">
              <span className="font-black text-on-surface">11+ Years</span> of
              steering operational excellence within{" "}
              <span className="serif-italic">Tata Group</span> environments.
              Architect of efficient HR systems.
            </p>

            {/* CTAs — hero-reveal + Magnetic Buttons */}
            <div className="hero-reveal flex flex-wrap justify-center gap-6">
              {/* Download Resume — Magnetic */}
              <a
                ref={magneticResume}
                href="/Sweta_Rani_Resume.pdf"
                download
                className="bg-primary text-white px-10 py-4 rounded-sm font-bold text-xs tracking-widest uppercase hover:bg-on-surface transition-all flex items-center group shadow-terracotta"
                id="hero-download-resume"
              >
                Download Resume
                <span className="material-symbols-outlined ml-2 text-base group-hover:translate-y-0.5 transition-transform">
                  download
                </span>
              </a>

              {/* Reach out to me — Magnetic */}
              <a
                ref={magneticReach}
                href="mailto:swetarani219@gmail.com"
                className="border border-border-sand text-on-surface px-10 py-4 rounded-sm font-bold text-xs tracking-widest uppercase hover:bg-surface-alt transition-all"
                id="hero-reach-out"
              >
                Reach out to me
              </a>
            </div>
          </div>
        </section>

        {/* ═══ Guitar String Divider #1 — above Core Expertise ═══ */}
        <div className="px-8 md:px-12 lg:px-24 max-w-screen-2xl mx-auto">
          <svg
            ref={guitarString1.svgRef}
            className="guitar-string-divider"
            preserveAspectRatio="none"
          >
            <path ref={guitarString1.pathRef} d="" />
          </svg>
        </div>

        {/* ────── Bento Grid: Core Competencies ────── */}
        <section className="py-40 px-8 md:px-12 lg:px-24" id="competencies">
          <div className="max-w-screen-2xl mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-baseline mb-20 pb-8">
              <h2 className="text-5xl md:text-6xl font-headline italic text-on-surface tracking-tight mb-4 md:mb-0">
                Core Expertise
              </h2>
              <p className="text-on-surface/40 font-bold uppercase tracking-[0.3em] text-[10px]">
                Foundational Pillars
              </p>
            </div>

            <div ref={bentoRef} className="grid grid-cols-1 md:grid-cols-6 gap-6">
              {/* Card 1 — Statutory Compliance */}
              <div className="skew-on-scroll md:col-span-3 bg-white border border-border-sand p-12 flex flex-col justify-between hover:shadow-terracotta transition-all duration-500">
                <div>
                  <span className="material-symbols-outlined text-4xl text-primary mb-10 block">
                    gavel
                  </span>
                  <h3 className="text-3xl font-headline italic tracking-tight mb-6">
                    Statutory Compliance
                  </h3>
                  <p className="text-lg text-on-surface/70 leading-relaxed">
                    Expertise in{" "}
                    <span className="font-bold text-on-surface">
                      Factories Act, PF, ESIC
                    </span>
                    , and Gratuity. Ensuring{" "}
                    <span className="font-bold text-primary">100%</span> legal
                    alignment across complex industrial frameworks.
                  </p>
                </div>
              </div>

              {/* Card 2 — Payroll Operations */}
              <div className="skew-on-scroll md:col-span-3 bg-on-surface p-12 text-surface flex flex-col justify-between hover:shadow-2xl transition-all duration-500">
                <div>
                  <span className="material-symbols-outlined text-4xl text-primary mb-10 block">
                    payments
                  </span>
                  <h3 className="text-3xl font-headline italic tracking-tight mb-6">
                    Payroll Operations
                  </h3>
                  <p className="text-lg opacity-80 leading-relaxed">
                    End-to-end management of multi-tier systems. Bonus structures
                    and settlements executed with{" "}
                    <span className="font-bold">surgical precision</span>.
                  </p>
                </div>
              </div>

              {/* Card 3 — HR Lifecycle */}
              <div className="skew-on-scroll md:col-span-2 bg-surface-alt p-12 border border-border-sand flex flex-col justify-between">
                <div>
                  <span className="material-symbols-outlined text-3xl text-primary mb-8 block">
                    hub
                  </span>
                  <h3 className="text-[11px] font-black uppercase tracking-widest text-on-surface mb-4">
                    HR Lifecycle
                  </h3>
                  <p className="text-base text-on-surface/70">
                    Protocols from onboarding to strategic separation.
                  </p>
                </div>
              </div>

              {/* Card 4 — Analytics & Reporting */}
              <div className="skew-on-scroll md:col-span-4 bg-white p-12 border border-border-sand flex flex-col md:flex-row gap-12 items-start justify-between">
                <div className="flex-1">
                  <span className="material-symbols-outlined text-3xl text-primary mb-8 block">
                    query_stats
                  </span>
                  <h3 className="text-[11px] font-black uppercase tracking-widest text-on-surface mb-6">
                    Analytics &amp; Reporting
                  </h3>
                  <p className="text-base text-on-surface/70 leading-relaxed max-w-md">
                    Data-driven decision making through comprehensive MIS,
                    dashboarding, and strategic trend reporting for executive
                    leadership.
                  </p>
                </div>
                <div className="flex flex-row md:flex-col gap-8 border-l border-border-sand pl-8">
                  <div>
                    <div className="text-4xl font-headline italic text-primary">
                      99.8%
                    </div>
                    <div className="text-[9px] font-black uppercase tracking-widest text-on-surface/40 mt-1">
                      Payroll Accuracy
                    </div>
                  </div>
                  <div>
                    <div className="text-4xl font-headline italic text-on-surface">
                      30%
                    </div>
                    <div className="text-[9px] font-black uppercase tracking-widest text-on-surface/40 mt-1">
                      Process Optimization
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ═══ Guitar String Divider #2 — above Professional Timeline ═══ */}
        <div className="px-8 md:px-12 lg:px-24 max-w-screen-2xl mx-auto">
          <svg
            ref={guitarString2.svgRef}
            className="guitar-string-divider"
            preserveAspectRatio="none"
          >
            <path ref={guitarString2.pathRef} d="" />
          </svg>
        </div>

        {/* ────── Professional Timeline (GSAP Stacking Accordion) ────── */}
        <section className="py-40 px-8 md:px-12 lg:px-24" id="experience">
          <div className="max-w-screen-2xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-24">
              {/* Sticky Title */}
              <div className="lg:col-span-4">
                <h2 className="text-6xl font-headline italic text-on-surface tracking-tight leading-[0.9] sticky top-32">
                  Professional
                  <br />
                  Timeline
                </h2>
              </div>

              {/* Timeline Cards — stacking via GSAP */}
              <div
                className="lg:col-span-8 timeline-stack-wrapper"
                ref={timelineRef}
              >
                {/* ─── Role 1 ─── */}
                <div
                  ref={(el) => {
                    cardRefs.current[0] = el;
                  }}
                  className="timeline-card bg-surface p-10 md:p-14 mb-8 border border-border-sand"
                >
                  <div className="relative group">
                    <div className="absolute -left-8 top-2.5 w-4 h-4 rounded-full border border-primary bg-surface group-hover:bg-primary transition-colors" />
                    <div className="absolute -left-6 top-6.5 w-px h-[calc(100%+8rem)] bg-border-sand" />
                    <div className="pl-8">
                      <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-primary mb-6 block">
                        December 2017 — Present
                      </span>
                      <h3 className="text-4xl font-headline italic tracking-tight text-on-surface mb-2">
                        Assistant Manager – HR Operations &amp; Plant
                        Administration
                      </h3>
                      <p className="text-xl font-headline text-on-surface/60 mb-12">
                        ISWP Ltd. (A Tata Steel Associate Company), Jamshedpur
                      </p>
                      <ul className="space-y-6 text-lg text-on-surface/70 max-w-3xl">
                        <li className="flex items-start">
                          <span className="text-primary font-bold mr-4 mt-1">
                            —
                          </span>
                          <span>
                            Coordinate end-to-end monthly payroll processing for{" "}
                            <span className="font-bold text-on-surface">
                              200+ employees and contractors
                            </span>{" "}
                            by validating attendance records, leave data, and pay
                            rates.
                          </span>
                        </li>
                        <li className="flex items-start">
                          <span className="text-primary font-bold mr-4 mt-1">
                            —
                          </span>
                          <span>
                            Manage statutory compliance for PF/EPF, ESIC, LTA,
                            and Bonus schemes, clearing annual{" "}
                            <span className="font-bold text-on-surface">
                              Factory Act audits
                            </span>{" "}
                            with zero non-compliance observations.
                          </span>
                        </li>
                        <li className="flex items-start">
                          <span className="text-primary font-bold mr-4 mt-1">
                            —
                          </span>
                          <span>
                            Verify contractor bills and review PF/ESIC-related
                            submissions to minimize compliance risk (CLRA)
                            through systematic documentation checks.
                          </span>
                        </li>
                        <li className="flex items-start">
                          <span className="text-primary font-bold mr-4 mt-1">
                            —
                          </span>
                          <span>
                            Maintain comprehensive HR files and prepare{" "}
                            <span className="font-bold text-on-surface">
                              Advanced Excel-based MIS reports
                            </span>{" "}
                            for leadership review and data-driven
                            decision-making.
                          </span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>

                {/* ─── Role 2 ─── */}
                <div
                  ref={(el) => {
                    cardRefs.current[1] = el;
                  }}
                  className="timeline-card bg-surface-alt p-10 md:p-14 mb-8 border border-border-sand"
                >
                  <div className="relative group">
                    <div className="absolute -left-8 top-2.5 w-4 h-4 rounded-full border border-border-sand bg-surface" />
                    <div className="pl-8">
                      <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-on-surface/40 mb-6 block">
                        November 2014 — December 2017
                      </span>
                      <h3 className="text-4xl font-headline italic tracking-tight text-on-surface mb-2">
                        Senior Executive – HR &amp; Administration
                      </h3>
                      <p className="text-xl font-headline text-on-surface/60 mb-12">
                        Kant Enterprises (Adityapur Industrial Area), Jamshedpur
                      </p>
                      <ul className="space-y-6 text-lg text-on-surface/70 max-w-3xl">
                        <li className="flex items-start">
                          <span className="text-primary font-bold mr-4 mt-1">
                            —
                          </span>
                          <span>
                            Managed core HR operations and facility
                            administration for a manufacturing enterprise in a
                            major industrial hub.
                          </span>
                        </li>
                        <li className="flex items-start">
                          <span className="text-primary font-bold mr-4 mt-1">
                            —
                          </span>
                          <span>
                            Handled employee grievance resolution, basic payroll
                            tracking, and coordinated administrative tasks to
                            support organizational goals.
                          </span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ────── Philosophy Section ────── */}
        <section
          className="py-40 text-surface bg-on-surface"
          id="philosophy"
        >
          <div className="max-w-screen-2xl mx-auto px-8 md:px-12 lg:px-24">
            <div className="flex flex-col items-center text-center">
              <span className="text-[10px] font-bold uppercase tracking-[0.5em] text-primary mb-16">
                Management Philosophy
              </span>
              <blockquote className="text-4xl md:text-6xl font-headline italic tracking-tight leading-tight max-w-5xl mb-16">
                &ldquo;Compliance is not just a checkbox — it&rsquo;s the{" "}
                <span className="text-primary">bedrock of trust</span>. HR
                Operations is the machinery that allows human potential to
                thrive.&rdquo;
              </blockquote>
              <div className="flex items-center gap-6">
                <div className="h-px w-12 bg-primary" />
                <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-surface/60">
                  Sweta Rani, HR Leader
                </p>
                <div className="h-px w-12 bg-primary" />
              </div>
            </div>
          </div>
        </section>

        {/* ────── Contact / CTA Section ────── */}
        <section className="py-40 text-center px-8" id="contact">
          <h2 className="text-6xl md:text-8xl font-headline italic tracking-tight mb-16 leading-[0.85]">
            Let&rsquo;s discuss operational <br />
            <span className="text-primary underline decoration-border-sand underline-offset-8">
              excellence.
            </span>
          </h2>
          <div className="flex flex-col items-center gap-12">
            <p className="text-xl text-on-surface/60 max-w-xl font-light">
              Currently open to leadership roles in HR Operations and Compliance
              within forward-thinking organizations.
            </p>

            <a
              className="text-3xl md:text-5xl font-headline italic text-on-surface border-b-2 border-primary hover:text-primary transition-all inline-block pb-2 tracking-tight"
              href="mailto:swetarani219@gmail.com"
              id="cta-email"
            >
              swetarani219@gmail.com
            </a>

            <div className="mt-8 flex gap-12 text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface/40">
              {/* Resume PDF */}
              <a
                className="hover:text-primary transition-colors"
                href="/Sweta_Rani_Resume.pdf"
                download
                id="cta-resume"
              >
                Resume PDF
              </a>

              {/* Connect → WhatsApp */}
              <a
                className="hover:text-primary transition-colors"
                href="https://wa.me/917488910385"
                target="_blank"
                rel="noopener noreferrer"
                id="cta-connect"
              >
                Connect
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* ═══════════════ FOOTER ═══════════════ */}
      <footer className="w-full bg-white border-t border-border-sand">
        <div className="flex flex-col md:flex-row justify-between items-center px-12 py-20 w-full max-w-screen-2xl mx-auto">
          <div className="mb-12 md:mb-0 text-center md:text-left">
            <div className="text-2xl font-headline italic tracking-tight text-on-surface mb-4">
              Sweta Rani
            </div>
            <div className="text-on-surface/40 text-[9px] font-bold uppercase tracking-widest max-w-xs leading-relaxed">
              © {new Date().getFullYear()} Sweta Rani. HR Operations Specialist.{" "}
              <br />
              Built by Aryan Bespoke Portfolios.
            </div>
          </div>
          <div className="flex flex-wrap justify-center gap-12">
            {/* Resume */}
            <a
              className="text-on-surface/40 hover:text-primary transition-all duration-200 text-[9px] font-bold uppercase tracking-widest"
              href="/Sweta_Rani_Resume.pdf"
              download
              id="footer-resume"
            >
              Resume
            </a>

            {/* Contact (Phone) */}
            <a
              className="text-on-surface/40 hover:text-primary transition-all duration-200 text-[9px] font-bold uppercase tracking-widest"
              href="tel:+917488910385"
              id="footer-contact"
            >
              Contact
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
