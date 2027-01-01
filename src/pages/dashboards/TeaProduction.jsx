import { useEffect, useState } from "react";
import { apiRequest } from "../../lib/api";

const TeaProduction = () => {
  const [records, setRecords] = useState([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiRequest("/production?limit=500")
      .then((data) => {
        if (active) setRecords(data);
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
    const date = new Date(`${record.date}T00:00:00`);
    return (
      date.getFullYear() === now.getFullYear() &&
      date.getMonth() === now.getMonth()
    );
  });
  const monthWeight = monthRecords.reduce(
    (total, record) => total + (Number(record.greenLeafWeightKg) || 0),
    0,
  );
  const totalWeight = records.reduce(
    (total, record) => total + (Number(record.greenLeafWeightKg) || 0),
    0,
  );
  const formatWeight = (value) =>
    new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(
      value,
    );

  return (
    <div className="p-8 max-w-6xl mx-auto text-gray-800 font-sans">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Tea production</h1>
      <p className="text-gray-500 mb-8">
        Green leaf intake recorded in the production database.
      </p>
      {isLoading && <p role="status">Loading production records...</p>}
      {error && (
        <p className="mb-5 text-red-700" role="alert">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="border rounded-lg p-6 bg-white shadow-sm">
          <h2 className="text-gray-500 text-sm font-medium mb-2">
            Green leaf this month
          </h2>
          <p className="text-2xl font-bold text-gray-900">
            {formatWeight(monthWeight)} kg
          </p>
        </div>
        <div className="border rounded-lg p-6 bg-white shadow-sm">
          <h2 className="text-gray-500 text-sm font-medium mb-2">
            Recorded intake total
          </h2>
          <p className="text-2xl font-bold text-gray-900">
            {formatWeight(totalWeight)} kg
          </p>
        </div>
        <div className="border rounded-lg p-6 bg-white shadow-sm">
          <h2 className="text-gray-500 text-sm font-medium mb-2">
            Production batches
          </h2>
          <p className="text-2xl font-bold text-[#1b4332]">{records.length}</p>
        </div>
      </div>

      <section className="border rounded-lg p-6 bg-white shadow-sm">
        <h2 className="text-lg font-semibold mb-4">
          Recent production records
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-160 text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-600 text-sm border-b">
                <th className="p-3 font-medium">Date</th>
                <th className="p-3 font-medium">Batch</th>
                <th className="p-3 font-medium">Farmer</th>
                <th className="p-3 font-medium">Green leaf</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {records.slice(0, 20).map((record) => (
                <tr className="border-b" key={record.id}>
                  <td className="p-3">{record.date}</td>
                  <td className="p-3">{record.batchNumber}</td>
                  <td className="p-3">{record.farmerId}</td>
                  <td className="p-3">
                    {formatWeight(Number(record.greenLeafWeightKg) || 0)} kg
                  </td>
                </tr>
              ))}
              {!isLoading && !records.length && !error && (
                <tr>
                  <td className="p-3 text-gray-500" colSpan="4">
                    No production records found.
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

export default TeaProduction;
