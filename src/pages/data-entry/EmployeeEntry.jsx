import { useEffect, useState } from "react";
import { apiRequest } from "../../lib/api";

const EmployeeEntry = () => {
  const [employees, setEmployees] = useState([]);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const reloadEmployees = async () => {
    try {
      setEmployees(await apiRequest("/employees?limit=100"));
    } catch (loadError) {
      setError(loadError.message);
    }
  };

  useEffect(() => {
    let active = true;
    apiRequest("/employees?limit=100")
      .then((records) => {
        if (active) setEmployees(records);
      })
      .catch((loadError) => {
        if (active) setError(loadError.message);
      });
    return () => {
      active = false;
    };
  }, []);

  const saveEmployee = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    setError("");
    setMessage("");
    setIsSaving(true);
    try {
      await apiRequest(
        editingEmployee
          ? `/employees/${encodeURIComponent(editingEmployee.id)}`
          : "/employees",
        {
          method: editingEmployee ? "PATCH" : "POST",
          body: JSON.stringify({
            employeeId: values.get("employeeId").trim(),
            fullName: values.get("fullName").trim(),
            position: values.get("position").trim(),
            gender: values.get("gender"),
            localEmployee: values.get("localEmployee") === "true",
            employmentDate: values.get("employmentDate"),
            contact: values.get("contact").trim(),
            active: true,
          }),
        },
      );
      form.reset();
      setMessage(editingEmployee ? "Employee updated." : "Employee saved.");
      setEditingEmployee(null);
      await reloadEmployees();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setIsSaving(false);
    }
  };

  const editEmployee = (employee) => {
    setEditingEmployee(employee);
    setError("");
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteEmployee = async (employee) => {
    if (
      !window.confirm(
        `Delete employee ${employee.employeeId} - ${employee.fullName}?`,
      )
    )
      return;
    setError("");
    setMessage("");
    try {
      await apiRequest(`/employees/${encodeURIComponent(employee.id)}`, {
        method: "DELETE",
      });
      if (editingEmployee?.id === employee.id) setEditingEmployee(null);
      setEmployees((current) =>
        current.filter((item) => item.id !== employee.id),
      );
      setMessage("Employee deleted.");
    } catch (deleteError) {
      setError(deleteError.message);
    }
  };

  return (
    <div className="p-8 max-w-5xl mx-auto text-gray-800 font-sans">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Employee entry</h1>
      <p className="text-gray-500 mb-6">
        Add an employee to the staff directory.
      </p>

      <form
        key={editingEmployee?.id ?? "new-employee"}
        className="border rounded-lg p-6 mb-8 bg-white shadow-sm"
        onSubmit={saveEmployee}
      >
        <h2 className="text-xl font-semibold mb-6">
          {editingEmployee ? "Edit employee" : "Add employee"}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-4">
          <label className="block text-sm font-medium">
            Employee ID
            <input
              name="employeeId"
              type="text"
              defaultValue={editingEmployee?.employeeId ?? ""}
              required
              className="mt-1 w-full border border-gray-300 rounded p-2"
            />
          </label>
          <label className="block text-sm font-medium">
            Full name
            <input
              name="fullName"
              type="text"
              defaultValue={editingEmployee?.fullName ?? ""}
              required
              className="mt-1 w-full border border-gray-300 rounded p-2"
            />
          </label>
        </div>
        <label className="block text-sm font-medium mb-4">
          Position
          <input
            name="position"
            type="text"
            defaultValue={editingEmployee?.position ?? ""}
            required
            className="mt-1 w-full border border-gray-300 rounded p-2"
          />
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
          <label className="block text-sm font-medium">
            Gender (optional)
            <select
              name="gender"
              defaultValue={editingEmployee?.gender ?? ""}
              className="mt-1 w-full border border-gray-300 rounded p-2"
            >
              <option value="">Prefer not to say</option>
              <option value="man">Man</option>
              <option value="woman">Woman</option>
              <option value="self_describe">Self-describe</option>
            </select>
          </label>
          <label className="block text-sm font-medium">
            Local employee?
            <select
              name="localEmployee"
              defaultValue={String(editingEmployee?.localEmployee ?? true)}
              className="mt-1 w-full border border-gray-300 rounded p-2"
            >
              <option value="true">Yes</option>
              <option value="false">No</option>
            </select>
          </label>
          <label className="block text-sm font-medium">
            Employment date
            <input
              name="employmentDate"
              type="date"
              defaultValue={editingEmployee?.employmentDate ?? ""}
              className="mt-1 w-full border border-gray-300 rounded p-2"
            />
          </label>
          <label className="block text-sm font-medium">
            Contact number or email
            <input
              name="contact"
              type="text"
              defaultValue={editingEmployee?.contact ?? ""}
              className="mt-1 w-full border border-gray-300 rounded p-2"
            />
          </label>
        </div>
        <div className="flex gap-3">
          <button
            type="submit"
            disabled={isSaving}
            className="px-4 py-2 bg-[#1b4332] text-white rounded disabled:opacity-60"
          >
            {isSaving
              ? "Saving..."
              : editingEmployee
                ? "Update employee"
                : "Save employee"}
          </button>
          <button
            type="button"
            onClick={(event) => {
              event.currentTarget.form.reset();
              setEditingEmployee(null);
              setError("");
              setMessage("");
            }}
            className="px-4 py-2 border border-gray-300 rounded"
          >
            Clear form
          </button>
        </div>
        {error && (
          <p className="mt-4 text-red-700" role="alert">
            {error}
          </p>
        )}
        {message && (
          <p className="mt-4 text-green-700" role="status">
            {message}
          </p>
        )}
      </form>

      <section className="border rounded-lg p-6 bg-white shadow-sm">
        <h2 className="text-lg font-semibold mb-4">Employee records</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-160 text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-600 text-sm border-b">
                <th className="p-3 font-medium">Employee</th>
                <th className="p-3 font-medium">Position</th>
                <th className="p-3 font-medium">Contact</th>
                <th className="p-3 font-medium">Status</th>
                <th className="p-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {employees.map((employee) => (
                <tr className="border-b" key={employee.id}>
                  <td className="p-3">
                    {employee.employeeId} · {employee.fullName}
                  </td>
                  <td className="p-3">{employee.position}</td>
                  <td className="p-3">{employee.contact || "—"}</td>
                  <td className="p-3">
                    {employee.active === false ? "Inactive" : "Active"}
                  </td>
                  <td className="p-3">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => editEmployee(employee)}
                        className="text-[#1b4332] hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteEmployee(employee)}
                        className="text-red-700 hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!employees.length && (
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

export default EmployeeEntry;
