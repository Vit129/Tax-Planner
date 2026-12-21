import STRINGS from '../config/strings';

export default function TaxYearSwitch({ years, selectedYear, onSelectYear }) {
  if (years.length < 2) return null;
  return (
    <div role="group" aria-label={STRINGS.LBL_TAX_YEAR_SWITCH} data-testid="tax-year-switch" className="mr-auto flex items-center gap-1.5 text-xs">
      <span className="font-semibold text-muted-foreground">{STRINGS.LBL_TAX_YEAR_SWITCH}</span>
      {years.map((ce) => (
        <button
          key={ce}
          type="button"
          data-testid={`btn-tax-year-${ce}`}
          aria-pressed={ce === selectedYear}
          onClick={() => onSelectYear(ce)}
          className={`min-h-9 cursor-pointer rounded-full border px-3 font-mono font-semibold transition-colors ${
            ce === selectedYear
              ? 'border-primary bg-primary/15 text-primary'
              : 'border-border bg-card text-muted-foreground hover:text-foreground'
          }`}
        >
          {ce + 543}
        </button>
      ))}
    </div>
  );
}
