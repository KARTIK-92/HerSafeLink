"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import {
  Shield, ShieldCheck, HeartHandshake, MapPin, Radio, ArrowRight,
  Lock, PhoneCall, AlertTriangle, CheckCircle2, ChevronDown,
  Download, Clock, Zap, Users, Menu, X,
  FileCheck, ShieldAlert, Check
} from "lucide-react";

export default function HomePage() {
  // Interactive Simulator State
  const [activeTab, setActiveTab] = useState<"woman" | "volunteer" | "family">("woman");
  const [holdingProgress, setHoldingProgress] = useState<number>(0);
  const [isHolding, setIsHolding] = useState<boolean>(false);
  const [sosActive, setSosActive] = useState<boolean>(false);
  const [volunteerAccepted, setVolunteerAccepted] = useState<boolean>(false);

  // FAQ Accordion State
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Mobile Menu State
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  // Handle Hold-to-Activate Simulation
  useEffect(() => {
    let interval: any;
    if (isHolding && !sosActive) {
      interval = setInterval(() => {
        setHoldingProgress((prev) => {
          if (prev >= 100) {
            setSosActive(true);
            setIsHolding(false);
            return 0;
          }
          return prev + 6;
        });
      }, 50);
    } else {
      setHoldingProgress(0);
    }
    return () => clearInterval(interval);
  }, [isHolding, sosActive]);

  const faqs = [
    {
      q: "Does HerSafeLink replace police or official 112 emergency services?",
      a: "No. HerSafeLink is designed to complement official emergency services, never replace them. In any life-threatening crisis, calling 112 is always the priority. However, police and ambulances can take 10 to 20 minutes to reach you through city traffic. HerSafeLink mobilizes background-checked, verified community volunteers within 1 km who can arrive in 2 to 4 minutes to provide immediate human presence and deterrence while official help is on the way."
    },
    {
      q: "How does HerSafeLink protect women from stalkers or malicious volunteers?",
      a: "HerSafeLink enforces a strict Zero-Trust privacy model. First, volunteers never see a woman's name, profile photo, or coordinates on their initial lock screen—they only see an approximate distance (e.g. '~280m away'). Second, only users who complete Government ID Vetting (DigiLocker / Aadhaar verification) and Biometric Facial Liveness checks are eligible to respond. Third, dispatches are capped at a maximum of 3 responders to prevent crowd convergence. Finally, every incident is cryptographically signed and logged for law enforcement."
    },
    {
      q: "Does HerSafeLink track my GPS location 24/7 in the background?",
      a: "Never. Under India's Digital Personal Data Protection (DPDP) Act 2023, continuous background tracking of women is strictly forbidden. Location capture activates strictly and exclusively when you hold the SOS button for 1.5 seconds. The moment you tap 'Cancel Emergency' or the incident concludes, all location streaming halts and access tokens are cryptographically revoked."
    },
    {
      q: "What happens if no verified volunteers are nearby when I trigger SOS?",
      a: "Your safety is never left to chance. Even if no volunteer is nearby, your emergency activation immediately dispatches an alert email with your name, situation, and live tracking link to your saved emergency contacts, lets you copy or share that link in one tap via WhatsApp/SMS, and provides an instant shortcut to call national emergency helpline 112."
    },
    {
      q: "Do my family members need to install an app to track my live location?",
      a: "No. Your emergency contacts receive a secure, 256-bit encrypted web link that opens directly in any smartphone or desktop browser. They can view your live coordinates, accuracy radius, and response status in real time with zero installation required."
    }
  ];

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-white text-neutral-900 selection:bg-neutral-900 selection:text-white">
      {/* Top Banner: Emergency Helpline Indicator */}
      <div className="border-b border-neutral-800 bg-[#2B084D] px-3 py-2 text-center text-xs sm:text-sm font-medium text-purple-100">
        <span className="text-purple-200">National Emergency:</span>{" "}
        <a href="tel:112" className="font-semibold text-white underline underline-offset-2 hover:text-pink-300 ml-1">
          Call 112
        </a>
        <span className="mx-2 text-purple-400">•</span>
        <span>Women Helpline: <strong className="text-white">1091</strong></span>
      </div>

      {/* Main Header / Navigation */}
      <header className="sticky top-0 z-50 w-full border-b border-neutral-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-4 sm:px-6 gap-3">
          <BrandLogo size={44} subtitle="Be Safe. Get Help. Together." />

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-neutral-600">
            <a href="#how-it-works" className="hover:text-[#2B084D] transition-colors">How It Works</a>
            <a href="#protection" className="hover:text-[#2B084D] transition-colors">For Women</a>
            <a href="#volunteers" className="hover:text-[#2B084D] transition-colors">Volunteers</a>
            <a href="#security" className="hover:text-[#2B084D] transition-colors">Security &amp; DPDP</a>
            <a href="#downloads" className="hover:text-[#2B084D] transition-colors">Download APKs</a>
          </nav>

          {/* Action CTAs */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              href="/login"
              className="hidden sm:inline-flex text-sm font-semibold text-neutral-700 hover:text-neutral-950 px-3.5 py-2 rounded-lg hover:bg-neutral-100 transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/register?role=woman"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-[#2B084D] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#3d0c6b] transition-all active:scale-[0.98]"
            >
              Get Protected
              <ArrowRight className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="lg:hidden inline-flex items-center justify-center rounded-lg border border-neutral-200 p-2 text-neutral-700 hover:bg-neutral-100"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-neutral-200 bg-white px-6 py-4 space-y-3 text-sm font-medium text-neutral-700">
            <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 hover:text-[#2B084D]">How It Works</a>
            <a href="#protection" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 hover:text-[#2B084D]">For Women</a>
            <a href="#volunteers" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 hover:text-[#2B084D]">Volunteers</a>
            <a href="#security" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 hover:text-[#2B084D]">Security &amp; DPDP</a>
            <a href="#downloads" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 hover:text-[#2B084D]">Download APKs</a>
            <div className="pt-2 border-t border-neutral-100 flex items-center gap-3">
              <Link href="/login" onClick={() => setMobileMenuOpen(false)} className="flex-1 text-center rounded-xl border border-neutral-200 py-2 font-semibold text-neutral-800">Sign In</Link>
              <Link href="/register?role=woman" onClick={() => setMobileMenuOpen(false)} className="flex-1 text-center rounded-xl bg-[#2B084D] py-2 font-semibold text-white">Get Protected</Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1 w-full max-w-full overflow-x-hidden">
        {/* ========================================================================= */}
        {/* 1. HERO SECTION                                                           */}
        {/* ========================================================================= */}
        <section className="relative pt-12 pb-16 sm:pt-20 sm:pb-24 overflow-hidden bg-gradient-to-b from-purple-50/40 via-white to-white">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-3xl space-y-6">
              {/* Status Chip */}
              <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-neutral-700 shadow-xs">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                <span>Verified Emergency Network • DPDP Compliant</span>
              </div>

              {/* Master Headline */}
              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl text-neutral-950 leading-[1.08]">
                Help should never be too far away.
              </h1>

              {/* Editorial Subtitle */}
              <p className="text-base sm:text-lg text-neutral-600 leading-relaxed font-normal max-w-2xl">
                When official emergency assistance is minutes away, a verified person nearby can arrive in seconds.
                HerSafeLink pairs instant encrypted family tracking with 1 km community volunteer dispatch.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  href="/register?role=woman"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#F5187E] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#d9126d] transition-all active:scale-[0.98]"
                >
                  Register for Protection
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <Link
                  href="/register?role=volunteer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white px-5 py-3 text-sm font-semibold text-neutral-800 hover:bg-neutral-50 transition-all active:scale-[0.98]"
                >
                  <HeartHandshake className="h-4 w-4 text-[#2B084D]" />
                  Join as Volunteer
                </Link>

                <Link
                  href="/download"
                  className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-neutral-700 hover:text-neutral-950 hover:bg-neutral-100 transition-colors"
                >
                  <Download className="h-4 w-4" />
                  Download APKs (v1.0.0)
                </Link>
              </div>

              {/* Key Trust Signals */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-neutral-200/80 text-sm text-neutral-600">
                <div className="flex items-center gap-2">
                  <Lock className="h-4 w-4 text-[#2B084D] shrink-0" />
                  <span>Zero 24/7 background tracking</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[#2B084D] shrink-0" />
                  <span>Verified identity &amp; role checks</span>
                </div>
                <div className="flex items-center gap-2">
                  <PhoneCall className="h-4 w-4 text-[#F5187E] shrink-0" />
                  <span>Instant 112 police integration</span>
                </div>
              </div>
            </div>

            {/* ========================================================================= */}
            {/* INTERACTIVE EMERGENCY PROTOCOL SIMULATOR                                  */}
            {/* ========================================================================= */}
            <div className="mt-14 rounded-2xl border border-neutral-200 bg-neutral-50/80 p-5 sm:p-7 shadow-sm">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-neutral-200/80 pb-5">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#F5187E]">
                    Live System Demonstration
                  </p>
                  <h3 className="text-base font-bold text-neutral-950 mt-0.5">
                    Experience the 3 Synchronized Perspectives
                  </h3>
                </div>

                {/* Perspective Switcher */}
                <div className="grid grid-cols-1 sm:inline-flex w-full sm:w-auto rounded-xl border border-neutral-200 bg-white p-1.5 gap-1 text-xs sm:text-sm font-medium">
                  <button
                    type="button"
                    onClick={() => setActiveTab("woman")}
                    className={`rounded-md px-3 py-1.5 transition-all ${
                      activeTab === "woman"
                        ? "bg-neutral-950 text-white shadow-sm font-semibold"
                        : "text-neutral-600 hover:text-neutral-950"
                    }`}
                  >
                    1. Distressed Woman
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("volunteer")}
                    className={`rounded-md px-3 py-1.5 transition-all ${
                      activeTab === "volunteer"
                        ? "bg-neutral-950 text-white shadow-sm font-semibold"
                        : "text-neutral-600 hover:text-neutral-950"
                    }`}
                  >
                    2. Nearby Volunteer
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("family")}
                    className={`rounded-md px-3 py-1.5 transition-all ${
                      activeTab === "family"
                        ? "bg-neutral-950 text-white shadow-sm font-semibold"
                        : "text-neutral-600 hover:text-neutral-950"
                    }`}
                  >
                    3. Family Tracking Link
                  </button>
                </div>
              </div>

              {/* SIMULATOR VIEWPORT */}
              <div className="mt-6 bg-white rounded-xl border border-neutral-200 p-6 sm:p-8">
                {/* --- TAB 1: WOMAN'S DISTRESS VIEW --- */}
                {activeTab === "woman" && (
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                    <div className="md:col-span-7 space-y-4">
                      <div className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 border border-rose-200 px-3 py-1 text-xs font-semibold text-rose-800">
                        <AlertTriangle className="h-3.5 w-3.5 text-rose-600" />
                        One-Handed Mobile Activation
                      </div>
                      <h4 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-950">
                        {sosActive ? "Emergency Active — Dispatch in Progress" : "Hold Button for 1.5 Seconds to Test SOS"}
                      </h4>
                      <p className="text-sm text-neutral-600 leading-relaxed">
                        {sosActive
                          ? "Your high-precision GPS coordinates are now streaming to registered family members and vetted volunteers within 1,000 meters. Emergency helpline 112 is armed."
                          : "To prevent accidental triggers in bags or pockets, HerSafeLink supports a deliberate 1.5-second hold with haptic confirmation before triggering the incident."}
                      </p>

                      <div className="space-y-2.5 pt-2 text-sm">
                        <div className="flex items-center gap-2 text-neutral-700">
                          <CheckCircle2 className={`h-4 w-4 ${sosActive ? "text-emerald-600" : "text-neutral-300"}`} />
                          <span>GPS Accuracy: ±6 meters (Hardware High-Res Fix)</span>
                        </div>
                        <div className="flex items-center gap-2 text-neutral-700">
                          <CheckCircle2 className={`h-4 w-4 ${sosActive ? "text-emerald-600" : "text-neutral-300"}`} />
                          <span>Emergency Contacts Alerted with Name, Situation &amp; Live Link</span>
                        </div>
                        <div className="flex items-center gap-2 text-neutral-700">
                          <CheckCircle2 className={`h-4 w-4 ${sosActive ? "text-emerald-600" : "text-neutral-300"}`} />
                          <span>1 km Proximity Radar: Nearby Verified Volunteers Notified</span>
                        </div>
                      </div>

                      {sosActive && (
                        <div className="pt-2">
                          <button
                            type="button"
                            onClick={() => {
                              setSosActive(false);
                              setVolunteerAccepted(false);
                            }}
                            className="rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-sm font-semibold text-neutral-700 hover:bg-neutral-50 shadow-sm"
                          >
                            Cancel Emergency (Revokes All Links)
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="md:col-span-5 flex flex-col items-center justify-center p-6 rounded-xl bg-neutral-50 border border-neutral-100">
                      {!sosActive ? (
                        <div className="text-center space-y-4">
                          <button
                            type="button"
                            onMouseDown={() => setIsHolding(true)}
                            onMouseUp={() => setIsHolding(false)}
                            onMouseLeave={() => setIsHolding(false)}
                            onTouchStart={() => setIsHolding(true)}
                            onTouchEnd={() => setIsHolding(false)}
                            className="relative flex h-32 w-32 items-center justify-center rounded-full bg-rose-600 text-white shadow-lg shadow-rose-600/20 active:scale-95 transition-all select-none mx-auto"
                          >
                            {/* Radial progress ring */}
                            <svg viewBox="0 0 128 128" className="absolute inset-0 h-full w-full -rotate-90">
                              <circle
                                cx="64"
                                cy="64"
                                r="60"
                                stroke="#fecdd3"
                                strokeWidth="4"
                                fill="transparent"
                              />
                              <circle
                                cx="64"
                                cy="64"
                                r="60"
                                stroke="#ffffff"
                                strokeWidth="6"
                                fill="transparent"
                                strokeDasharray={377}
                                strokeDashoffset={377 - (377 * holdingProgress) / 100}
                                strokeLinecap="round"
                              />
                            </svg>
                            <span className="font-extrabold text-xl tracking-wider uppercase">
                              {isHolding ? `${Math.round(holdingProgress)}%` : "SOS"}
                            </span>
                          </button>
                          <p className="text-xs text-neutral-600 font-mono">
                            Press &amp; hold button to simulate trigger
                          </p>
                        </div>
                      ) : (
                        <div className="w-full space-y-3 text-center">
                          <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-600 mx-auto animate-pulse">
                            <Radio className="h-6 w-6" />
                          </div>
                          <div>
                            <p className="text-base font-bold text-neutral-900">SOS Signal Broadcasting</p>
                            <p className="text-xs text-neutral-600 font-mono mt-0.5">Token: 256-Bit Ephemeral SHA</p>
                          </div>
                          <a
                            href="tel:112"
                            className="inline-flex items-center justify-center gap-2 w-full rounded-xl bg-neutral-950 py-2.5 text-sm font-bold text-white hover:bg-neutral-800"
                          >
                            <PhoneCall className="h-4 w-4 text-rose-400" />
                            Direct Call 112
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* --- TAB 2: NEARBY VOLUNTEER VIEW --- */}
                {activeTab === "volunteer" && (
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                    <div className="md:col-span-7 space-y-4">
                      <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-800">
                        <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                        Privacy-Preserving Distance Alert
                      </div>
                      <h4 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-950">
                        {volunteerAccepted
                          ? "Dispatch Accepted — Turn-by-Turn Route Unlocked"
                          : "Zero PII Notification-Bar Proximity Ping"}
                      </h4>
                      <p className="text-sm text-neutral-600 leading-relaxed">
                        {volunteerAccepted
                          ? "Authorized volunteers see the live OpenStreetMap and Google Maps route to the victim's coordinates. Maximum 3 responders per incident prevent crowding."
                          : "Volunteers see only approximate distance (e.g. '~210m away') and incident status. Exact coordinates remain hidden until a volunteer explicitly taps Accept."}
                      </p>

                      <div className="space-y-2.5 pt-2 text-sm">
                        <div className="flex items-center gap-2 text-neutral-700">
                          <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                          <span>Proximity Match: 210 meters away (approx. 2 min walking)</span>
                        </div>
                        <div className="flex items-center gap-2 text-neutral-700">
                          <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                          <span>Victim Privacy: Exact coordinates concealed before acceptance</span>
                        </div>
                        <div className="flex items-center gap-2 text-neutral-700">
                          <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                          <span>Atomic Responder Cap: Locked at 3 responders maximum</span>
                        </div>
                      </div>
                    </div>

                    <div className="md:col-span-5 p-5 rounded-xl border border-neutral-200 bg-neutral-50 space-y-4">
                      <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
                        <span className="text-xs font-mono font-semibold uppercase text-neutral-600">
                          Volunteer Notification
                        </span>
                        <span className="inline-block h-2.5 w-2.5 rounded-full bg-emerald-500" />
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-rose-100 text-rose-600 font-bold text-xs">
                            !
                          </span>
                          <span className="text-sm font-bold text-neutral-900">DISTRESS ALERT NEAR YOU</span>
                        </div>
                        <p className="text-sm text-neutral-600">
                          Someone needs immediate help approximately <strong>210 meters</strong> from your location.
                        </p>
                      </div>

                      {!volunteerAccepted ? (
                        <div className="flex gap-2.5 pt-2">
                          <button
                            type="button"
                            onClick={() => setVolunteerAccepted(true)}
                            className="flex-1 rounded-xl bg-[#2B084D] py-2.5 text-sm font-semibold text-white hover:bg-[#3d0c6b] shadow-sm transition-all"
                          >
                            Accept &amp; View Route
                          </button>
                          <button
                            type="button"
                            onClick={() => setVolunteerAccepted(false)}
                            className="px-4 rounded-xl border border-neutral-200 text-sm font-medium text-neutral-700 hover:bg-neutral-100"
                          >
                            Decline
                          </button>
                        </div>
                      ) : (
                        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 text-sm space-y-2">
                          <div className="flex items-center justify-between font-semibold text-emerald-900">
                            <span>Dispatch Confirmed</span>
                            <span>ETA: 1 min 45 sec</span>
                          </div>
                          <p className="text-xs text-emerald-800 leading-relaxed">
                            Turn-by-turn guidance unlocked. Stay peaceful and coordinate with official 112 responders.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* --- TAB 3: FAMILY LIVE MAP TRACKING VIEW --- */}
                {activeTab === "family" && (
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                    <div className="md:col-span-7 space-y-4">
                      <div className="inline-flex items-center gap-1.5 rounded-full bg-purple-50 border border-purple-200 px-3 py-1 text-xs font-semibold text-purple-900">
                        <MapPin className="h-3.5 w-3.5 text-[#2B084D]" />
                        Ephemeral Web Tracking Portal
                      </div>
                      <h4 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-950">
                        Instant Live-Tracking Without App Installation
                      </h4>
                      <p className="text-sm text-neutral-600 leading-relaxed">
                        Emergency contacts automatically receive an alert email with her name, situation, and live link (plus 1-tap WhatsApp, SMS &amp; Copy Link sharing):
                        <code className="block mt-2 font-mono text-xs bg-neutral-100 p-2 rounded-lg text-neutral-800 break-all">
                          https://safelink-api-zuiu.onrender.com/t/sec-48192a7f...
                        </code>
                      </p>

                      <div className="space-y-2.5 pt-2 text-sm">
                        <div className="flex items-center gap-2 text-neutral-700">
                          <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                          <span>No app installation or login needed for family members</span>
                        </div>
                        <div className="flex items-center gap-2 text-neutral-700">
                          <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                          <span>Auto-refreshing 4-second live map telemetry</span>
                        </div>
                        <div className="flex items-center gap-2 text-neutral-700">
                          <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                          <span>Auto-revocation: Link expires permanently when incident ends</span>
                        </div>
                      </div>
                    </div>

                    <div className="md:col-span-5 p-5 rounded-xl border border-neutral-200 bg-neutral-50 space-y-3">
                      <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
                        <div className="flex items-center gap-2">
                          <span className="h-2.5 w-2.5 rounded-full bg-rose-500 animate-pulse" />
                          <span className="text-xs font-bold text-neutral-900">INCIDENT TRACKING</span>
                        </div>
                        <span className="text-xs font-mono text-neutral-500">Live • 4s ago</span>
                      </div>

                      <div className="rounded-lg bg-white p-3.5 border border-neutral-200 space-y-1.5">
                        <p className="text-xs font-semibold text-neutral-800">Coordinates:</p>
                        <p className="text-xs font-mono text-neutral-600">12.9716° N, 77.5946° E (±5m accuracy)</p>
                        <p className="text-xs font-semibold text-neutral-800 pt-1">Active Responders:</p>
                        <p className="text-sm text-emerald-700 font-medium">1 verified volunteer en route (180m away)</p>
                      </div>

                      <a
                        href="tel:112"
                        className="inline-flex items-center justify-center gap-2 w-full rounded-xl bg-rose-600 py-2.5 text-sm font-bold text-white hover:bg-rose-700 shadow-sm"
                      >
                        <PhoneCall className="h-4 w-4" />
                        Call Police 112 on Behalf of Victim
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 2. THE 5-MINUTE GAP (PROBLEM & ARCHITECTURE)                              */}
        {/* ========================================================================= */}
        <section id="how-it-works" className="py-20 border-t border-neutral-200 bg-neutral-50/50">
          <div className="mx-auto max-w-6xl px-6">
            <div className="max-w-2xl space-y-3 mb-14">
              <span className="text-xs font-bold uppercase tracking-wider text-neutral-500 font-mono">
                The Core Problem
              </span>
              <h2 className="text-3xl font-semibold tracking-tight text-neutral-950 sm:text-4xl">
                The Critical 5-Minute Window.
              </h2>
              <p className="text-neutral-600 text-sm leading-relaxed">
                Official emergency assistance takes time to navigate city traffic. Family members may be kilometers away.
                HerSafeLink connects the woman in distress with verified responders standing just hundreds of meters away.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Conventional Reality */}
              <div className="rounded-2xl border border-neutral-200 bg-white p-8 space-y-6">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-rose-600">Conventional Reality</span>
                  <Clock className="h-5 w-5 text-neutral-400" />
                </div>
                <h3 className="text-xl font-bold text-neutral-950">Official Response Delay</h3>
                <ul className="space-y-4 text-sm text-neutral-600">
                  <li className="flex items-start gap-3">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600 font-bold text-xs mt-0.5">✕</span>
                    <span><strong>10–20 Minute Arrival Time:</strong> Police units and ambulances must navigate traffic and dispatch queues.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600 font-bold text-xs mt-0.5">✕</span>
                    <span><strong>Calling Takes Time:</strong> In a dangerous situation, typing phone numbers or speaking aloud can escalate danger.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600 font-bold text-xs mt-0.5">✕</span>
                    <span><strong>Inaccurate Landmark Descriptions:</strong> Explaining exact street intersections under panic leads to lost time.</span>
                  </li>
                </ul>
              </div>

              {/* The HerSafeLink Protocol */}
              <div className="rounded-2xl border border-[#2B084D] bg-[#160529] text-white p-8 space-y-6 shadow-md">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">The HerSafeLink Solution</span>
                  <Zap className="h-5 w-5 text-emerald-400" />
                </div>
                <h3 className="text-xl font-bold text-white">Verified Proximity Assistance</h3>
                <ul className="space-y-4 text-sm text-neutral-200">
                  <li className="flex items-start gap-3">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-950 text-emerald-400 font-bold text-xs mt-0.5">✓</span>
                    <span><strong>2–4 Minute Human Arrival:</strong> Verified volunteers within 1,000 meters can reach the scene before distant assistance arrives.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-950 text-emerald-400 font-bold text-xs mt-0.5">✓</span>
                    <span><strong>One-Tap / 1.5s Silent Hold:</strong> No talking or dialing needed. GPS fix, family live-link email, and volunteer radar trigger together.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-950 text-emerald-400 font-bold text-xs mt-0.5">✓</span>
                    <span><strong>Live Ephemeral Map Link:</strong> Direct GPS updates with ±6m accuracy stream to family without installing an app.</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 3. THREE CORE PILLARS OF THE PROTOCOL                                     */}
        {/* ========================================================================= */}
        <section id="protection" className="py-20 border-t border-neutral-200 bg-white">
          <div className="mx-auto max-w-6xl px-6">
            <div className="text-center max-w-2xl mx-auto space-y-3 mb-16">
              <span className="text-xs font-bold uppercase tracking-wider text-neutral-500 font-mono">
                Engineered for Integrity
              </span>
              <h2 className="text-3xl font-semibold tracking-tight text-neutral-950 sm:text-4xl">
                Built Around Three Non-Negotiables
              </h2>
              <p className="text-neutral-600 text-sm leading-relaxed">
                Emergency tools must be impossible to abuse, zero-trust by architecture, and strictly compliant with Indian data privacy law.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="rounded-2xl border border-neutral-200 bg-white p-7 space-y-4 hover:border-neutral-300 transition-colors">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-[#F5187E] font-bold font-mono text-sm">
                  01
                </div>
                <h3 className="text-lg font-bold text-neutral-950">Zero 24/7 Background Tracking</h3>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  We believe location privacy is sacred. Women on HerSafeLink are never tracked continuously. The GPS hardware engine remains dormant until an active emergency is intentionally triggered.
                </p>
              </div>

              <div className="rounded-2xl border border-neutral-200 bg-white p-7 space-y-4 hover:border-neutral-300 transition-colors">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-[#2B084D] font-bold font-mono text-sm">
                  02
                </div>
                <h3 className="text-lg font-bold text-neutral-950">Lock-Screen Privacy Shield</h3>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  Nearby volunteers never see a victim&apos;s name, photo, or coordinates on initial notification. They see approximate distance (e.g. ~250m) and unlock the map only after accepting.
                </p>
              </div>

              <div className="rounded-2xl border border-neutral-200 bg-white p-7 space-y-4 hover:border-neutral-300 transition-colors">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-neutral-100 text-neutral-900 font-bold font-mono text-sm">
                  03
                </div>
                <h3 className="text-lg font-bold text-neutral-950">Instant Ephemeral Revocation</h3>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  When you tap &ldquo;Cancel Emergency&rdquo;, all tracking tokens are cryptographically revoked. Active links sent to family and volunteers immediately stop exposing location access.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 4. VOLUNTEER GUARDIAN NETWORK (FOR VOLUNTEERS)                           */}
        {/* ========================================================================= */}
        <section id="volunteers" className="py-20 border-t border-neutral-200 bg-neutral-50/50">
          <div className="mx-auto max-w-6xl px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-6 space-y-6">
                <span className="text-xs font-bold uppercase tracking-wider text-neutral-500 font-mono">
                  Civic Responsibility
                </span>
                <h2 className="text-3xl font-semibold tracking-tight text-neutral-950 sm:text-4xl leading-tight">
                  Be the Neighbor Who Arrives in Time.
                </h2>
                <p className="text-neutral-600 text-sm leading-relaxed">
                  Anyone aged 18 or above of any gender can register as a verified volunteer responder.
                  HerSafeLink is designed for community safety: shopkeepers, evening walkers, students, and neighbors willing to offer presence and assistance.
                </p>

                <div className="space-y-3.5 text-sm text-neutral-700">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-1" />
                    <span><strong>Always-Ready Notification Radar:</strong> No manual toggles needed—receive alerts directly in your Android notification bar and simply Accept or Decline.</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-1" />
                    <span><strong>Strict Code of Conduct:</strong> Volunteers are peaceful civilian escorts and visual deterrents, never vigilantes. Always call 112.</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-1" />
                    <span><strong>100% Free Mobile App:</strong> Zero subscription fees or ads for community volunteers.</span>
                  </div>
                </div>

                <div className="pt-2">
                  <Link
                    href="/register?role=volunteer"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#2B084D] px-5 py-3 text-sm font-semibold text-white hover:bg-[#3d0c6b] transition-colors"
                  >
                    Register as a Volunteer
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="rounded-2xl border border-neutral-200 bg-white p-8 space-y-6 shadow-sm">
                  <h3 className="text-lg font-bold text-neutral-950">Volunteer Vetting Checklist</h3>
                  <div className="space-y-3.5 text-sm">
                    <div className="flex items-center justify-between p-3.5 rounded-lg bg-neutral-50 border border-neutral-100">
                      <span className="font-medium text-neutral-800">1. Age Requirement (18+)</span>
                      <span className="text-emerald-700 font-semibold font-mono text-xs">Mandatory</span>
                    </div>
                    <div className="flex items-center justify-between p-3.5 rounded-lg bg-neutral-50 border border-neutral-100">
                      <span className="font-medium text-neutral-800">2. Phone &amp; Email OTP Check</span>
                      <span className="text-emerald-700 font-semibold font-mono text-xs">Mandatory</span>
                    </div>
                    <div className="flex items-center justify-between p-3.5 rounded-lg bg-neutral-50 border border-neutral-100">
                      <span className="font-medium text-neutral-800">3. Government ID Verification (Aadhaar / DL)</span>
                      <span className="text-emerald-700 font-semibold font-mono text-xs">e-KYC</span>
                    </div>
                    <div className="flex items-center justify-between p-3.5 rounded-lg bg-neutral-50 border border-neutral-100">
                      <span className="font-medium text-neutral-800">4. Live Facial Biometric Anti-Spoofing</span>
                      <span className="text-emerald-700 font-semibold font-mono text-xs">Verified</span>
                    </div>
                  </div>
                  <p className="text-xs text-neutral-500 italic">
                    *Verification guarantees that every active volunteer on HerSafeLink has an accountable, authenticated identity.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 5. SECURITY & DPDP ACT COMPLIANCE                                         */}
        {/* ========================================================================= */}
        <section id="security" className="py-20 border-t border-neutral-200 bg-white">
          <div className="mx-auto max-w-6xl px-6">
            <div className="max-w-2xl space-y-3 mb-14">
              <span className="text-xs font-bold uppercase tracking-wider text-neutral-500 font-mono">
                Legal & Cryptographic Standards
              </span>
              <h2 className="text-3xl font-semibold tracking-tight text-neutral-950 sm:text-4xl">
                Engineered for India&apos;s DPDP Act 2023.
              </h2>
              <p className="text-neutral-600 text-sm leading-relaxed">
                HerSafeLink complies with all provisions of the Digital Personal Data Protection Act.
                Your data is stored in India, strictly minimized, and completely under your control.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="rounded-xl border border-neutral-200 p-6 space-y-2.5">
                <Lock className="h-5 w-5 text-[#2B084D]" />
                <h4 className="text-base font-bold text-neutral-950">Argon2id Hashing</h4>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  Passwords and OTP hashes are secured using memory-hard Argon2id cryptography.
                </p>
              </div>

              <div className="rounded-xl border border-neutral-200 p-6 space-y-2.5">
                <FileCheck className="h-5 w-5 text-[#2B084D]" />
                <h4 className="text-base font-bold text-neutral-950">Right to Portability</h4>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  Export your full account history and audit trail anytime via <code>GET /users/me/export</code>.
                </p>
              </div>

              <div className="rounded-xl border border-neutral-200 p-6 space-y-2.5">
                <ShieldAlert className="h-5 w-5 text-[#F5187E]" />
                <h4 className="text-base font-bold text-neutral-950">Right to Erasure</h4>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  One-tap cryptographic PII shredding removes all identifying records from our database.
                </p>
              </div>

              <div className="rounded-xl border border-neutral-200 p-6 space-y-2.5">
                <ShieldCheck className="h-5 w-5 text-emerald-600" />
                <h4 className="text-base font-bold text-neutral-950">Strict ASGI Security</h4>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  HSTS, Content Security Policy, and X-Content-Type-Options headers enforced on every response.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 6. DIRECT APK DOWNLOAD STRIP                                              */}
        {/* ========================================================================= */}
        <section id="downloads" className="py-20 border-t border-neutral-200 bg-gradient-to-br from-[#140324] via-[#1c0633] to-neutral-950 text-white">
          <div className="mx-auto max-w-6xl px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="max-w-2xl space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-pink-300 font-mono">
                  Native Release Builds
                </span>
                <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  Download the HerSafeLink Mobile Apps.
                </h2>
                <p className="text-purple-100/80 text-base leading-relaxed">
                  Install our official Android APK packages directly from this website. No third-party app store accounts required.
                </p>
              </div>
              <Link
                href="/download"
                className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/20 transition-colors"
              >
                Full Install Guide
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Women APK */}
              <div className="rounded-2xl border border-white/15 bg-white/5 backdrop-blur-sm p-7 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <img
                      src="/logos/women-app-icon.png"
                      alt="HerSafeLink Women App Icon"
                      className="h-14 w-14 rounded-2xl shadow-md shrink-0"
                    />
                    <div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-950/90 border border-rose-700 px-3 py-0.5 text-xs font-semibold text-rose-200">
                        <Shield className="h-3.5 w-3.5 text-rose-400" />
                        Women App (For Women &amp; Girls)
                      </span>
                      <h3 className="text-xl font-bold text-white mt-1">HerSafeLink</h3>
                    </div>
                  </div>
                  <p className="text-sm text-neutral-300 leading-relaxed">
                    Rapid SOS trigger with live GPS, automatic emergency contact email alerts containing your name &amp; live link, 1-tap WhatsApp/SMS &amp; Copy Link sharing, and direct 112 speed-dial.
                  </p>
                  <p className="text-xs font-mono text-neutral-400">Version 1.0.0 • Android 8.0+ • APK (~21.9 MB)</p>
                </div>

                <div>
                  <a
                    href="/downloads/hersafelink-women.apk"
                    download="HerSafeLink-Women-v1.0.0.apk"
                    className="inline-flex items-center justify-center gap-2 w-full rounded-xl bg-[#F5187E] py-3.5 text-sm font-bold text-white hover:bg-[#d9126d] transition-colors shadow-sm"
                  >
                    <Download className="h-4 w-4" />
                    Download Women App APK
                  </a>
                </div>
              </div>

              {/* Volunteer APK */}
              <div className="rounded-2xl border border-white/15 bg-white/5 backdrop-blur-sm p-7 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <img
                      src="/logos/volunteer-app-icon.png"
                      alt="HerSafeLink Volunteer App Icon"
                      className="h-14 w-14 rounded-2xl shadow-md shrink-0"
                    />
                    <div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-950/90 border border-purple-700 px-3 py-0.5 text-xs font-semibold text-purple-200">
                        <Users className="h-3.5 w-3.5 text-purple-300" />
                        Volunteer App (For Helpers)
                      </span>
                      <h3 className="text-xl font-bold text-white mt-1">HerSafeLink Volunteer</h3>
                    </div>
                  </div>
                  <p className="text-sm text-neutral-300 leading-relaxed">
                    Receive 1 km proximity distress pings in your Android notification bar with zero lock-screen PII and live OpenStreetMap &amp; Google Maps turn-by-turn routing upon acceptance.
                  </p>
                  <p className="text-xs font-mono text-neutral-400">Version 1.0.0 • Android 8.0+ • APK (~22.1 MB)</p>
                </div>

                <div>
                  <a
                    href="/downloads/hersafelink-volunteer.apk"
                    download="HerSafeLink-Volunteer-v1.0.0.apk"
                    className="inline-flex items-center justify-center gap-2 w-full rounded-xl bg-white py-3.5 text-sm font-bold text-[#2B084D] hover:bg-neutral-100 transition-colors shadow-sm"
                  >
                    <Download className="h-4 w-4" />
                    Download Volunteer App APK
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 7. FREQUENTLY ASKED QUESTIONS                                             */}
        {/* ========================================================================= */}
        <section className="py-20 border-t border-neutral-200 bg-white">
          <div className="mx-auto max-w-4xl px-6">
            <div className="text-center max-w-xl mx-auto space-y-3 mb-14">
              <span className="text-xs font-bold uppercase tracking-wider text-neutral-500 font-mono">
                Clarity &amp; Transparency
              </span>
              <h2 className="text-3xl font-semibold tracking-tight text-neutral-950 sm:text-4xl">
                Frequently Answered Questions
              </h2>
            </div>

            <div className="divide-y divide-neutral-200 border-y border-neutral-200">
              {faqs.map((faq, idx) => (
                <div key={idx} className="py-5">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                    className="flex w-full items-center justify-between text-left text-base font-semibold text-neutral-950 focus:outline-none"
                  >
                    <span className="pr-4">{faq.q}</span>
                    <ChevronDown
                      className={`h-5 w-5 text-neutral-400 shrink-0 transition-transform duration-200 ${
                        openFaq === idx ? "rotate-180 text-neutral-900" : ""
                      }`}
                    />
                  </button>
                  {openFaq === idx && (
                    <div className="mt-3 text-sm leading-relaxed text-neutral-600 pr-8">
                      {faq.a}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* ========================================================================= */}
      {/* 8. FOOTER & CRISIS CONTACT DIRECTORY                                      */}
      {/* ========================================================================= */}
      <footer className="border-t border-neutral-200 bg-neutral-50 py-14">
        <div className="mx-auto max-w-6xl px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-neutral-200">
            {/* Brand column */}
            <div className="space-y-3 md:col-span-1">
              <BrandLogo href="/" size={40} subtitle="Be Safe. Get Help. Together." />
              <p className="text-sm text-neutral-600 leading-relaxed">
                A rapid emergency response &amp; nearby community assistance platform. Designed for safety in India.
              </p>
              <div className="pt-1 flex items-center gap-2 text-xs font-mono text-emerald-700">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>All Dispatch Systems Live</span>
              </div>
            </div>

            {/* Platform links */}
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-neutral-900 mb-3">Applications</p>
              <ul className="space-y-2.5 text-sm text-neutral-600">
                <li><Link href="/download" className="hover:text-neutral-950">Download Mobile APKs</Link></li>
                <li><Link href="/register?role=woman" className="hover:text-neutral-950">Women Protection Portal</Link></li>
                <li><Link href="/register?role=volunteer" className="hover:text-neutral-950">Volunteer Network</Link></li>
                <li><Link href="/login" className="hover:text-neutral-950">Member Sign In</Link></li>
              </ul>
            </div>

            {/* Legal & Compliance */}
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-neutral-900 mb-3">Governance</p>
              <ul className="space-y-2.5 text-sm text-neutral-600">
                <li><Link href="/privacy" className="hover:text-neutral-950">DPDP Act 2023 Compliance</Link></li>
                <li><Link href="/terms" className="hover:text-neutral-950">Terms of Service</Link></li>
                <li><Link href="/guidelines" className="hover:text-neutral-950">Volunteer Code of Conduct</Link></li>
                <li><Link href="/support" className="hover:text-neutral-950">Grievance Officer</Link></li>
              </ul>
            </div>

            {/* Emergency Hotline Directory */}
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-neutral-900 mb-3">Emergency Lines (India)</p>
              <ul className="space-y-2.5 text-sm font-mono">
                <li className="flex justify-between py-1 border-b border-neutral-200/60">
                  <span className="text-neutral-600">All Emergencies</span>
                  <a href="tel:112" className="font-bold text-rose-600 hover:underline">112</a>
                </li>
                <li className="flex justify-between py-1 border-b border-neutral-200/60">
                  <span className="text-neutral-600">Women Helpline</span>
                  <a href="tel:1091" className="font-bold text-neutral-950 hover:underline">1091</a>
                </li>
                <li className="flex justify-between py-1">
                  <span className="text-neutral-600">NCW Helpline</span>
                  <a href="tel:7827170170" className="font-bold text-neutral-950 hover:underline">7827170170</a>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-neutral-500">
            <p>© 2026 HerSafeLink Platform. Licensed under Apache 2.0. Built for human protection.</p>
            <p>Volunteers augment, not replace, official 112 emergency services.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
