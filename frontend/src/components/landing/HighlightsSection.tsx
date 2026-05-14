'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles, Newspaper, Calendar, Star, ArrowRight,
  Clock, X, LayoutGrid, List, ChevronDown, ChevronUp,
  ChevronLeft, ChevronRight, Pause, Play,
} from 'lucide-react';
import { Highlight } from '@/types/highlight.types';
import { highlightService } from '@/features/highlights/services/highlightService';
import { formatRelative } from '@/lib/formatters';

const CATEGORY_META: Record<string, {
  label: string; color: string; bg: string; border: string; Icon: React.ElementType;
}> = {
  highlight: { label: 'Highlight', color: '#7C3AED', bg: '#F5F3FF', border: '#DDD6FE', Icon: Sparkles },
  news:      { label: 'News',      color: '#0369A1', bg: '#F0F9FF', border: '#BAE6FD', Icon: Newspaper },
  event:     { label: 'Event',     color: '#B45309', bg: '#FFFBEB', border: '#FDE68A', Icon: Calendar },
};
const CATEGORIES_LIST = Object.keys(CATEGORY_META);
const LIMIT           = 6;
const SLIDE_INTERVAL  = 5000; // ms

/* ─── Read More Modal ─────────────────────────────────────────────────── */
function ReadMoreModal({ item, onClose }: { item: Highlight; onClose: () => void }) {
  const meta = CATEGORY_META[item.category] ?? CATEGORY_META.highlight;
  const Icon = meta.Icon;

  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.72)', backdropFilter: 'blur(6px)' }}
      onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 20 }}
        transition={{ duration: 0.2 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl max-h-[90vh] flex flex-col"
        style={{ backgroundColor: '#FFFFFF' }}
      >
        <div className="h-1.5 flex-shrink-0" style={{ backgroundColor: item.color }} />

        <div className="flex items-start justify-between gap-4 px-8 pt-7 pb-5 flex-shrink-0"
          style={{ borderBottom: '1px solid #F1F5F9' }}>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-3 flex-wrap">
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border"
                style={{ backgroundColor: meta.bg, borderColor: meta.border }}>
                <Icon size={12} style={{ color: meta.color }} />
                <span className="text-xs font-bold uppercase tracking-wide" style={{ color: meta.color }}>
                  {meta.label}
                </span>
              </div>
              {item.is_featured && (
                <span className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-yellow-50 text-yellow-700 border border-yellow-200 font-semibold">
                  <Star size={10} fill="currentColor" /> Featured
                </span>
              )}
            </div>
            <h2 className="text-xl font-black leading-snug" style={{ color: '#0F172A' }}>{item.title}</h2>
            <div className="flex items-center gap-2 mt-2 text-xs flex-wrap" style={{ color: '#94A3B8' }}>
              <Clock size={11} />
              <span>{formatRelative(item.published_at || item.created_at)}</span>
              {item.author && <><span>·</span><span>By {item.author.full_name}</span></>}
            </div>
          </div>
          <button onClick={onClose}
            className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors hover:bg-slate-100"
            style={{ color: '#64748B' }}>
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-8 py-6 space-y-4">
          <p className="text-base leading-relaxed font-medium" style={{ color: '#475569' }}>
            {item.description}
          </p>
          {item.content && (
            <>
              <div className="h-px" style={{ backgroundColor: '#F1F5F9' }} />
              <p className="text-sm leading-relaxed whitespace-pre-line" style={{ color: '#64748B' }}>
                {item.content}
              </p>
            </>
          )}
        </div>

        <div className="px-8 py-5 flex-shrink-0" style={{ borderTop: '1px solid #F1F5F9' }}>
          <button onClick={onClose}
            className="w-full py-3 rounded-xl font-bold text-sm transition-all hover:-translate-y-0.5"
            style={{ backgroundColor: item.color, color: '#FFFFFF', boxShadow: `0 4px 16px ${item.color}40` }}>
            Close
          </button>
        </div>
      </motion.div>
    </div>
  );
}

/* ─── Featured Slideshow ──────────────────────────────────────────────── */
function FeaturedSlideshow({ items, onRead }: { items: Highlight[]; onRead: (item: Highlight) => void }) {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused]   = useState(false);
  const [dir, setDir]         = useState(1); // 1 = forward, -1 = backward
  const timerRef              = useRef<ReturnType<typeof setInterval> | null>(null);

  const go = useCallback((idx: number, direction: number) => {
    setDir(direction);
    setCurrent(idx);
  }, []);

  const prev = () => go((current - 1 + items.length) % items.length, -1);
  const next = useCallback(() => go((current + 1) % items.length, 1), [current, items.length, go]);

  // Auto-advance
  useEffect(() => {
    if (paused || items.length <= 1) return;
    timerRef.current = setInterval(() => next(), SLIDE_INTERVAL);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [paused, next, items.length]);

  if (items.length === 0) return null;

  const item = items[current];
  const meta = CATEGORY_META[item.category] ?? CATEGORY_META.highlight;
  const Icon = meta.Icon;

  const variants = {
    enter: (d: number) => ({ opacity: 0, x: d > 0 ? 60 : -60 }),
    center: { opacity: 1, x: 0 },
    exit:  (d: number) => ({ opacity: 0, x: d > 0 ? -60 : 60 }),
  };

  return (
    <div className="relative rounded-3xl overflow-hidden border mb-12"
      style={{ background: 'linear-gradient(135deg, #0A1628 0%, #0F2044 55%, #0A1628 100%)', borderColor: 'rgba(124,58,237,0.25)', minHeight: '280px' }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}>

      {/* Progress bar */}
      {items.length > 1 && !paused && (
        <div className="absolute top-0 left-0 right-0 h-0.5 z-20" style={{ backgroundColor: 'rgba(255,255,255,0.08)' }}>
          <motion.div
            key={current}
            className="h-full"
            style={{ backgroundColor: item.color }}
            initial={{ width: '0%' }}
            animate={{ width: '100%' }}
            transition={{ duration: SLIDE_INTERVAL / 1000, ease: 'linear' }}
          />
        </div>
      )}

      {/* Slide content */}
      <AnimatePresence custom={dir} mode="wait">
        <motion.div
          key={item.id}
          custom={dir}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="relative p-8 lg:p-10 cursor-pointer"
          onClick={() => onRead(item)}
        >
          {/* Glow */}
          <div className="absolute inset-0 pointer-events-none"
            style={{ background: `radial-gradient(ellipse at 20% 60%, ${item.color}18 0%, transparent 55%)` }} />

          <div className="relative flex flex-col lg:flex-row lg:items-center gap-8">
            <div className="flex-1 min-w-0">
              {/* Badges */}
              <div className="flex items-center gap-3 mb-5 flex-wrap">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border"
                  style={{ backgroundColor: meta.bg + '18', borderColor: meta.color + '45' }}>
                  <Icon size={13} style={{ color: meta.color }} />
                  <span className="text-xs font-bold uppercase tracking-wide" style={{ color: meta.color }}>
                    {meta.label}
                  </span>
                </div>
                <span className="flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-semibold"
                  style={{ backgroundColor: 'rgba(250,204,21,0.12)', color: '#FCD34D', border: '1px solid rgba(250,204,21,0.22)' }}>
                  <Star size={11} fill="currentColor" /> Featured
                </span>
                {items.length > 1 && (
                  <span className="text-xs px-2.5 py-1 rounded-full font-semibold ml-auto"
                    style={{ backgroundColor: 'rgba(255,255,255,0.08)', color: '#94A3B8' }}>
                    {current + 1} / {items.length}
                  </span>
                )}
              </div>

              {/* Title */}
              <h3 className="text-2xl lg:text-3xl font-black text-white leading-tight mb-3 line-clamp-2">
                {item.title}
              </h3>

              {/* Description */}
              <p className="text-sm leading-relaxed mb-6 max-w-2xl line-clamp-2" style={{ color: '#94A3B8' }}>
                {item.description}
              </p>

              {/* Footer row */}
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-2 text-xs" style={{ color: '#475569' }}>
                  <Clock size={12} />
                  <span>{formatRelative(item.published_at || item.created_at)}</span>
                  {item.author && (
                    <><span style={{ color: '#1E3A5F' }}>·</span><span>By {item.author.full_name}</span></>
                  )}
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); onRead(item); }}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all hover:-translate-y-0.5 flex-shrink-0"
                  style={{ backgroundColor: item.color, color: '#FFFFFF', boxShadow: `0 4px 20px ${item.color}55` }}>
                  Read Full Article <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Controls — only when multiple slides */}
      {items.length > 1 && (
        <>
          {/* Prev / Next arrows */}
          <button onClick={(e) => { e.stopPropagation(); prev(); }}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full flex items-center justify-center transition-all hover:scale-110"
            style={{ backgroundColor: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)', color: '#FFFFFF' }}>
            <ChevronLeft size={18} />
          </button>
          <button onClick={(e) => { e.stopPropagation(); next(); }}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full flex items-center justify-center transition-all hover:scale-110"
            style={{ backgroundColor: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)', color: '#FFFFFF' }}>
            <ChevronRight size={18} />
          </button>

          {/* Bottom controls: dots + pause */}
          <div className="absolute bottom-4 left-0 right-0 z-20 flex items-center justify-center gap-3">
            {/* Dot indicators */}
            <div className="flex items-center gap-2">
              {items.map((_, i) => (
                <button key={i}
                  onClick={(e) => { e.stopPropagation(); go(i, i > current ? 1 : -1); }}
                  className="rounded-full transition-all duration-300"
                  style={{
                    width: i === current ? '24px' : '8px',
                    height: '8px',
                    backgroundColor: i === current ? items[i].color : 'rgba(255,255,255,0.25)',
                  }} />
              ))}
            </div>

            {/* Pause / Play */}
            <button
              onClick={(e) => { e.stopPropagation(); setPaused((p) => !p); }}
              className="w-7 h-7 rounded-full flex items-center justify-center transition-all hover:scale-110"
              style={{ backgroundColor: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)', color: '#FFFFFF' }}>
              {paused ? <Play size={12} fill="white" /> : <Pause size={12} />}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

/* ─── Grid Card ───────────────────────────────────────────────────────── */
function GridCard({ item, onRead }: { item: Highlight; onRead: () => void }) {
  const meta = CATEGORY_META[item.category] ?? CATEGORY_META.highlight;
  const Icon = meta.Icon;
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="group rounded-2xl border overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1"
      style={{ backgroundColor: '#FFFFFF', borderColor: '#E2E8F0', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}
      onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = '0 16px 40px rgba(0,0,0,0.09)'; (e.currentTarget as HTMLElement).style.borderColor = meta.border; }}
      onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = '0 1px 4px rgba(0,0,0,0.04)'; (e.currentTarget as HTMLElement).style.borderColor = '#E2E8F0'; }}
    >
      <div className="h-1 flex-shrink-0" style={{ backgroundColor: item.color }} />
      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border"
            style={{ backgroundColor: meta.bg, borderColor: meta.border }}>
            <Icon size={11} style={{ color: meta.color }} />
            <span className="text-xs font-bold uppercase tracking-wide" style={{ color: meta.color }}>
              {meta.label}
            </span>
          </div>
          {item.is_featured && <Star size={13} style={{ color: '#F59E0B' }} fill="#F59E0B" />}
        </div>
        <h3 className="font-black text-sm leading-snug mb-1.5 line-clamp-2" style={{ color: '#0F172A' }}>
          {item.title}
        </h3>
        <p className="text-xs leading-relaxed line-clamp-3 flex-1" style={{ color: '#64748B' }}>
          {item.description}
        </p>
        <div className="flex items-center justify-between mt-4 pt-3 border-t" style={{ borderColor: '#F8FAFC' }}>
          <span className="flex items-center gap-1 text-xs" style={{ color: '#94A3B8' }}>
            <Clock size={10} /> {formatRelative(item.published_at || item.created_at)}
          </span>
          <button onClick={onRead}
            className="flex items-center gap-1 text-xs font-bold px-2.5 py-1.5 rounded-lg transition-all hover:-translate-y-0.5"
            style={{ backgroundColor: item.color + '12', color: item.color, border: `1px solid ${item.color}25` }}>
            Read More <ArrowRight size={10} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

/* ─── List Row ────────────────────────────────────────────────────────── */
function ListRow({ item, onRead }: { item: Highlight; onRead: () => void }) {
  const meta = CATEGORY_META[item.category] ?? CATEGORY_META.highlight;
  const Icon = meta.Icon;
  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }} whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      className="group flex items-start gap-4 p-4 rounded-2xl border transition-all duration-200 hover:shadow-md"
      style={{ backgroundColor: '#FFFFFF', borderColor: '#E2E8F0' }}
      onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = meta.border; }}
      onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = '#E2E8F0'; }}
    >
      {/* Left accent */}
      <div className="w-1 self-stretch rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />

      {/* Icon */}
      <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
        style={{ backgroundColor: meta.bg, border: `1px solid ${meta.border}` }}>
        <Icon size={15} style={{ color: meta.color }} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          <span className="text-xs font-bold uppercase tracking-wide" style={{ color: meta.color }}>
            {meta.label}
          </span>
          {item.is_featured && (
            <span className="flex items-center gap-0.5 text-xs px-1.5 py-0.5 rounded-full bg-yellow-50 text-yellow-700 border border-yellow-200 font-semibold">
              <Star size={9} fill="currentColor" /> Featured
            </span>
          )}
          <span className="flex items-center gap-1 text-xs ml-auto" style={{ color: '#94A3B8' }}>
            <Clock size={10} /> {formatRelative(item.published_at || item.created_at)}
          </span>
        </div>
        <p className="font-bold text-sm leading-snug mb-1" style={{ color: '#0F172A' }}>{item.title}</p>
        <p className="text-xs leading-relaxed line-clamp-2" style={{ color: '#64748B' }}>{item.description}</p>
      </div>

      {/* Read more */}
      <button onClick={onRead}
        className="flex items-center gap-1 text-xs font-bold px-3 py-2 rounded-xl flex-shrink-0 transition-all hover:-translate-y-0.5 self-center"
        style={{ backgroundColor: item.color + '12', color: item.color, border: `1px solid ${item.color}25` }}>
        Read More <ArrowRight size={11} />
      </button>
    </motion.div>
  );
}

/* ─── Main Section ────────────────────────────────────────────────────── */
export function HighlightsSection() {
  const [items, setItems]       = useState<Highlight[]>([]);
  const [loading, setLoading]   = useState(true);
  const [filter, setFilter]     = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showAll, setShowAll]   = useState(false);
  const [active, setActive]     = useState<Highlight | null>(null);

  useEffect(() => {
    highlightService.getPublished()
      .then(setItems)
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  const featured   = items.filter((i) => i.is_featured);
  const nonFeatured = items.filter((i) => !i.is_featured);
  const categories  = ['all', ...Array.from(new Set(items.map((i) => i.category)))] as string[];
  const filtered    = filter === 'all' ? nonFeatured : nonFeatured.filter((i) => i.category === filter);
  const visible     = showAll ? filtered : filtered.slice(0, LIMIT);
  const hasMore     = filtered.length > LIMIT;

  const catCounts: Record<string, number> = {
    all: nonFeatured.length,
    ...Object.fromEntries(CATEGORIES_LIST.map((c) => [c, nonFeatured.filter((i) => i.category === c).length])),
  };

  return (
    <>
      <section id="highlights" className="py-24 relative overflow-hidden" style={{ backgroundColor: '#FAFBFF' }}>

        {/* Top divider */}
        <div className="absolute top-0 left-0 right-0 h-px"
          style={{ background: 'linear-gradient(90deg, transparent, #E2E8F0, transparent)' }} />
        {/* BG glow */}
        <div className="absolute -top-32 -right-32 w-[500px] h-[500px] rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.05) 0%, transparent 65%)' }} />
        <div className="absolute -bottom-32 -left-32 w-[400px] h-[400px] rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(3,105,161,0.04) 0%, transparent 65%)' }} />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* ── Section header ── */}
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} className="mb-12">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-px w-8" style={{ backgroundColor: '#7C3AED' }} />
              <span className="text-xs font-bold tracking-[0.2em] uppercase" style={{ color: '#7C3AED' }}>
                News & Highlights
              </span>
            </div>
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black leading-tight" style={{ color: '#0F172A' }}>
                Latest <span style={{ color: '#7C3AED' }}>Updates</span>
              </h2>
              <p className="text-sm max-w-md leading-relaxed" style={{ color: '#64748B' }}>
                Stay informed with the latest news, events, and highlights from the MDRRMO of Santo Domingo, Nueva Ecija.
              </p>
            </div>
          </motion.div>

          {/* ── Featured slideshow ── */}
          {!loading && featured.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}>
              <FeaturedSlideshow items={featured} onRead={setActive} />
            </motion.div>
          )}

          {/* ── Two-column body ── */}
          <div className="flex flex-col lg:flex-row gap-8">

            {/* ── LEFT: Filter sidebar ── */}
            <div className="lg:w-56 xl:w-64 flex-shrink-0">
              <div className="sticky top-24 space-y-2">
                <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#94A3B8' }}>
                  Filter by Type
                </p>
                {categories.map((cat) => {
                  const meta = cat === 'all' ? null : CATEGORY_META[cat];
                  const Icon = meta?.Icon;
                  const isActive = filter === cat;
                  const count = catCounts[cat] ?? 0;
                  return (
                    <button key={cat} onClick={() => { setFilter(cat); setShowAll(false); }}
                      className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border text-sm font-semibold transition-all text-left"
                      style={{
                        backgroundColor: isActive ? (meta?.color ?? '#0F172A') : '#FFFFFF',
                        borderColor: isActive ? (meta?.color ?? '#0F172A') : '#E2E8F0',
                        color: isActive ? '#FFFFFF' : '#374151',
                        boxShadow: isActive ? `0 4px 16px ${meta?.color ?? '#0F172A'}30` : 'none',
                      }}>
                      {Icon
                        ? <Icon size={15} style={{ color: isActive ? '#FFFFFF' : meta?.color }} />
                        : <span className="w-3.5 h-3.5 rounded-full border-2 flex-shrink-0"
                            style={{ borderColor: isActive ? '#FFFFFF' : '#CBD5E1' }} />
                      }
                      <span className="flex-1">{cat === 'all' ? 'All Updates' : meta?.label ?? cat}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full font-bold"
                        style={{
                          backgroundColor: isActive ? 'rgba(255,255,255,0.2)' : '#F1F5F9',
                          color: isActive ? '#FFFFFF' : '#64748B',
                        }}>
                        {count}
                      </span>
                    </button>
                  );
                })}

                {/* Divider */}
                <div className="pt-4 mt-2 border-t" style={{ borderColor: '#F1F5F9' }}>
                  <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#94A3B8' }}>
                    View
                  </p>
                  <div className="flex gap-2">
                    <button onClick={() => setViewMode('grid')}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl border text-xs font-semibold transition-all"
                      style={{
                        backgroundColor: viewMode === 'grid' ? '#0F172A' : '#FFFFFF',
                        borderColor: viewMode === 'grid' ? '#0F172A' : '#E2E8F0',
                        color: viewMode === 'grid' ? '#FFFFFF' : '#64748B',
                      }}>
                      <LayoutGrid size={13} /> Grid
                    </button>
                    <button onClick={() => setViewMode('list')}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl border text-xs font-semibold transition-all"
                      style={{
                        backgroundColor: viewMode === 'list' ? '#0F172A' : '#FFFFFF',
                        borderColor: viewMode === 'list' ? '#0F172A' : '#E2E8F0',
                        color: viewMode === 'list' ? '#FFFFFF' : '#64748B',
                      }}>
                      <List size={13} /> List
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* ── RIGHT: Content ── */}
            <div className="flex-1 min-w-0">

              {/* Toolbar row */}
              <div className="flex items-center justify-between mb-5">
                <p className="text-sm font-semibold" style={{ color: '#64748B' }}>
                  <span className="font-black" style={{ color: '#0F172A' }}>{filtered.length}</span>
                  {' '}item{filtered.length !== 1 ? 's' : ''}
                  {filter !== 'all' && (
                    <span> in <span style={{ color: CATEGORY_META[filter]?.color }}>{CATEGORY_META[filter]?.label}</span></span>
                  )}
                </p>
                {/* Mobile view toggle */}
                <div className="flex gap-1.5 lg:hidden">
                  <button onClick={() => setViewMode('grid')}
                    className="p-2 rounded-lg border transition-all"
                    style={{ backgroundColor: viewMode === 'grid' ? '#0F172A' : '#FFFFFF', borderColor: viewMode === 'grid' ? '#0F172A' : '#E2E8F0', color: viewMode === 'grid' ? '#FFFFFF' : '#64748B' }}>
                    <LayoutGrid size={14} />
                  </button>
                  <button onClick={() => setViewMode('list')}
                    className="p-2 rounded-lg border transition-all"
                    style={{ backgroundColor: viewMode === 'list' ? '#0F172A' : '#FFFFFF', borderColor: viewMode === 'list' ? '#0F172A' : '#E2E8F0', color: viewMode === 'list' ? '#FFFFFF' : '#64748B' }}>
                    <List size={14} />
                  </button>
                </div>
              </div>

              {/* Items */}
              {loading ? (
                <div className={viewMode === 'grid'
                  ? 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5'
                  : 'space-y-3'}>
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className={`rounded-2xl animate-pulse ${viewMode === 'grid' ? 'h-52' : 'h-24'}`}
                      style={{ backgroundColor: '#F1F5F9' }} />
                  ))}
                </div>
              ) : filtered.length === 0 ? (
                <div className="rounded-2xl border p-16 text-center" style={{ backgroundColor: '#FFFFFF', borderColor: '#E2E8F0' }}>
                  <Sparkles size={36} className="mx-auto mb-3" style={{ color: '#E2E8F0' }} />
                  <p className="font-semibold" style={{ color: '#94A3B8' }}>No items in this category yet</p>
                </div>
              ) : (
                <>
                  <AnimatePresence mode="wait">
                    <motion.div key={`${filter}-${viewMode}`}
                      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }} transition={{ duration: 0.18 }}
                      className={viewMode === 'grid'
                        ? 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5'
                        : 'space-y-3'}>
                      {visible.map((item) =>
                        viewMode === 'grid'
                          ? <GridCard key={item.id} item={item} onRead={() => setActive(item)} />
                          : <ListRow key={item.id} item={item} onRead={() => setActive(item)} />
                      )}
                    </motion.div>
                  </AnimatePresence>

                  {/* View All / Show Less */}
                  {hasMore && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                      className="mt-8 flex flex-col items-center gap-3">
                      {!showAll && (
                        <p className="text-xs" style={{ color: '#94A3B8' }}>
                          Showing {visible.length} of {filtered.length} items
                        </p>
                      )}
                      <button onClick={() => setShowAll((v) => !v)}
                        className="flex items-center gap-2 px-8 py-3 rounded-2xl border font-bold text-sm transition-all hover:-translate-y-0.5"
                        style={{
                          backgroundColor: showAll ? '#F8FAFC' : '#0F172A',
                          borderColor: showAll ? '#E2E8F0' : '#0F172A',
                          color: showAll ? '#64748B' : '#FFFFFF',
                          boxShadow: showAll ? 'none' : '0 4px 16px rgba(15,23,42,0.2)',
                        }}>
                        {showAll
                          ? <><ChevronUp size={15} /> Show Less</>
                          : <><ChevronDown size={15} /> View All {filtered.length} News & Highlights</>
                        }
                      </button>
                    </motion.div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      <AnimatePresence>
        {active && <ReadMoreModal item={active} onClose={() => setActive(null)} />}
      </AnimatePresence>
    </>
  );
}
