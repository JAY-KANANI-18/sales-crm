export default function PrimaryButtonGroup() {
  return (
    <div className="max-w-full pb-3 overflow-x-auto custom-scrollbar xsm:pb-0">
      <div className="min-w-[309px]">
        <div className="inline-flex items-center gap-px shadow-theme-xs rounded-lg">
          <button
            type="button"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white transition-all duration-200 bg-brand-500/95 ring-1 ring-inset ring-brand-500 first:rounded-l-lg last:rounded-r-lg hover:bg-brand-600 active:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:ring-offset-2"
          >
            Primary
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium transition-all duration-200 bg-secondary-500/95 text-white ring-1 ring-inset ring-secondary-500 first:rounded-l-lg last:rounded-r-lg hover:bg-secondary-600 active:bg-secondary-700 focus:outline-none focus:ring-2 focus:ring-secondary-500/20 focus:ring-offset-2"
          >
            Secondary
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium transition-all duration-200 bg-secondary-50 text-secondary-600 ring-1 ring-inset ring-secondary-100 first:rounded-l-lg last:rounded-r-lg hover:bg-secondary-100 active:bg-secondary-200 focus:outline-none focus:ring-2 focus:ring-secondary-500/20 focus:ring-offset-2 dark:bg-secondary-500/10 dark:text-secondary-400 dark:ring-secondary-500/20 dark:hover:bg-secondary-500/20"
          >
            Soft
          </button>
        </div>
      </div>
    </div>
  );
}
