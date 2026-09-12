import { Link } from 'react-router-dom';
import type { FoodCostSummary } from '../../types/dashboard';
import { cn } from '../../utils/cn';
import { formatCurrency, formatPercent } from '../../utils/format';
import { Badge, type BadgeTone } from '../ui/Badge';
import { ProgressBar, type ProgressTone } from '../ui/ProgressBar';
import { Skeleton } from '../ui/Skeleton';
import { TrendPct } from '../ui/TrendPct';

const STATUS: Record<FoodCostSummary['status'], { label: string; badge: BadgeTone; bar: ProgressTone }> = {
  healthy: { label: 'Healthy', badge: 'success', bar: 'success' },
  watch: { label: 'Watch', badge: 'warning', bar: 'warning' },
  high: { label: 'Above target', badge: 'danger', bar: 'danger' },
};

export function FoodCostCard({ foodCost }: { foodCost: FoodCostSummary }) {
  const status = STATUS[foodCost.status];
  // Scale the bar so the target line sits comfortably inside the track.
  const scaleMax = Math.max(foodCost.targetPct * 1.4, foodCost.foodCostPct * 1.1);
  const targetPosition = (foodCost.targetPct / scaleMax) * 100;

  return (
    <div>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-wide text-ink-muted">Food cost</p>
          <p className="tnum mt-0.5 text-xl font-semibold text-ink">{formatPercent(foodCost.foodCostPct)}</p>
        </div>
        <div className="text-right">
          <Badge tone={status.badge}>{status.label}</Badge>
          <p className="mt-1.5 text-[11px] text-ink-muted">Target {formatPercent(foodCost.targetPct, 0)}</p>
        </div>
      </div>

      <div className="relative mt-3">
        <ProgressBar
          ratio={foodCost.foodCostPct / scaleMax}
          tone={status.bar}
          height="h-2"
          label="Food cost against target"
        />
        <span
          className="absolute -top-1 h-4 w-px bg-ink-muted"
          style={{ left: `${targetPosition}%` }}
          aria-hidden
        />
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
        <div className="rounded-md border border-line bg-sunken/60 p-2.5">
          <dt className="text-ink-secondary">Ingredient cost</dt>
          <dd className="tnum mt-0.5 font-semibold text-ink">{formatCurrency(foodCost.ingredientCost)}</dd>
        </div>
        <div className="rounded-md border border-line bg-sunken/60 p-2.5">
          <dt className="text-ink-secondary">Recipe cost change</dt>
          <dd className="mt-0.5 flex items-center gap-1.5">
            <TrendPct value={foodCost.recipeCostChangePct} lowerIsBetter className="font-semibold" />
            <span className="text-ink-muted">this week</span>
          </dd>
        </div>
      </dl>

      <div className="mt-4">
        <p className="mb-2 text-[11px] font-medium uppercase tracking-wide text-ink-muted">Highest cost recipes</p>
        <ul className="space-y-2">
          {foodCost.recipes.map((recipe) => (
            <li key={recipe.id} className="flex items-center justify-between gap-3">
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs text-ink">{recipe.name}</span>
                <span className="tnum block text-[11px] text-ink-muted">
                  {formatCurrency(recipe.cost, 2)} cost · {formatCurrency(recipe.price)} price
                </span>
              </span>
              <span className="tnum shrink-0 text-xs font-medium text-ink">{formatPercent(recipe.costPct)}</span>
              <TrendPct value={recipe.changePct} lowerIsBetter className="w-14 shrink-0 justify-end" />
            </li>
          ))}
        </ul>
      </div>

      <div className={cn('mt-3 flex items-start gap-2 rounded-md border p-2.5', 'border-warning/30 bg-warning-subtle/60')}>
        <p className="min-w-0 flex-1 text-xs leading-5 text-ink-secondary">{foodCost.note}</p>
        <Link
          to="/catalog/recipes"
          className="shrink-0 text-xs font-medium text-accent transition-opacity duration-150 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Review recipe
        </Link>
      </div>
    </div>
  );
}

export function FoodCostSkeleton() {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Skeleton className="h-6 w-20" />
        <Skeleton className="h-4 w-16" />
      </div>
      <Skeleton className="h-2 w-full" />
      <div className="grid grid-cols-2 gap-2">
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-14 w-full" />
      </div>
      <Skeleton className="h-3 w-11/12" />
      <Skeleton className="h-3 w-9/12" />
    </div>
  );
}
