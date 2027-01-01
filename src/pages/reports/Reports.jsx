import { useState } from "react";
import { apiRequest } from "../../lib/api";

function toCsvValue(value) {
  const text = String(value ?? "");
  return `"${text.replaceAll('"', '""')}"`;
}

function downloadCsv(filename, headings, records) {
  const rows = [headings, ...records].map((row) =>
    row.map(toCsvValue).join(","),
  );
  const blob = new Blob([`\uFEFF${rows.join("\r\n")}`], {
    type: "text/csv;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

const Reports = () => {
  const [error, setError] = useState("");
  const [generating, setGenerating] = useState("");

  const createProductionReport = async () => {
    setError("");
    setGenerating("production");
    try {
      const records = await apiRequest("/production?limit=500");
      downloadCsv(
        "forest-hill-production.csv",
        ["Date", "Batch", "Farmer ID", "Green leaf weight (kg)"],
        records.map((record) => [
          record.date,
          record.batchNumber,
          record.farmerId,
          record.greenLeafWeightKg,
        ]),
      );
    } catch (reportError) {
      setError(reportError.message);
    } finally {
      setGenerating("");
    }
  };

  const createSalesReport = async () => {
    setError("");
    setGenerating("sales");
    try {
      const records = await apiRequest("/sales?limit=500");
      downloadCsv(
        "forest-hill-sales.csv",
        [
          "Sale date",
          "Batch ID",
          "Tea type",
          "Market type",
          "Quantity (kg)",
          "Unit price (LKR/kg)",
          "Total (LKR)",
        ],
        records.map((record) => [
          record.saleDate,
          record.batchId,
          record.teaType,
          record.marketType,
          record.quantityKg,
          record.unitPriceLkr,
          record.totalLkr ??
            Number(record.quantityKg) * Number(record.unitPriceLkr),
        ]),
      );
    } catch (reportError) {
      setError(reportError.message);
    } finally {
      setGenerating("");
    }
  };

  return (
    <div className="p-8 max-w-5xl mx-auto text-gray-800 font-sans">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Reports</h1>
      <p className="text-gray-500 mb-8">
        Export operational and financial data from the backend.
      </p>
      {error && (
        <p className="mb-5 text-red-700" role="alert">
          {error}
        </p>
      )}

      <div className="divide-y border-y border-gray-200">
        <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 py-5">
          <div>
            <h2 className="font-semibold text-gray-900">Production report</h2>
            <p className="text-gray-500 text-sm mt-1">
              Production batches and recorded green leaf intake.
            </p>
          </div>
          <button
            type="button"
            disabled={Boolean(generating)}
            onClick={createProductionReport}
            className="px-4 py-2 border border-[#1b4332] text-[#1b4332] rounded disabled:opacity-60"
          >
            {generating === "production" ? "Preparing..." : "Download CSV"}
          </button>
        </section>

        <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 py-5">
          <div>
            <h2 className="font-semibold text-gray-900">
              Sales and export summary
            </h2>
            <p className="text-gray-500 text-sm mt-1">
              Recorded sales, quantities, markets, and calculated revenue.
            </p>
          </div>
          <button
            type="button"
            disabled={Boolean(generating)}
            onClick={createSalesReport}
            className="px-4 py-2 border border-[#1b4332] text-[#1b4332] rounded disabled:opacity-60"
          >
            {generating === "sales" ? "Preparing..." : "Download CSV"}
          </button>
        </section>

        <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 py-5">
          <div>
            <h2 className="font-semibold text-gray-900">Yield estimates</h2>
            <p className="text-gray-500 text-sm mt-1">
              Forecast based on production records.
            </p>
          </div>
          <a
            href="/dashboard/forecasts"
            className="px-4 py-2 border border-[#1b4332] text-[#1b4332] rounded text-center"
          >
            View forecast
          </a>
        </section>
      </div>
    </div>
  );
};

export default Reports;
