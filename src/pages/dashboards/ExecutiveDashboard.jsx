import { useEffect, useState } from "react";
import { apiRequest } from "../../lib/api";
const compactNumber = (value) =>
  new Intl.NumberFormat(undefined, {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(Number(value) || 0);
const formatNumber = (value) =>
  value === undefined || value === null
    ? "--"
    : new Intl.NumberFormat().format(value);
const monthKey = (date) => {
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return null;
  return `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, "0")}`;
};
const getLastSixMonths = () => {
  const now = new Date();
  return Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    const label = new Intl.DateTimeFormat(undefined, {
      month: "short",
    }).format(date);
    return { key, label, value: 0 };
  });
};
const ProductionTrendChart = ({ records, isLoading }) => {
  const data = getLastSixMonths();
  const totals = new Map(data.map((item) => [item.key, item]));
  records.forEach((record) => {
    const key = monthKey(record.date);
    if (totals.has(key)) {
      totals.get(key).value += Number(record.greenLeafWeightKg) || 0;
    }
  });
  const chartData = data.map((item) => ({
    ...item,
    value: totals.get(item.key)?.value || 0,
  }));
  const width = 640;
  const height = 220;
  const left = 52;
  const right = 18;
  const top = 18;
  const bottom = 40;
  const plotWidth = width - left - right;
  const plotHeight = height - top - bottom;
  const maximum = Math.max(...chartData.map((item) => item.value), 1);
  const yMaximum = Math.ceil(maximum / 4) * 4;
  const points = chartData.map((item, index) => {
    const x = left + (plotWidth * index) / (chartData.length - 1);
    const y =
      top + plotHeight - (item.value / yMaximum) * plotHeight;
    return { ...item, x, y };
  });
  const linePoints = points.map((point) => `${point.x},${point.y}`).join(" ");
  const areaPoints = `${left},${top + plotHeight} ${linePoints} ${
    left + plotWidth
  },${top + plotHeight}`;
  const hasData = chartData.some((item) => item.value > 0);
  return (
    <section
      className="border rounded-lg p-6 bg-white shadow-sm min-h-80"
      aria-label="Production trends chart"
    >
      <div className="flex items-start justify-between gap-4 mb-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Production Trends
          </h2>
          <p className="text-sm text-gray-500">Green leaf intake by month</p>
        </div>
        <span className="text-xs font-medium text-[#1b4332] bg-[#edf5f1] px-2 py-1 rounded">
          Last 6 months
        </span>
      </div>
      {isLoading ? (
        <ChartLoadingState />
      ) : hasData ? (
        <svg
          className="w-full h-56"
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label="Area chart showing green leaf production over the last six months"
        >
          {[0, 1, 2, 3, 4].map((tick) => {
            const y = top + (plotHeight * tick) / 4;
            const value = yMaximum - (yMaximum * tick) / 4;
            return (
              <g key={tick}>
                <line
                  x1={left}
                  x2={left + plotWidth}
                  y1={y}
                  y2={y}
                  stroke="#e5e7eb"
                  strokeWidth="1"
                />
                <text
                  x={left - 8}
                  y={y + 4}
                  textAnchor="end"
                  fill="#6b7280"
                  fontSize="11"
                >
                  {compactNumber(value)}
                </text>
              </g>
            );
          })}
          <polygon points={areaPoints} fill="#40916c" fillOpacity="0.16" />
          <polyline
            points={linePoints}
            fill="none"
            stroke="#1b4332"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {points.map((point) => (
            <g key={point.key}>
              <circle
                cx={point.x}
                cy={point.y}
                r="4"
                fill="#ffffff"
                stroke="#1b4332"
                strokeWidth="3"
              >
                <title>
                  {point.label}: {formatNumber(Math.round(point.value))} kg
                </title>
              </circle>
              <text
                x={point.x}
                y={height - 12}
                textAnchor="middle"
                fill="#6b7280"
                fontSize="11"
              >
                {point.label}
              </text>
            </g>
          ))}
        </svg>
      ) : (
        <ChartEmptyState message="No production records for the last six months." />
      )}
    </section>
  );
};
const SalesByMarketChart = ({ records, isLoading }) => {
  const totals = new Map();
  records.forEach((record) => {
    const label =
      record.marketCountry?.trim() ||
      (record.marketType
        ? `${record.marketType.charAt(0).toUpperCase()}${record.marketType.slice(1)}`
        : "Unspecified");
    const revenue =
      record.totalLkr ??
      Number(record.quantityKg || 0) * Number(record.unitPriceLkr || 0);
    totals.set(label, (totals.get(label) || 0) + (Number(revenue) || 0));
  });
  const chartData = Array.from(totals, ([label, value]) => ({
    label,
    value,
  }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);
  const maximum = Math.max(...chartData.map((item) => item.value), 1);
  return (
    <section
      className="border rounded-lg p-6 bg-white shadow-sm min-h-80"
      aria-label="Sales by market chart"
    >
      <div className="flex items-start justify-between gap-4 mb-5">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Sales by Market
          </h2>
          <p className="text-sm text-gray-500">Revenue contribution</p>
        </div>
        <span className="text-xs font-medium text-[#8a4b08] bg-[#fff7ed] px-2 py-1 rounded">
          LKR
        </span>
      </div>
      {isLoading ? (
        <ChartLoadingState />
      ) : chartData.length ? (
        <div
          className="space-y-4"
          role="img"
          aria-label="Horizontal bar chart showing sales revenue by market"
        >
          {chartData.map((item) => (
            <div key={item.label}>
              <div className="flex items-center justify-between gap-3 mb-1 text-sm">
                <span className="font-medium text-gray-700 truncate">
                  {item.label}
                </span>
                <span className="shrink-0 text-gray-500">
                  {compactNumber(item.value)}
                </span>
              </div>
              <div className="h-3 rounded-full bg-gray-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#2d6a4f]"
                  style={{
                    width: `${item.value > 0 ? (item.value / maximum) * 100 : 0}%`,
                  }}
                  title={`${item.label}: LKR ${formatNumber(
                    Math.round(item.value),
                  )}`}
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <ChartEmptyState message="No sales records are available." />
      )}
    </section>
  );
};
const ChartEmptyState = ({ message }) => (
  <div className="h-56 flex items-center justify-center text-center rounded-md border border-dashed border-gray-200 bg-gray-50 px-6 text-sm text-gray-400">
    {message}
  </div>
);
const ChartLoadingState = () => (
  <div
    className="h-56 flex items-center justify-center text-sm text-gray-400 rounded-md border border-dashed border-gray-200 bg-gray-50"
    role="status"
  >
    Loading chart data...
  </div>
);
const ExecutiveDashboard = () => {
  const [summary, setSummary] = useState(null);
  const [productionRecords, setProductionRecords] = useState([]);
  const [salesRecords, setSalesRecords] = useState([]);
  const [error, setError] = useState("");
  const [chartError, setChartError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    let active = true;
    async function loadDashboard() {
      const [summaryResult, productionResult, salesResult] =
        await Promise.allSettled([
          apiRequest("/dashboard/summary"),
          apiRequest("/production?limit=500"),
          apiRequest("/sales?limit=500"),
        ]);
      if (!active) return;
      if (summaryResult.status === "fulfilled") {
        setSummary(summaryResult.value);
      } else {
        setError(summaryResult.reason.message);
      }
      if (productionResult.status === "fulfilled") {
        setProductionRecords(productionResult.value);
      }
      if (salesResult.status === "fulfilled") {
        setSalesRecords(salesResult.value);
      }
      const chartErrors = [productionResult, salesResult]
        .filter((result) => result.status === "rejected")
        .map((result) => result.reason.message);
      if (chartErrors.length) {
        setChartError(Array.from(new Set(chartErrors)).join(" "));
      }
      setIsLoading(false);
    }
    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="p-8 max-w-7xl mx-auto text-gray-800 font-sans">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">
        Executive dashboard
      </h1>
      <p className="text-gray-500 mb-8">
        Overview of Forest Hill Tea operations and performance.
      </p>

      {error && (
        <p className="mb-5 text-red-700" role="alert">
          {error}
        </p>
      )}
      {chartError && (
        <p className="mb-5 text-red-700" role="alert">
          {chartError}
        </p>
      )}
      {isLoading && (
        <p className="mb-5" role="status">
          Loading dashboard data...
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="border rounded-lg p-6 bg-white shadow-sm border-l-4 border-l-[#1b4332]">
          <h3 className="text-gray-500 text-sm font-medium mb-1">
            Total Production (This Month)
          </h3>
          <p className="text-3xl font-bold text-gray-900">
            {formatNumber(summary?.productionThisMonthKg)}{" "}
            <span className="text-lg text-gray-500 font-normal">kg</span>
          </p>
        </div>

        <div className="border rounded-lg p-6 bg-white shadow-sm border-l-4 border-l-[#2d6a4f]">
          <h3 className="text-gray-500 text-sm font-medium mb-1">
            Total Sales Revenue
          </h3>
          <p className="text-3xl font-bold text-gray-900">
            <span className="text-lg text-gray-500 font-normal">LKR</span>{" "}
            {formatNumber(summary?.revenueLkr)}
          </p>
        </div>

        <div className="border rounded-lg p-6 bg-white shadow-sm border-l-4 border-l-[#40916c]">
          <h3 className="text-gray-500 text-sm font-medium mb-1">
            Active Workforce
          </h3>
          <p className="text-3xl font-bold text-gray-900">
            {formatNumber(summary?.activeWorkforce)}
          </p>
          <p className="text-gray-500 text-sm mt-2">
            Employees & registered farmers
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ProductionTrendChart
          records={productionRecords}
          isLoading={isLoading}
        />
        <SalesByMarketChart records={salesRecords} isLoading={isLoading} />
      </div>
    </div>
  );
};

export default ExecutiveDashboard;
