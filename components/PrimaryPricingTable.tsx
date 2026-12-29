import { site } from "@/content/site";
import { gbp, monthly, PRIMARY_SESSIONS, weekly } from "@/lib/pricing";

export function PrimaryPricingTable() {
  const { hourlyFee, recommendedSessions } = site.primary;
  return (
    <div>
      <div className="overflow-x-auto rounded-card border border-line bg-paper">
        <table className="w-full border-collapse text-left">
          <caption className="sr-only">Primary, ages 5 to 11. One to one prices per child, per week and per month.</caption>
          <thead>
            <tr className="border-b border-line bg-paper-deep text-sm">
              <th scope="col" className="p-3 font-semibold md:p-4">Sessions a week</th>
              <th scope="col" className="p-3 font-semibold md:p-4">Weekly</th>
              <th scope="col" className="p-3 font-semibold md:p-4">Monthly</th>
            </tr>
          </thead>
          <tbody>
            {PRIMARY_SESSIONS.map((n) => {
              const w = weekly(hourlyFee, n, false);
              return (
                <tr key={n} className="border-b border-line last:border-0">
                  <th scope="row" className="p-3 font-semibold md:p-4">
                    {n}
                    {n === recommendedSessions && <span className="ml-2 rounded-full bg-paper-deep px-2 py-0.5 text-xs font-medium text-gold-ink">Recommended</span>}
                  </th>
                  <td className="p-3 md:p-4">{gbp(w)}</td>
                  <td className="p-3 md:p-4">{gbp(monthly(w))}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="prose-x mt-4 text-sm text-ink-soft">
        {gbp(hourlyFee)} an hour for 1 hour sessions. No founding or early prices. Fees are due in advance on the 1st of each month.
      </p>
    </div>
  );
}
