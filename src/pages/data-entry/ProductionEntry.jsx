import { useEffect, useState } from "react";
import { apiRequest } from "../../lib/api";

const ProductionEntry = () => {
  const [farmers, setFarmers] = useState([]);
  const [productions, setProductions] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    batchNumber: "",
    greenLeafWeightKg: "",
    farmerId: "",
  });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let active = true;
    apiRequest("/farmers?limit=500")
      .then((records) => {
        if (active) setFarmers(records);
      })
      .catch((loadError) => {
        if (active) setError(loadError.message);
      });
    return () => {
      active = false;
    };
  }, []);

  const loadProductions = async () => {
    try {
      setProductions(await apiRequest("/production?limit=100"));
    } catch (loadError) {
      setError(loadError.message);
    }
  };

  useEffect(() => {
    let active = true;
    apiRequest("/production?limit=100")
      .then((records) => {
        if (active) setProductions(records);
      })
      .catch((loadError) => {
        if (active) setError(loadError.message);
      });
    return () => {
      active = false;
    };
  }, []);

  const updateField = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
    setError("");
    setMessage("");
  };

  const clearForm = () => {
    setEditingId(null);
    setForm({
      date: new Date().toISOString().slice(0, 10),
      batchNumber: "",
      greenLeafWeightKg: "",
      farmerId: "",
    });
    setError("");
    setMessage("");
  };

  const saveEntry = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setIsSaving(true);
    try {
      await apiRequest(
        editingId
          ? `/production/${encodeURIComponent(editingId)}`
          : "/production",
        {
          method: editingId ? "PATCH" : "POST",
          body: JSON.stringify({
            ...form,
            greenLeafWeightKg: Number(form.greenLeafWeightKg),
          }),
        },
      );
      clearForm();
      setMessage(
        editingId ? "Production entry updated." : "Production entry saved.",
      );
      await loadProductions();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setIsSaving(false);
    }
  };

  const editProduction = (record) => {
    setEditingId(record.id);
    setForm({
      date: record.date ?? "",
      batchNumber: record.batchNumber ?? "",
      greenLeafWeightKg: String(record.greenLeafWeightKg ?? ""),
      farmerId: record.farmerId ?? "",
    });
    setError("");
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteProduction = async (record) => {
    if (!window.confirm(`Delete production batch ${record.batchNumber}?`))
      return;
    setError("");
    setMessage("");
    try {
      await apiRequest(`/production/${encodeURIComponent(record.id)}`, {
        method: "DELETE",
      });
      if (editingId === record.id) clearForm();
      setProductions((current) =>
        current.filter((item) => item.id !== record.id),
      );
      setMessage("Production entry deleted.");
    } catch (deleteError) {
      setError(deleteError.message);
    }
  };

  return (
    <div className="p-8 max-w-5xl mx-auto text-gray-800 font-sans">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">
        Production entry
      </h1>
      <p className="text-gray-500 mb-6">
        Log daily green leaf intake and tea processing batches.
      </p>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        <button className="px-4 py-2 border rounded bg-[#1b4332] text-white font-medium">
          Production
        </button>
        <button className="px-4 py-2 border rounded text-gray-600 hover:bg-gray-50">
          Farmer
        </button>
        <button className="px-4 py-2 border rounded text-gray-600 hover:bg-gray-50">
          Employee
        </button>
        <button className="px-4 py-2 border rounded text-gray-600 hover:bg-gray-50">
          Sales
        </button>
      </div>

      <form
        className="border rounded-lg p-6 mb-8 bg-white shadow-sm"
        onSubmit={saveEntry}
      >
        <h2 className="text-xl font-semibold mb-6">
          {editingId ? "Edit production entry" : "Log daily intake"}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-4">
          <div>
            <label
              htmlFor="production-date"
              className="block text-sm font-medium mb-1"
            >
              Date
            </label>
            <input
              id="production-date"
              name="date"
              type="date"
              value={form.date}
              onChange={updateField}
              required
              className="w-full border border-gray-300 rounded p-2 focus:outline-none focus:border-green-700"
            />
          </div>
          <div>
            <label
              htmlFor="production-batch"
              className="block text-sm font-medium mb-1"
            >
              Batch Number
            </label>
            <input
              id="production-batch"
              name="batchNumber"
              type="text"
              value={form.batchNumber}
              onChange={updateField}
              placeholder="e.g. BT-20261015"
              required
              className="w-full border border-gray-300 rounded p-2 focus:outline-none focus:border-green-700"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
          <div>
            <label
              htmlFor="production-weight"
              className="block text-sm font-medium mb-1"
            >
              Green Leaves Weight (kg)
            </label>
            <input
              id="production-weight"
              name="greenLeafWeightKg"
              type="number"
              min="0.01"
              step="0.01"
              value={form.greenLeafWeightKg}
              onChange={updateField}
              placeholder="0.00"
              required
              className="w-full border border-gray-300 rounded p-2 focus:outline-none focus:border-green-700"
            />
          </div>
          <div>
            <label
              htmlFor="production-farmer"
              className="block text-sm font-medium mb-1"
            >
              Supplier / Farmer ID
            </label>
            <select
              id="production-farmer"
              name="farmerId"
              value={form.farmerId}
              onChange={updateField}
              required
              className="w-full border border-gray-300 rounded p-2 focus:outline-none focus:border-green-700"
            >
              <option value="">Select registered farmer</option>
              {farmers.map((farmer) => (
                <option key={farmer.id} value={farmer.farmerId}>
                  {farmer.farmerId} - {farmer.fullName}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={isSaving}
            className="px-4 py-2 bg-[#1b4332] text-white rounded hover:bg-green-900 disabled:opacity-60"
          >
            {isSaving ? "Saving..." : editingId ? "Update entry" : "Save entry"}
          </button>
          <button
            type="button"
            onClick={clearForm}
            className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50"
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
        <h2 className="text-lg font-semibold mb-4">Production records</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-180 text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-600 text-sm border-b">
                <th className="p-3 font-medium">Date</th>
                <th className="p-3 font-medium">Batch</th>
                <th className="p-3 font-medium">Farmer</th>
                <th className="p-3 font-medium">Weight</th>
                <th className="p-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {productions.map((record) => (
                <tr className="border-b" key={record.id}>
                  <td className="p-3">{record.date}</td>
                  <td className="p-3">{record.batchNumber}</td>
                  <td className="p-3">{record.farmerId}</td>
                  <td className="p-3">{record.greenLeafWeightKg} kg</td>
                  <td className="p-3">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => editProduction(record)}
                        className="text-[#1b4332] hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteProduction(record)}
                        className="text-red-700 hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!productions.length && (
                <tr>
                  <td className="p-3 text-gray-500" colSpan="5">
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

export default ProductionEntry;
