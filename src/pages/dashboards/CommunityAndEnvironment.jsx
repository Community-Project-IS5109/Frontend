import { useEffect, useState } from "react";
import { apiRequest } from "../../lib/api";

const formatNumber = (value) =>
  new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(value);

const CommunityAndEnvironment = () => {
  const [farmers, setFarmers] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [production, setProduction] = useState([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    Promise.all([
      apiRequest("/farmers?limit=500"),
      apiRequest("/employees?limit=500"),
      apiRequest("/production?limit=500"),
    ])
      .then(([farmerRecords, employeeRecords, productionRecords]) => {
        if (!active) return;
        setFarmers(Array.isArray(farmerRecords) ? farmerRecords : []);
        setEmployees(Array.isArray(employeeRecords) ? employeeRecords : []);
        setProduction(Array.isArray(productionRecords) ? productionRecords : []);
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

  const activeFarmers = farmers.filter((farmer) => farmer.active !== false);
  const activeEmployees = employees.filter(
    (employee) => employee.active !== false,
  );
  const localEmployees = employees.filter(
    (employee) => employee.localEmployee === true,
  );
  const contributionByFarmer = new Map();

  production.forEach((record) => {
    const farmerId = record.farmerId;
    if (!farmerId) return;
    contributionByFarmer.set(
      farmerId,
      (contributionByFarmer.get(farmerId) || 0) +
        (Number(record.greenLeafWeightKg) || 0),
    );
  });

  const totalContribution = production.reduce(
    (total, record) => total + (Number(record.greenLeafWeightKg) || 0),
    0,
  );

  const sortedFarmers = [...farmers].sort((first, second) =>
    String(first.fullName || "").localeCompare(String(second.fullName || "")),
  );

  return (
    <div className="p-8 max-w-6xl mx-auto text-gray-800 font-sans">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">
        Community &amp; environment
      </h1>
      <p className="text-gray-500 mb-8">
        Farmer contributions and local workforce information recorded in the database.
      </p>
      {isLoading && <p role="status">Loading community records...</p>}
      {error && (
        <p className="mb-5 text-red-700" role="alert">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="border rounded-lg p-6 bg-white shadow-sm">
          <h2 className="text-gray-500 text-sm font-medium mb-2">
            Active farmers
          </h2>
          <p className="text-2xl font-bold text-gray-900">
            {activeFarmers.length}
          </p>
        </div>
        <div className="border rounded-lg p-6 bg-white shadow-sm">
          <h2 className="text-gray-500 text-sm font-medium mb-2">
            Recorded green leaf
          </h2>
          <p className="text-2xl font-bold text-gray-900">
            {formatNumber(totalContribution)} kg
          </p>
        </div>
        <div className="border rounded-lg p-6 bg-white shadow-sm">
          <h2 className="text-gray-500 text-sm font-medium mb-2">
            Active employees
          </h2>
          <p className="text-2xl font-bold text-gray-900">
            {activeEmployees.length}
          </p>
        </div>
        <div className="border rounded-lg p-6 bg-white shadow-sm">
          <h2 className="text-gray-500 text-sm font-medium mb-2">
            Local employees
          </h2>
          <p className="text-2xl font-bold text-[#1b4332]">
            {localEmployees.length}
          </p>
        </div>
      </div>

      <section className="border rounded-lg p-6 bg-white shadow-sm">
        <h2 className="text-lg font-semibold mb-4">
          Farmer directory &amp; contributions
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-160 text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-600 text-sm border-b">
                <th className="p-3 font-medium">Farmer</th>
                <th className="p-3 font-medium">Location</th>
                <th className="p-3 font-medium">Estate / garden</th>
                <th className="p-3 font-medium">Recorded contribution</th>
                <th className="p-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {sortedFarmers.slice(0, 20).map((farmer) => (
                <tr className="border-b" key={farmer.id || farmer.farmerId}>
                  <td className="p-3">
                    {farmer.farmerId} · {farmer.fullName}
                  </td>
                  <td className="p-3">{farmer.village || "—"}</td>
                  <td className="p-3">{farmer.estateName || "—"}</td>
                  <td className="p-3">
                    {formatNumber(contributionByFarmer.get(farmer.farmerId) || 0)} kg
                  </td>
                  <td className="p-3">
                    {farmer.active === false ? "Inactive" : "Active"}
                  </td>
                </tr>
              ))}
              {!isLoading && !farmers.length && !error && (
                <tr>
                  <td className="p-3 text-gray-500" colSpan="5">
                    No farmer records found.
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

export default CommunityAndEnvironment;
