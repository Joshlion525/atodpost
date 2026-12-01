const chartBars = [38, 62, 45, 80, 56, 92, 70, 48, 84, 66, 74, 58];
const tableRows = [72, 54, 86, 61, 78];

function Bar({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return <span className={`block h-2 rounded-full bg-white/15 ${className}`} style={style} />;
}

export function LoginShowcase() {
  return (
    <div aria-hidden="true" className="relative overflow-hidden rounded-3xl bg-slate-900 p-4 shadow-2xl ring-1 shadow-indigo-950/20 ring-slate-900/10 xl:p-5 dark:ring-white/10">
      <div className="flex items-center gap-1.5">
        <span className="size-2.5 rounded-full bg-white/20" />
        <span className="size-2.5 rounded-full bg-white/20" />
        <span className="size-2.5 rounded-full bg-white/20" />
        <span className="ml-3 h-5 w-40 rounded-md bg-white/10" />
      </div>

      <div className="mt-4 grid grid-cols-[6.5rem_1fr] gap-4 xl:grid-cols-[8rem_1fr]">
        <div className="space-y-3 rounded-2xl bg-white/5 p-3">
          <span className="block h-6 w-6 rounded-lg bg-indigo-500" />
          <div className="space-y-2.5 pt-2">
            <span className="block h-6 rounded-lg bg-indigo-500/30" />
            <Bar className="w-4/5" />
            <Bar className="w-3/5" />
            <Bar className="w-2/3" />
          </div>
        </div>

        <div className="min-w-0 space-y-4">
          <div className="grid grid-cols-3 gap-3">
            {["w-10", "w-8", "w-12"].map((width, index) => (
              <div key={index} className="space-y-2 rounded-xl bg-white/5 p-3">
                <Bar className="w-1/2 bg-white/10" />
                <span className={`block h-4 rounded-md bg-white/30 ${width}`} />
              </div>
            ))}
          </div>

          <div className="flex h-28 items-end gap-1.5 rounded-xl bg-white/5 p-3 xl:h-32">
            {chartBars.map((height, index) => (
              <span
                key={index}
                className={`flex-1 rounded-t-md ${index === 5 ? "bg-indigo-400" : "bg-indigo-400/35"}`}
                style={{ height: `${height}%` }}
              />
            ))}
          </div>

          <div className="space-y-2.5 rounded-xl bg-white/5 p-3">
            {tableRows.map((width, index) => (
              <div key={index} className="flex items-center gap-3">
                <span className="h-2 w-5 shrink-0 rounded-full bg-white/25" />
                <Bar style={{ width: `${width}%` }} />
                <span className="ml-auto h-2 w-8 shrink-0 rounded-full bg-white/10" />
              </div>
            ))}
          </div>
        </div>
      </div>
      
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-slate-900 to-transparent" />
    </div>
  );
}
