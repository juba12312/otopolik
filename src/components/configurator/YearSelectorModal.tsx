"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { XIcon, SearchIcon } from "lucide-react";
import { useModalDialog } from "./useModalDialog";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (year: string) => void;
  selectedYear: string;
  years: string[];
  tone?: "dark" | "light";
};

export default function YearSelectorModal({
  isOpen,
  onClose,
  onSelect,
  selectedYear,
  years,
  tone = "dark",
}: Props) {
  const [search, setSearch] = useState("");
  const [mounted, setMounted] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const isLight = tone === "light";

  useModalDialog(isOpen, onClose, dialogRef);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const filteredYears = useMemo(() => {
    const q = search.trim();
    if (!q) return years;
    return years.filter((y) => y.includes(q));
  }, [search, years]);

  const handleSelect = (year: string) => {
    onSelect(year);
    onClose();
    setSearch("");
  };

  const modalContent = (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[9999] bg-black/55 backdrop-blur-sm"
          />

          {/* Modal Container */}
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="year-selector-title"
            tabIndex={-1}
            initial={{ opacity: 0, scale: 0.95, y: "-47%", x: "-50%" }}
            animate={{ opacity: 1, scale: 1, y: "-50%", x: "-50%" }}
            exit={{ opacity: 0, scale: 0.95, y: "-47%", x: "-50%" }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className={`fixed left-1/2 top-1/2 z-[10000] flex h-[80vh] w-[92vw] max-w-md flex-col rounded-2xl border p-5 shadow-2xl sm:p-7 ${
              isLight
                ? "border-black/10 bg-[#f8f7f3] text-[#111214]"
                : "border-border bg-surface text-white backdrop-blur-xl"
            }`}
          >
            {/* Header */}
            <div
              className={`flex items-center justify-between border-b pb-4 ${
                isLight ? "border-black/10" : "border-white/5"
              }`}
            >
              <div>
                <h3
                  id="year-selector-title"
                  className={`text-lg font-extrabold ${
                    isLight ? "tracking-tight text-[#111214]" : "text-gradient-white uppercase tracking-wider"
                  }`}
                >
                  Model Yılı Seçin
                </h3>
                <p className={`mt-1 text-xs ${isLight ? "text-black/50" : "text-white/50"}`}>
                  Aracınızın üretim yılını listeden seçin.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Yıl seçimini kapat"
                className={`flex h-9 w-9 items-center justify-center rounded-lg border transition ${
                  isLight
                    ? "border-black/10 bg-white text-black/55 hover:border-black/20 hover:text-black"
                    : "border-white/10 bg-white/5 text-white/60 hover:bg-white/10 hover:text-white"
                }`}
              >
                <XIcon className="h-4 w-4" />
              </button>
            </div>

            {/* Search Bar */}
            <div className="relative mt-5">
              <span
                className={`absolute left-4 top-1/2 -translate-y-1/2 ${
                  isLight ? "text-black/35" : "text-white/40"
                }`}
              >
                <SearchIcon className="h-4 w-4" />
              </span>
              <input
                type="text"
                inputMode="numeric"
                maxLength={4}
                value={search}
                onChange={(e) => setSearch(e.target.value.replace(/\D/g, ""))}
                placeholder="Yıl ara… (Örn: 2022, 2015)"
                aria-label="Model yılı ara"
                className={`min-h-12 w-full rounded-xl border py-3 pl-11 pr-4 text-sm font-medium transition-all focus:border-[#e3262e] focus:outline-none focus:ring-2 focus:ring-[#e3262e]/10 ${
                  isLight
                    ? "border-black/10 bg-white text-[#111214] placeholder:text-black/35"
                    : "border-border bg-black/40 text-white placeholder:text-white/30"
                }`}
              />
            </div>

            {/* Content Body */}
            <div className="flex-1 overflow-y-auto mt-6 pr-1 scrollbar-thin scrollbar-thumb-white/10">
              {filteredYears.length > 0 ? (
                <div className="grid grid-cols-4 gap-2.5 pb-6">
                  {filteredYears.map((year) => {
                    const isActive = selectedYear === year;
                    return (
                      <button
                        key={year}
                        type="button"
                        onClick={() => handleSelect(year)}
                        className={`flex h-11 items-center justify-center rounded-xl border text-sm font-semibold transition-all ${
                          isActive
                            ? isLight
                              ? "border-[#e3262e] bg-red-50 text-[#111214]"
                              : "border-[var(--brand-red)] bg-[var(--brand-red)]/10 text-white shadow-[0_0_10px_rgba(237,27,36,0.15)]"
                            : isLight
                              ? "border-black/10 bg-white text-black/65 hover:border-black/25 hover:text-black"
                              : "border-white/5 bg-white/[0.01] text-white/70 hover:scale-[1.05] hover:border-white/10 hover:bg-white/[0.04]"
                        }`}
                      >
                        {year}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="py-12 text-center">
                  <p
                    className={`text-sm font-medium ${
                      isLight ? "text-black/45" : "text-white/40"
                    }`}
                  >
                    Aradığınız yıl bulunamadı.
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        </> 
      )}
    </AnimatePresence>
  );

  return mounted ? createPortal(modalContent, document.body) : null;
}
