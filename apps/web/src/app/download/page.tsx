"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import {
  ShieldCheck, Download, CheckCircle2,
  HelpCircle, Shield, Users, ArrowLeft
} from "lucide-react";

export default function DownloadPage() {
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);

  const handleDownloadClick = (appName: string) => {
    setDownloadSuccess(`Downloading ${appName}. Once completed, tap the APK file in your Downloads folder to install.`);
    setTimeout(() => setDownloadSuccess(null), 8000);
  };

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-white via-neutral-50 to-neutral-100/60 text-neutral-900">
      {/* Navigation Header */}
      <header className="sticky top-0 z-40 border-b border-neutral-200/80 bg-white/95 backdrop-blur-md py-3.5">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 gap-4">
          <BrandLogo subtitle="Be Safe. Get Help. Together." />
          <div className="flex items-center gap-4 sm:gap-5 text-sm font-semibold">
            <Link href="/" className="hidden sm:inline-flex items-center gap-1.5 text-neutral-600 hover:text-neutral-950 transition-colors">
              <ArrowLeft className="h-4 w-4" />
              Home
            </Link>
            <Link href="/login" className="text-neutral-700 hover:text-neutral-950 transition-colors">
              Sign In
            </Link>
            <Link
              href="/register"
              className="rounded-xl bg-[#2B084D] px-4 py-2 text-white hover:bg-[#3d0c6b] transition-colors shadow-sm"
            >
              Create Account
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl w-full px-6 py-12 sm:py-16 flex-1 space-y-10">
        <div className="max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-neutral-700 shadow-xs">
            <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>Official Release Builds • Android APK Direct Download</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-neutral-950 sm:text-4xl">
            Download HerSafeLink Mobile Applications
          </h1>
          <p className="text-neutral-600 text-base leading-relaxed">
            Install the official HerSafeLink Android apps directly onto your smartphone.
            Built with Flutter &amp; Dart for instant GPS capture, real-time volunteer radar, and family SOS alerts.
          </p>
        </div>

        {downloadSuccess && (
          <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-900 shadow-sm">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
            <span>{downloadSuccess}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Women's App */}
          <div className="rounded-2xl border border-rose-200/80 bg-white p-7 sm:p-8 flex flex-col justify-between space-y-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <img
                  src="/logos/women-app-icon.png"
                  alt="HerSafeLink Women App Logo"
                  className="h-16 w-16 rounded-2xl shadow-sm shrink-0"
                />
                <div>
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 border border-rose-200 px-3 py-1 text-xs font-semibold text-rose-800">
                    <Shield className="h-3.5 w-3.5 text-rose-600" />
                    Women App (For Women &amp; Girls)
                  </div>
                  <h2 className="text-2xl font-bold tracking-tight text-neutral-950 mt-1.5">HerSafeLink</h2>
                </div>
              </div>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Streamlined, rapid emergency SOS interface. Zero 24/7 background tracking — GPS activates strictly when distress is signaled.
              </p>
              <ul className="space-y-2.5 text-sm text-neutral-700 pt-2">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Instant tap or hold emergency SOS activation with live GPS</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Automatic live tracking Email + Copy Link &amp; 1-tap WhatsApp/SMS</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Proximity dispatch to verified nearby community volunteers</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Direct 112 national emergency services dialer</span>
                </li>
              </ul>
            </div>

            <div className="pt-5 border-t border-neutral-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs text-neutral-500 font-mono">v1.0.0 • Android 8.0+</p>
                <p className="text-sm font-semibold text-neutral-900">Release APK (~21.9 MB)</p>
              </div>
              <a
                href="/downloads/hersafelink-women.apk"
                download="HerSafeLink-Women-v1.0.0.apk"
                onClick={() => handleDownloadClick("HerSafeLink (Women App)")}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#F5187E] px-5 py-3 text-sm font-semibold text-white hover:bg-[#d9126d] transition-all shadow-sm active:scale-[0.98]"
              >
                <Download className="h-4 w-4" />
                Download APK
              </a>
            </div>
          </div>

          {/* Volunteer App */}
          <div className="rounded-2xl border border-purple-200/80 bg-white p-7 sm:p-8 flex flex-col justify-between space-y-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <img
                  src="/logos/volunteer-app-icon.png"
                  alt="HerSafeLink Volunteer App Logo"
                  className="h-16 w-16 rounded-2xl shadow-sm shrink-0"
                />
                <div>
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-purple-50 border border-purple-200 px-3 py-1 text-xs font-semibold text-purple-900">
                    <Users className="h-3.5 w-3.5 text-purple-700" />
                    Volunteer App (For Helpers)
                  </div>
                  <h2 className="text-2xl font-bold tracking-tight text-neutral-950 mt-1.5">HerSafeLink Volunteer</h2>
                </div>
              </div>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Receive high-priority distress alerts within a 1 km radius. Exact coordinates remain hidden until you accept the dispatch.
              </p>
              <ul className="space-y-2.5 text-sm text-neutral-700 pt-2">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Always-ready radar with real Android notification bar alerts</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Lock-screen privacy: zero PII shown until dispatch accepted</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Persistent session &amp; reliable background emergency radar</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Integrated OpenStreetMap &amp; Google Maps navigation to victim</span>
                </li>
              </ul>
            </div>

            <div className="pt-5 border-t border-neutral-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs text-neutral-500 font-mono">v1.0.0 • Android 8.0+</p>
                <p className="text-sm font-semibold text-neutral-900">Release APK (~22.1 MB)</p>
              </div>
              <a
                href="/downloads/hersafelink-volunteer.apk"
                download="HerSafeLink-Volunteer-v1.0.0.apk"
                onClick={() => handleDownloadClick("HerSafeLink Volunteer (For Helpers)")}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2B084D] px-5 py-3 text-sm font-semibold text-white hover:bg-[#3d0c6b] transition-all shadow-sm active:scale-[0.98]"
              >
                <Download className="h-4 w-4" />
                Download APK
              </a>
            </div>
          </div>
        </div>

        {/* Installation Instructions */}
        <div className="rounded-2xl border border-neutral-200 bg-white p-7 sm:p-8 space-y-6 shadow-sm">
          <div className="flex items-center gap-2.5">
            <HelpCircle className="h-5 w-5 text-[#2B084D]" />
            <h3 className="text-lg font-bold text-neutral-950">How to Install HerSafeLink APK on Your Android Device</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 text-sm text-neutral-600">
            <div className="rounded-xl bg-neutral-50 p-4 border border-neutral-100 space-y-1.5">
              <span className="font-mono text-xs font-bold text-[#F5187E] uppercase">Step 01</span>
              <p className="font-semibold text-neutral-900">Download APK</p>
              <p className="leading-relaxed">Tap either &ldquo;Download APK&rdquo; button above on your Android browser.</p>
            </div>
            <div className="rounded-xl bg-neutral-50 p-4 border border-neutral-100 space-y-1.5">
              <span className="font-mono text-xs font-bold text-[#F5187E] uppercase">Step 02</span>
              <p className="font-semibold text-neutral-900">Open File</p>
              <p className="leading-relaxed">Pull down your notification shade or open your phone&apos;s Files / Downloads app.</p>
            </div>
            <div className="rounded-xl bg-neutral-50 p-4 border border-neutral-100 space-y-1.5">
              <span className="font-mono text-xs font-bold text-[#F5187E] uppercase">Step 03</span>
              <p className="font-semibold text-neutral-900">Allow Install</p>
              <p className="leading-relaxed">Toggle &ldquo;Allow from this source&rdquo;. If Play Protect prompts, tap &ldquo;More details &rarr; Install anyway&rdquo;.</p>
            </div>
            <div className="rounded-xl bg-neutral-50 p-4 border border-neutral-100 space-y-1.5">
              <span className="font-mono text-xs font-bold text-[#F5187E] uppercase">Step 04</span>
              <p className="font-semibold text-neutral-900">Sign In &amp; Stay Protected</p>
              <p className="leading-relaxed">Tap &ldquo;Install&rdquo;, open the app, and sign in with your HerSafeLink account.</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
