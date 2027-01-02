import { useEffect, useState } from "react";
import { apiRequest } from "../../lib/api";

const Employeement = () => {
  const [employees, setEmployees] = useState([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiRequest("/employees?limit=500")
      .then((data) => {
        if (active) setEmployees(Array.isArray(data) ? data : []);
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

  const activeEmployees = employees.filter(
    (employee) => employee.active !== false,
  );
  const localEmployees = employees.filter(
    (employee) => employee.localEmployee === true,
  );
  const positions = new Set(
    employees
      .map((employee) => employee.position)
      .filter((position) => typeof position === "string" && position.trim()),
  );

  const now = new Date();
  const monthEmployees = employees.filter((employee) => {
    if (!employee.employmentDate) return false;
    const date = new Date(`${employee.employmentDate}T00:00:00`);
    return (
      date.getFullYear() === now.getFullYear() &&
      date.getMonth() === now.getMonth()
    );
  });

  const sortedEmployees = [...employees].sort((first, second) => {
    const firstDate = first.employmentDate
      ? new Date(`${first.employmentDate}T00:00:00`).getTime()
      : 0;
    const secondDate = second.employmentDate
      ? new Date(`${second.employmentDate}T00:00:00`).getTime()
      : 0;
    return secondDate - firstDate;
  });

  return (
    <div className="p-8 max-w-6xl mx-auto text-gray-800 font-sans">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Employment</h1>
      <p className="text-gray-500 mb-8">
        Employee information recorded in the staff directory.
      </p>
      {isLoading && <p role="status">Loading employee records...</p>}
      {error && (
        <p className="mb-5 text-red-700" role="alert">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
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
          <p className="text-2xl font-bold text-gray-900">
            {localEmployees.length}
          </p>
        </div>
        <div className="border rounded-lg p-6 bg-white shadow-sm">
          <h2 className="text-gray-500 text-sm font-medium mb-2">
            Positions
          </h2>
          <p className="text-2xl font-bold text-gray-900">{positions.size}</p>
        </div>
        <div className="border rounded-lg p-6 bg-white shadow-sm">
          <h2 className="text-gray-500 text-sm font-medium mb-2">
            Employed this month
          </h2>
          <p className="text-2xl font-bold text-[#1b4332]">
            {monthEmployees.length}
          </p>
        </div>
      </div>

      <section className="border rounded-lg p-6 bg-white shadow-sm">
        <h2 className="text-lg font-semibold mb-4">Employee records</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-160 text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-600 text-sm border-b">
                <th className="p-3 font-medium">Employee</th>
                <th className="p-3 font-medium">Position</th>
                <th className="p-3 font-medium">Employment date</th>
                <th className="p-3 font-medium">Local</th>
                <th className="p-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {sortedEmployees.slice(0, 20).map((employee) => (
                <tr className="border-b" key={employee.id || employee.employeeId}>
                  <td className="p-3">
                    {employee.employeeId} · {employee.fullName}
                  </td>
                  <td className="p-3">{employee.position || "—"}</td>
                  <td className="p-3">{employee.employmentDate || "—"}</td>
                  <td className="p-3">
                    {employee.localEmployee === true ? "Yes" : "No"}
                  </td>
                  <td className="p-3">
                    {employee.active === false ? "Inactive" : "Active"}
                  </td>
                </tr>
              ))}
              {!isLoading && !employees.length && !error && (
                <tr>
                  <td className="p-3 text-gray-500" colSpan="5">
                    No employee records found.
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

export default Employeement;
