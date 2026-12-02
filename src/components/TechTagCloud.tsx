import { X } from 'lucide-react';
import { TechTagSummary } from '../utils/portfolio';

interface TechTagCloudProps {
  tags: TechTagSummary[];
  selectedTag: string | null;
  onSelectTag: (tag: string | null) => void;
}

export function TechTagCloud({ tags, selectedTag, onSelectTag }: TechTagCloudProps) {
  if (tags.length === 0) return null;

  return (
    <div
      data-testid="tech-tag-cloud"
      className="mt-7 border-y border-white/10 py-4 sm:py-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <p className="text-xs font-medium text-slate-400">
          Filter by Technology
        </p>

        {selectedTag && (
          <button
            type="button"
            onClick={() => onSelectTag(null)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-400 hover:text-blue-300 transition-colors whitespace-nowrap shrink-0 min-h-[32px]"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear {selectedTag}</span>
          </button>
        )}
      </div>

      <div
        role="group"
        aria-label="Filter projects by technology"
        className="flex flex-wrap items-center gap-x-2 gap-y-2"
      >
        <button
          type="button"
          onClick={() => onSelectTag(null)}
          aria-pressed={selectedTag === null}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-200 whitespace-nowrap shrink-0 min-h-[36px] ${
            selectedTag === null
              ? 'bg-[#2563EB] text-white shadow-[0_0_20px_-6px_rgba(37,99,235,0.65)]'
              : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
          }`}
        >
          All Technologies
        </button>

        {tags.map((item) => {
          const isActive =
            selectedTag !== null &&
            selectedTag.toLowerCase() === item.tag.toLowerCase();

          const scaleClass =
            item.weight === 'primary'
              ? 'text-sm font-semibold'
              : item.weight === 'secondary'
                ? 'text-[13px] font-medium'
                : 'text-xs font-medium';

          return (
            <button
              key={item.tag}
              type="button"
              onClick={() => onSelectTag(isActive ? null : item.tag)}
              aria-pressed={isActive}
              className={`inline-flex items-baseline gap-1.5 rounded-lg px-3 py-1.5 transition-all duration-200 whitespace-nowrap shrink-0 min-h-[36px] ${scaleClass} ${
                isActive
                  ? 'bg-[#2563EB] text-white shadow-[0_0_20px_-6px_rgba(37,99,235,0.65)]'
                  : item.weight === 'primary'
                    ? 'text-slate-100 hover:text-blue-300 hover:bg-white/[0.06]'
                    : item.weight === 'secondary'
                      ? 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.06]'
              }`}
            >
              <span>{item.tag}</span>
              <span
                className={`font-mono text-[11px] tabular-nums ${
                  isActive ? 'text-blue-100' : 'text-slate-500'
                }`}
              >
                {item.count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
