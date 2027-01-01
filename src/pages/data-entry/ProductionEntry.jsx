import { useEffect, useState } from "react";
import { apiRequest } from "../../lib/api";

const ProductionEntry = () => {
  const [farmers, setFarmers] = useState([]);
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

  const updateField = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
    setError("");
    setMessage("");
  };

  const clearForm = () => {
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
      await apiRequest("/production", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          greenLeafWeightKg: Number(form.greenLeafWeightKg),
        }),
      });
      setMessage("Production entry saved.");
      clearForm();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setIsSaving(false);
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
        <h2 className="text-xl font-semibold mb-6">Log daily intake</h2>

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
            {isSaving ? "Saving..." : "Save entry"}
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
    </div>
  );
};

export default ProductionEntry;
