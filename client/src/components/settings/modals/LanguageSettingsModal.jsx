import { useEffect, useRef, useState } from "react";
import { Check, Close, Globe, Search } from "../../../icons/lucide.js";
import { useI18n } from "../../../utils/i18n.js";

const LANGUAGE_FLAGS = {
  en: "🇺🇸",
  fa: "🇮🇷",
  ar: "🇸🇦",
  ru: "🇷🇺",
  es: "🇪🇸",
  de: "🇩🇪",
  fr: "🇫🇷",
  tr: "🇹🇷",
  zh: "🇨🇳",
};

export default function LanguageSettingsModal({ open, onClose }) {
  const { lang, setLanguage, languages, t } = useI18n();
  const [query, setQuery] = useState("");
  const [visible, setVisible] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [focusedIdx, setFocusedIdx] = useState(-1);
  const searchRef = useRef(null);

  useEffect(() => {
    if (open) {
      setMounted(true);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setVisible(true));
      });
      setQuery("");
      setFocusedIdx(-1);
      const t = setTimeout(() => searchRef.current?.focus(), 150);
      return () => clearTimeout(t);
    } else {
      setVisible(false);
      const timer = setTimeout(() => setMounted(false), 350);
      return () => clearTimeout(timer);
    }
  }, [open]);

  const filtered = languages.filter((item) => {
    const q = query.toLowerCase().trim();
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.nativeName.toLowerCase().includes(q) ||
      item.code.includes(q)
    );
  });

  const handleSelect = (code) => {
    setLanguage(code);
    setTimeout(() => onClose?.(), 180);
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setFocusedIdx((prev) => Math.min(prev + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setFocusedIdx((prev) => Math.max(prev - 1, -1));
    } else if (e.key === "Enter" && focusedIdx >= 0 && filtered[focusedIdx]) {
      handleSelect(filtered[focusedIdx].code);
    } else if (e.key === "Escape") {
      onClose?.();
    }
  };

  if (!mounted) return null;

  return (
    <div
      className="fixed inset-0 z-[200] flex flex-col"
      style={{ isolation: "isolate" }}
      onKeyDown={handleKeyDown}
      aria-modal="true"
      role="dialog"
      aria-label={t("language", "Language")}
    >
      {/* Backdrop */}
      <div
        onClick={() => onClose?.()}
        className="absolute inset-0 transition-opacity duration-300"
        style={{
          background: "rgba(0,0,0,0.55)",
          backdropFilter: visible ? "blur(6px)" : "none",
          opacity: visible ? 1 : 0,
        }}
      />

      {/* Mobile: bottom sheet anchored to bottom of screen */}
      <div className="relative z-10 mt-auto sm:hidden">
        <div
          className="rounded-t-3xl bg-white dark:bg-slate-900 border-t border-x border-slate-200/80 dark:border-white/10 shadow-2xl flex flex-col overflow-hidden"
          style={{
            maxHeight: "88dvh",
            transform: visible ? "translateY(0)" : "translateY(100%)",
            opacity: visible ? 1 : 0,
            transition: "transform 0.35s cubic-bezier(0.32,0.72,0,1), opacity 0.25s ease",
          }}
        >
          <ModalContent
            searchRef={searchRef}
            query={query}
            setQuery={setQuery}
            setFocusedIdx={setFocusedIdx}
            filtered={filtered}
            focusedIdx={focusedIdx}
            lang={lang}
            handleSelect={handleSelect}
            onClose={onClose}
            t={t}
            mobile
          />
        </div>
      </div>

      {/* Desktop: centered card */}
      <div
        className="hidden sm:flex absolute inset-0 items-center justify-center p-4"
        onClick={(e) => { if (e.target === e.currentTarget) onClose?.(); }}
      >
        <div
          className="w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10 shadow-2xl flex flex-col overflow-hidden"
          style={{
            maxHeight: "70vh",
            transform: visible ? "scale(1) translateY(0)" : "scale(0.94) translateY(12px)",
            opacity: visible ? 1 : 0,
            transition: "transform 0.3s cubic-bezier(0.34,1.56,0.64,1), opacity 0.25s ease",
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <ModalContent
            searchRef={searchRef}
            query={query}
            setQuery={setQuery}
            setFocusedIdx={setFocusedIdx}
            filtered={filtered}
            focusedIdx={focusedIdx}
            lang={lang}
            handleSelect={handleSelect}
            onClose={onClose}
            t={t}
            mobile={false}
          />
        </div>
      </div>
    </div>
  );
}

function ModalContent({
  searchRef,
  query,
  setQuery,
  setFocusedIdx,
  filtered,
  focusedIdx,
  lang,
  handleSelect,
  onClose,
  t,
  mobile,
}) {
  return (
    <>
      {/* Mobile drag pill */}
      {mobile && (
        <div className="flex justify-center pt-3 pb-1 shrink-0">
          <div className="h-1 w-10 rounded-full bg-slate-300 dark:bg-slate-600" />
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-100 dark:border-white/8 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-100 dark:bg-sky-500/15 shrink-0">
            <Globe size={18} className="text-sky-500" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 leading-tight">
              {t("language", "Language")}
            </h3>
            <p className="text-[11px] text-slate-400 dark:text-slate-500 leading-tight">
              {filtered.length} {filtered.length === 1 ? "language" : "languages"}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onClose?.()}
          className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-600 dark:hover:text-slate-200 transition-colors shrink-0"
          aria-label="Close"
        >
          <Close size={16} />
        </button>
      </div>

      {/* Search */}
      <div className="px-4 pt-3 pb-2 shrink-0">
        <div className="relative">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
          />
          <input
            ref={searchRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setFocusedIdx(-1);
            }}
            placeholder="Search languages..."
            className="w-full rounded-xl bg-slate-100 dark:bg-slate-800 pl-9 pr-8 py-2 text-sm text-slate-700 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:ring-2 focus:ring-sky-400/50 transition-all border-transparent border"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                searchRef.current?.focus();
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
              aria-label="Clear search"
            >
              <Close size={13} />
            </button>
          )}
        </div>
      </div>

      {/* List */}
      <div
        className="flex-1 overflow-y-auto overscroll-contain py-1"
        style={{ scrollbarWidth: "none" }}
      >
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-12 text-slate-400">
            <span className="text-3xl select-none">🔍</span>
            <span className="text-sm">No results for &quot;{query}&quot;</span>
          </div>
        ) : (
          filtered.map((item, idx) => {
            const isSelected = item.code === lang;
            const isFocused = idx === focusedIdx;
            const flag = LANGUAGE_FLAGS[item.code] || "🌐";
            return (
              <LanguageRow
                key={item.code}
                item={item}
                flag={flag}
                isSelected={isSelected}
                isFocused={isFocused}
                onSelect={() => handleSelect(item.code)}
                onHover={() => setFocusedIdx(idx)}
              />
            );
          })
        )}
      </div>

      {/* Mobile safe-area */}
      {mobile && (
        <div
          className="shrink-0"
          style={{ height: "env(safe-area-inset-bottom, 0px)" }}
        />
      )}
    </>
  );
}

function LanguageRow({ item, flag, isSelected, isFocused, onSelect, onHover }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      onMouseEnter={onHover}
      aria-pressed={isSelected}
      className={[
        "group flex w-full items-center gap-3 px-4 py-3 text-left transition-colors duration-150 cursor-pointer",
        isSelected
          ? "bg-sky-50 dark:bg-sky-500/10"
          : isFocused
            ? "bg-slate-50 dark:bg-slate-800/60"
            : "hover:bg-slate-50 dark:hover:bg-slate-800/40",
      ].join(" ")}
    >
      {/* Flag bubble */}
      <span
        className={[
          "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-2xl transition-transform duration-200",
          isSelected
            ? "bg-sky-100 dark:bg-sky-500/20"
            : "bg-slate-100 dark:bg-slate-800 group-hover:scale-105",
        ].join(" ")}
        style={{ transform: isSelected ? "scale(1.08)" : undefined }}
        aria-hidden="true"
      >
        {flag}
      </span>

      {/* Text */}
      <div className="min-w-0 flex-1">
        <div
          className={[
            "text-sm font-semibold truncate leading-snug",
            isSelected ? "text-sky-600 dark:text-sky-400" : "text-slate-800 dark:text-slate-100",
            item.dir === "rtl" ? "font-fa" : "",
          ].join(" ")}
          dir={item.dir}
        >
          {item.nativeName}
        </div>
        <div className="flex items-center gap-1.5 mt-0.5">
          <span className="text-xs text-slate-400 dark:text-slate-500 leading-none">
            {item.name}
          </span>
          {item.dir === "rtl" && (
            <span className="inline-flex items-center rounded px-1 py-0.5 text-[9px] font-bold uppercase tracking-wide bg-sky-100 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400 leading-none">
              RTL
            </span>
          )}
        </div>
      </div>

      {/* Check */}
      <div
        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-all duration-200"
        style={{
          background: isSelected ? "rgb(14 165 233)" : "transparent",
          transform: isSelected ? "scale(1)" : "scale(0.6)",
          opacity: isSelected ? 1 : 0,
        }}
        aria-hidden={!isSelected}
      >
        <Check size={12} className="text-white" strokeWidth={3} />
      </div>
    </button>
  );
}
