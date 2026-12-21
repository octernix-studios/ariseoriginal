import { buttonClass } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { sizeCharts, sizeChartSizes } from "@/data/sizeChart";

const CHART_ID = "size-chart";

/**
 * "Size chart" button plus its pop-up, on the native Popover API like the phone menu:
 * open/close, Esc, click-outside and focus return come from the browser, with no JS.
 */
export function SizeChart({ className }: { className?: string }) {
  return (
    <>
      <button type="button" popoverTarget={CHART_ID} className={buttonClass("link", className)}>
        Size chart
      </button>

      <div
        id={CHART_ID}
        popover="auto"
        role="dialog"
        aria-labelledby={`${CHART_ID}-title`}
        className="max-h-[85dvh] w-[calc(100%-2rem)] max-w-xl overflow-y-auto bg-background p-6 text-foreground backdrop:bg-foreground/50 sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id={`${CHART_ID}-title`} className="type-feature">Size chart</h2>
            <p className="type-small mt-1 text-muted">All measurements in centimetres.</p>
          </div>
          <button type="button" popoverTarget={CHART_ID} popoverTargetAction="hide" aria-label="Close size chart" className="-m-2 p-2">
            <Icon name="close" className="size-6" />
          </button>
        </div>

        {sizeCharts.map((chart) => (
          <section key={chart.title} className="mt-8">
            <h3 className="type-title">{chart.title}</h3>
            <p className="type-caption mt-1 text-muted">{chart.note}</p>
            <table className="mt-3 w-full border-collapse text-left">
              <thead>
                <tr className="type-eyebrow border-b border-line text-muted">
                  <th scope="col" className="py-2 font-normal">Size</th>
                  {sizeChartSizes.map((s) => (
                    <th key={s} scope="col" className="py-2 text-right font-normal">{s}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {chart.rows.map((row) => (
                  <tr key={row.label} className="border-b border-line">
                    <th scope="row" className="type-ui py-3 font-normal">{row.label}</th>
                    {sizeChartSizes.map((s) => (
                      <td key={s} className="type-ui py-3 text-right tabular-nums">{row.values[s] ?? "–"}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        ))}

        <p className="type-small mt-8 text-muted">
          Between sizes? Message us your height, weight and usual size and we&apos;ll recommend one.
        </p>
      </div>
    </>
  );
}
