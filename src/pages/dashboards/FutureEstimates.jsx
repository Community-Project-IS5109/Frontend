import { useEffect, useState } from "react";
import { apiRequest, forecastRequest } from "../../lib/api";

const FutureEstimates = () => {
  const [predictions, setPredictions] = useState([]);
  const [method, setMethod] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadForecast() {
      try {
        const records = await apiRequest("/production?limit=500");
        const historyKg = records
          .map((record) => Number(record.greenLeafWeightKg))
          .filter((weight) => Number.isFinite(weight) && weight >= 0)
          .reverse();
        if (historyKg.length < 2) {
          throw new Error(
            "At least two production entries are needed to create a forecast.",
          );
        }

        const result = await forecastRequest("/predict/yield", {
          method: "POST",
          body: JSON.stringify({ historyKg, periods: 3 }),
        });
        if (active) {
          setPredictions(result.predictions);
          setMethod(result.method);
        }
      } catch (loadError) {
        if (active) setError(loadError.message);
      } finally {
        if (active) setIsLoading(false);
      }
    }

    loadForecast();
    return () => {
      active = false;
    };
  }, []);

  const monthLabel = (offset) =>
    new Intl.DateTimeFormat(undefined, {
      month: "long",
      year: "numeric",
    }).format(
      new Date(new Date().getFullYear(), new Date().getMonth() + offset, 1),
    );

  return (
    <div className="p-8 max-w-6xl mx-auto text-gray-800 font-sans">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">
        Future estimates
      </h1>
      <p className="text-gray-500 mb-8">
        Yield estimates calculated from recorded production.
      </p>
      {isLoading && <p role="status">Loading yield forecast...</p>}
      {error && (
        <p className="mb-5 text-red-700" role="alert">
          {error}
        </p>
      )}
      {!isLoading && !error && (
        <section aria-label="Yield forecast" className="max-w-3xl">
          <p className="mb-4 text-sm text-gray-500">
            Forecast method: {method.replaceAll("_", " ")}
          </p>
          <div className="divide-y border-y border-gray-200">
            {predictions.map((value, index) => (
              <div
                className="flex items-center justify-between gap-6 py-5"
                key={index}
              >
                <h2 className="font-medium text-gray-700">
                  {monthLabel(index + 1)}
                </h2>
                <p className="text-2xl font-semibold text-gray-900">
                  {new Intl.NumberFormat(undefined, {
                    maximumFractionDigits: 2,
                  }).format(value)}
                  <span className="ml-2 text-sm font-normal text-gray-500">
                    kg
                  </span>
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default FutureEstimates;
