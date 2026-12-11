"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  X,
  Heart,
  Dna,
  Receipt,
  Building2,
  Stethoscope,
  ChevronRight,
  ArrowRight,
  Command,
  Loader2,
  BookOpen,
  FileCheck,
  Award,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface SearchResultItem {
  id: string;
  type: string;
  title: string;
  subtitle: string;
  badge: string;
  status?: string;
  link: string;
}

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function GlobalSearchModal({ isOpen, onClose }: GlobalSearchModalProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [results, setResults] = useState<{
    donors: SearchResultItem[];
    invoices: SearchResultItem[];
    clinics: SearchResultItem[];
    doctors: SearchResultItem[];
  }>({
    donors: [],
    invoices: [],
    clinics: [],
    doctors: [],
  });

  const inputRef = useRef<HTMLInputElement>(null);

  // Focus input on open
  useEffect(() => {
    if (isOpen) {
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery("");
      setActiveIndex(0);
      setResults({ donors: [], invoices: [], clinics: [], doctors: [] });
    }
  }, [isOpen]);

  // Debounced search
  useEffect(() => {
    if (!query.trim() || query.trim().length < 2) {
      setResults({ donors: [], invoices: [], clinics: [], doctors: [] });
      setLoading(false);
      return;
    }

    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search/global?q=${encodeURIComponent(query.trim())}`);
        const data = await res.json();
        if (data.success && data.results) {
          setResults(data.results);
          setActiveIndex(0);
        }
      } catch (err) {
        console.error("Global search error:", err);
      } finally {
        setLoading(false);
      }
    }, 220);

    return () => clearTimeout(timer);
  }, [query]);

  const handleNavigate = (url: string) => {
    onClose();
    router.push(url);
  };

  const quickLinks = [
    { label: "Egg Donors", desc: "Manage pipeline", icon: Heart, url: "/manage-registrations" },
    { label: "Sperm Donors", desc: "Manage pipeline", icon: Dna, url: "/manage-sperm-registrations" },
    { label: "Invoice Tracker", desc: "Payments & tax invoices", icon: Receipt, url: "/invoices" },
    { label: "Accounts Ledger", desc: "Clinic & donor ledger", icon: BookOpen, url: "/ledger" },
    { label: "Completed Files", desc: "Egg & sperm dossiers", icon: FileCheck, url: "/completed-files/egg" },
    { label: "ART Clinics", desc: "Hospitals & doctors", icon: Building2, url: "/hospitals" },
  ];

  const flatItems = !query.trim()
    ? quickLinks.map((q) => ({ id: q.url, url: q.url }))
    : [
        ...results.donors.map((d) => ({ id: `donor-${d.id}`, url: d.link })),
        ...results.invoices.map((i) => ({ id: `invoice-${i.id}`, url: i.link })),
        ...results.clinics.map((c) => ({ id: `clinic-${c.id}`, url: c.link })),
        ...results.doctors.map((doc) => ({ id: `doctor-${doc.id}`, url: doc.link })),
      ];

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!flatItems.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % flatItems.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + flatItems.length) % flatItems.length);
    } else if (e.key === "Enter") {
      const target = flatItems[activeIndex];
      if (target) {
        e.preventDefault();
        handleNavigate(target.url);
      }
    }
  };

  const donorsOffset = 0;
  const invoicesOffset = results.donors.length;
  const clinicsOffset = invoicesOffset + results.invoices.length;
  const doctorsOffset = clinicsOffset + results.clinics.length;

  const totalResults =
    results.donors.length +
    results.invoices.length +
    results.clinics.length +
    results.doctors.length;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent showCloseButton={false} className="p-0 overflow-hidden max-w-2xl bg-white dark:bg-[#122226] border-[#1d3840]/15 rounded-2xl shadow-2xl">
        <DialogHeader className="sr-only">
          <DialogTitle>Global Search Console</DialogTitle>
        </DialogHeader>

        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-[#1d3840]/12 bg-[#faf7f0]/80">
          <Search className="w-5 h-5 text-[#285b63] shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleInputKeyDown}
            placeholder="Search donors (name, ID, mobile), invoices (#), clinics, doctors…"
            className="flex-1 bg-transparent text-sm text-[#162d34] placeholder:text-[#536c72] focus:outline-none"
          />
          {loading && <Loader2 className="w-4 h-4 text-[#285b63] animate-spin shrink-0" aria-hidden="true" />}
          {query && !loading && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setQuery("")}
              className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#536c72] hover:text-[#162d34] hover:bg-[#edf5f2] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-mono font-semibold text-[#536c72] bg-white hover:bg-[#edf5f2] hover:text-[#162d34] border border-[#1d3840]/15 rounded-lg transition-colors cursor-pointer"
            title="Close (Esc)"
          >
            ESC
          </button>
        </div>

        {/* Search Body */}
        <div className="max-h-[60vh] overflow-y-auto p-5 space-y-4">
          {/* Quick Actions / Shortcuts when query is empty */}
          {!query.trim() && (
            <div>
              <div className="text-xs font-semibold text-[#536c72] mb-2.5 px-1">
                Frequent Destinations
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {quickLinks.map((item, idx) => {
                  const Icon = item.icon;
                  const isActive = activeIndex === idx;
                  return (
                    <button
                      type="button"
                      key={item.label}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => handleNavigate(item.url)}
                      className={`focus-ring flex items-center gap-3 p-3 rounded-xl border transition-all text-left cursor-pointer group ${
                        isActive
                          ? "border-[#285b63]/45 bg-[#edf5f2]/80"
                          : "border-[#1d3840]/12 bg-white hover:border-[#285b63]/40 hover:bg-[#edf5f2]/60"
                      }`}
                    >
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                        isActive
                          ? "bg-[#1d3840] text-[#e3c582]"
                          : "bg-[#edf5f2] text-[#285b63] group-hover:bg-[#1d3840] group-hover:text-[#e3c582]"
                      }`}>
                        <Icon className="w-4 h-4" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-[13px] font-semibold text-[#162d34] truncate">
                          {item.label}
                        </div>
                        <div className="text-[11px] text-[#536c72] truncate">{item.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Results State */}
          {query.trim().length >= 2 && !loading && totalResults === 0 && (
            <div className="py-10 text-center text-[#536c72]">
              <Search className="w-8 h-8 mx-auto text-slate-300 dark:text-[#41595f] mb-2" />
              <div className="text-xs font-semibold text-[#1d3840] dark:text-slate-300">
                No matching results for &ldquo;{query}&rdquo;
              </div>
              <div className="text-[11px] text-[#536c72] mt-1">
                Try searching by Registration ID (e.g. MED-ED-...), Invoice (#...), or Clinic name.
              </div>
            </div>
          )}

          {/* 1. Donors Results */}
          {results.donors.length > 0 && (
            <div>
              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#536c72] mb-1.5 px-1">
                <span>Donor Registrations</span>
                <span>{results.donors.length} found</span>
              </div>
              <div className="space-y-1">
                {results.donors.map((item, idx) => {
                  const flatIdx = donorsOffset + idx;
                  const isActive = activeIndex === flatIdx;
                  return (
                  <button
                    type="button"
                    key={item.id}
                    onMouseEnter={() => setActiveIndex(flatIdx)}
                    onClick={() => handleNavigate(item.link)}
                    className={`w-full flex items-center justify-between p-2.5 rounded-xl border transition-all text-left cursor-pointer group ${
                      isActive
                        ? "bg-[#edf5f2] border-[#285b63]/35 dark:bg-teal-950/50 dark:border-teal-700"
                        : "border-transparent hover:bg-teal-50/60 dark:hover:bg-teal-950/40 hover:border-teal-200 dark:hover:border-teal-800"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-teal-100/70 dark:bg-teal-950 text-teal-700 dark:text-teal-300 flex items-center justify-center shrink-0">
                        {item.badge === "EGG DONOR" ? <Heart className="w-4 h-4" /> : <Dna className="w-4 h-4" />}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#162d34] dark:text-slate-100 group-hover:text-teal-700 dark:group-hover:text-teal-300 truncate">
                          {item.title}
                        </div>
                        <div className="text-[10px] text-[#536c72] truncate">{item.subtitle}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 ml-2">
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-[#edf5f2] dark:bg-slate-800 text-[#41595f] dark:text-slate-300">
                        {item.status || item.badge}
                      </span>
                      <ChevronRight className="w-3.5 h-3.5 text-[#536c72] group-hover:text-teal-600 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 2. Invoices Results */}
          {results.invoices.length > 0 && (
            <div>
              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#536c72] mb-1.5 px-1">
                <span>Invoices & Billing</span>
                <span>{results.invoices.length} found</span>
              </div>
              <div className="space-y-1">
                {results.invoices.map((item, idx) => {
                  const flatIdx = invoicesOffset + idx;
                  const isActive = activeIndex === flatIdx;
                  return (
                  <button
                    type="button"
                    key={item.id}
                    onMouseEnter={() => setActiveIndex(flatIdx)}
                    onClick={() => handleNavigate(item.link)}
                    className={`w-full flex items-center justify-between p-2.5 rounded-xl border transition-all text-left cursor-pointer group ${
                      isActive
                        ? "bg-[#edf5f2] border-[#285b63]/35 dark:bg-teal-950/50 dark:border-teal-700"
                        : "border-transparent hover:bg-teal-50/60 dark:hover:bg-teal-950/40 hover:border-teal-200 dark:hover:border-teal-800"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-emerald-100/70 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
                        <Receipt className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#162d34] dark:text-slate-100 group-hover:text-teal-700 dark:group-hover:text-teal-300 truncate">
                          {item.title}
                        </div>
                        <div className="text-[10px] text-[#536c72] truncate">{item.subtitle}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 ml-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                          item.status === "PAID"
                            ? "bg-emerald-100 text-emerald-800"
                            : item.status === "PARTIALLY_RECEIVED"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-rose-100 text-rose-800"
                        }`}
                      >
                        {item.status || "PENDING"}
                      </span>
                      <ChevronRight className="w-3.5 h-3.5 text-[#536c72] group-hover:text-teal-600 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. Clinics Results */}
          {results.clinics.length > 0 && (
            <div>
              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#536c72] mb-1.5 px-1">
                <span>ART Clinics</span>
                <span>{results.clinics.length} found</span>
              </div>
              <div className="space-y-1">
                {results.clinics.map((item, idx) => {
                  const flatIdx = clinicsOffset + idx;
                  const isActive = activeIndex === flatIdx;
                  return (
                  <button
                    type="button"
                    key={item.id}
                    onMouseEnter={() => setActiveIndex(flatIdx)}
                    onClick={() => handleNavigate(item.link)}
                    className={`w-full flex items-center justify-between p-2.5 rounded-xl border transition-all text-left cursor-pointer group ${
                      isActive
                        ? "bg-[#edf5f2] border-[#285b63]/35 dark:bg-teal-950/50 dark:border-teal-700"
                        : "border-transparent hover:bg-teal-50/60 dark:hover:bg-teal-950/40 hover:border-teal-200 dark:hover:border-teal-800"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-blue-100/70 dark:bg-blue-950 text-blue-700 dark:text-blue-300 flex items-center justify-center shrink-0">
                        <Building2 className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#162d34] dark:text-slate-100 group-hover:text-teal-700 dark:group-hover:text-teal-300 truncate">
                          {item.title}
                        </div>
                        <div className="text-[10px] text-[#536c72] truncate">{item.subtitle}</div>
                      </div>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-[#536c72] group-hover:text-teal-600 transition-transform group-hover:translate-x-0.5" />
                  </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 4. Doctors Results */}
          {results.doctors.length > 0 && (
            <div>
              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#536c72] mb-1.5 px-1">
                <span>Treating Doctors</span>
                <span>{results.doctors.length} found</span>
              </div>
              <div className="space-y-1">
                {results.doctors.map((item, idx) => {
                  const flatIdx = doctorsOffset + idx;
                  const isActive = activeIndex === flatIdx;
                  return (
                  <button
                    type="button"
                    key={item.id}
                    onMouseEnter={() => setActiveIndex(flatIdx)}
                    onClick={() => handleNavigate(item.link)}
                    className={`w-full flex items-center justify-between p-2.5 rounded-xl border transition-all text-left cursor-pointer group ${
                      isActive
                        ? "bg-[#edf5f2] border-[#285b63]/35 dark:bg-teal-950/50 dark:border-teal-700"
                        : "border-transparent hover:bg-teal-50/60 dark:hover:bg-teal-950/40 hover:border-teal-200 dark:hover:border-teal-800"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-amber-100/70 dark:bg-amber-950 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
                        <Stethoscope className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#162d34] dark:text-slate-100 group-hover:text-teal-700 dark:group-hover:text-teal-300 truncate">
                          {item.title}
                        </div>
                        <div className="text-[10px] text-[#536c72] truncate">{item.subtitle}</div>
                      </div>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-[#536c72] group-hover:text-teal-600 transition-transform group-hover:translate-x-0.5" />
                  </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer shortcuts helper */}
        <div className="flex items-center justify-between px-4 py-2.5 border-t border-[#1d3840]/12 dark:border-slate-800 bg-[#faf7f0]/70 dark:bg-slate-900 text-[11px] text-[#536c72]">
          <div className="flex items-center gap-3">
            <span><kbd className="px-1.5 py-0.5 bg-white dark:bg-slate-800 border rounded text-[10px] font-mono text-[#41595f] dark:text-slate-300">↑↓</kbd> to navigate</span>
            <span><kbd className="px-1.5 py-0.5 bg-white dark:bg-slate-800 border rounded text-[10px] font-mono text-[#41595f] dark:text-slate-300">↵</kbd> to select</span>
            <span><kbd className="px-1.5 py-0.5 bg-white dark:bg-slate-800 border rounded text-[10px] font-mono text-[#41595f] dark:text-slate-300">esc</kbd> to dismiss</span>
          </div>
          <span className="text-teal-700 dark:text-teal-400 font-semibold">Mediyaz ART Bank Console</span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
