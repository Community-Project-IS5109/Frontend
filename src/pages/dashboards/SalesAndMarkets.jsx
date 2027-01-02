import { useEffect, useState } from "react";
import { apiRequest } from "../../lib/api";

const getMarketLabel = (record) =>
  record.marketCountry?.trim() ||
  (record.marketType
    ? `${record.marketType.charAt(0).toUpperCase()}${record.marketType.slice(1)}`
    : "Unspecified");

const getRevenue = (record) => {
  const revenue =
    record.totalLkr ??
    Number(record.quantityKg || 0) * Number(record.unitPriceLkr || 0);
  const amount = Number(revenue);
  return Number.isFinite(amount) ? amount : 0;
};

const formatNumber = (value) =>
  new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(value);

const formatRevenue = (value) => `LKR ${formatNumber(value)}`;

const SalesAndMarkets = () => {
  const [records, setRecords] = useState([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiRequest("/sales?limit=500")
      .then((data) => {
        if (active) setRecords(Array.isArray(data) ? data : []);
      })
      .catch((loadError) => {
        if (active) setError(loadError.message);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const now = new Date();
  const monthRecords = records.filter((record) => {
    if (!record.date) return false;
    const date = new Date(`${record.date}T00:00:00`);
    return (
      !Number.isNaN(date.getTime()) &&
      date.getFullYear() === now.getFullYear() &&
      date.getMonth() === now.getMonth()
    );
  });
  const totalRevenue = records.reduce((total, record) => total + getRevenue(record), 0);
  const monthRevenue = monthRecords.reduce(
    (total, record) => total + getRevenue(record),
    0,
  );
  const totalVolume = records.reduce(
    (total, record) => total + (Number(record.quantityKg) || 0),
    0,
  );
  const marketTotals = new Map();
  records.forEach((record) => {
    const market = getMarketLabel(record);
    marketTotals.set(market, (marketTotals.get(market) || 0) + getRevenue(record));
  });
  const markets = Array.from(marketTotals, ([name, revenue]) => ({ name, revenue }))
    .sort((first, second) => second.revenue - first.revenue);
  const topMarkets = markets.slice(0, 6);
  const maxMarketRevenue = Math.max(...topMarkets.map((market) => market.revenue), 1);
  const sortedRecords = [...records].sort((first, second) => {
    const firstDate = first.date ? new Date(`${first.date}T00:00:00`).getTime() : 0;
    const secondDate = second.date ? new Date(`${second.date}T00:00:00`).getTime() : 0;
    return secondDate - firstDate;
  });

  return (
    <div className="p-8 max-w-6xl mx-auto text-gray-800 font-sans">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Sales &amp; markets</h1>
      <p className="text-gray-500 mb-8">
        Sales performance and revenue by market from recorded sales.
      </p>
      {isLoading && <p role="status">Loading sales records...</p>}
      {error && (
        <p className="mb-5 text-red-700" role="alert">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="border rounded-lg p-6 bg-white shadow-sm">
          <h2 className="text-gray-500 text-sm font-medium mb-2">Total sales revenue</h2>
          <p className="text-2xl font-bold text-gray-900">{formatRevenue(totalRevenue)}</p>
        </div>
        <div className="border rounded-lg p-6 bg-white shadow-sm">
          <h2 className="text-gray-500 text-sm font-medium mb-2">Revenue this month</h2>
          <p className="text-2xl font-bold text-[#1b4332]">{formatRevenue(monthRevenue)}</p>
        </div>
        <div className="border rounded-lg p-6 bg-white shadow-sm">
          <h2 className="text-gray-500 text-sm font-medium mb-2">Tea sold</h2>
          <p className="text-2xl font-bold text-gray-900">{formatNumber(totalVolume)} kg</p>
        </div>
        <div className="border rounded-lg p-6 bg-white shadow-sm">
          <h2 className="text-gray-500 text-sm font-medium mb-2">Markets served</h2>
          <p className="text-2xl font-bold text-gray-900">{markets.length}</p>
        </div>
      </div>

      <section className="border rounded-lg p-6 bg-white shadow-sm mb-8" aria-label="Sales revenue by market">
        <h2 className="text-lg font-semibold mb-1">Sales by market</h2>
        <p className="text-sm text-gray-500 mb-5">Revenue contribution by country or market type</p>
        {isLoading ? (
          <p className="text-sm text-gray-400" role="status">Loading market totals...</p>
        ) : topMarkets.length ? (
          <div className="space-y-4">
            {topMarkets.map((market) => (
              <div key={market.name}>
                <div className="flex items-center justify-between gap-3 mb-1 text-sm">
                  <span className="font-medium text-gray-700 truncate">{market.name}</span>
                  <span className="shrink-0 text-gray-500">{formatRevenue(market.revenue)}</span>
                </div>
                <div className="h-3 rounded-full bg-gray-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#2d6a4f]"
                    style={{ width: `${market.revenue > 0 ? (market.revenue / maxMarketRevenue) * 100 : 0}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="py-8 text-center text-sm text-gray-500">No sales records are available.</p>
        )}
      </section>

      <section className="border rounded-lg p-6 bg-white shadow-sm">
        <h2 className="text-lg font-semibold mb-4">Recent sales</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-160 text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-600 text-sm border-b">
                <th className="p-3 font-medium">Date</th>
                <th className="p-3 font-medium">Market</th>
                <th className="p-3 font-medium">Quantity sold</th>
                <th className="p-3 font-medium">Unit price</th>
                <th className="p-3 font-medium">Revenue</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {sortedRecords.slice(0, 20).map((record, index) => (
                <tr className="border-b" key={record.id || `${record.date}-${getMarketLabel(record)}-${index}`}>
                  <td className="p-3">{record.date || "—"}</td>
                  <td className="p-3">{getMarketLabel(record)}</td>
                  <td className="p-3">{formatNumber(Number(record.quantityKg) || 0)} kg</td>
                  <td className="p-3">{formatRevenue(Number(record.unitPriceLkr) || 0)}</td>
                  <td className="p-3">{formatRevenue(getRevenue(record))}</td>
                </tr>
              ))}
              {!isLoading && !records.length && !error && (
                <tr>
                  <td className="p-3 text-gray-500" colSpan="5">
                    No sales records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default SalesAndMarkets;
