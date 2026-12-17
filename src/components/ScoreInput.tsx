import { SCORE_RUBRIC } from '../data/team';

interface ScoreInputProps {
  label: string;
  description: string;
  value: number;
  onChange: (score: number) => void;
}

export function ScoreInput({
  label,
  description,
  value,
  onChange,
}: ScoreInputProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
      <div className="flex items-start justify-between gap-2 mb-3">
        <div>
          <p className="text-sm font-semibold text-slate-900">{label}</p>
          <p className="text-xs text-slate-500">{description}</p>
        </div>
        <span className="inline-flex items-center rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-slate-700 ring-1 ring-inset ring-slate-200">
          {value}/5 · {SCORE_RUBRIC[value]}
        </span>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {[1, 2, 3, 4, 5].map((score) => {
          const active = value === score;
          const colorClass = active
            ? score >= 4
              ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
              : score === 3
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                : 'bg-amber-600 text-white border-amber-600 shadow-xs'
            : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50';

          return (
            <button
              key={score}
              type="button"
              onClick={() => onChange(score)}
              className={`py-2 rounded-lg border text-sm font-semibold transition cursor-pointer ${colorClass}`}
            >
              {score}
            </button>
          );
        })}
      </div>
    </div>
  );
}
