import { useEffect, useState } from "react";
import { apiRequest } from "../../lib/api";

const inputClass =
  "w-full border border-gray-300 rounded p-2 focus:outline-none focus:border-green-700";

const FarmerEntry = () => {
  const [farmers, setFarmers] = useState([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const loadFarmers = async () => {
    try {
      setFarmers(await apiRequest("/farmers?limit=100"));
    } catch (loadError) {
      setError(loadError.message);
    }
  };

  useEffect(() => {
    let active = true;
    apiRequest("/farmers?limit=100")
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

  const saveFarmer = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    setError("");
    setMessage("");
    setIsSaving(true);
    try {
      await apiRequest("/farmers", {
        method: "POST",
        body: JSON.stringify({
          farmerId: values.get("farmerId").trim(),
          fullName: values.get("fullName").trim(),
          estateName: values.get("estateName").trim(),
          village: values.get("village").trim(),
          registrationDate: values.get("registrationDate"),
          contactNumber: values.get("contactNumber").trim(),
          active: true,
        }),
      });
      form.reset();
      setMessage("Farmer saved.");
      await loadFarmers();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="p-8 max-w-5xl mx-auto text-gray-800 font-sans">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Farmer entry</h1>
      <p className="text-gray-500 mb-6">
        Add a farmer or update their basic details.
      </p>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        <button className="px-4 py-2 border rounded text-gray-600 hover:bg-gray-50">
          Production
        </button>
        <button className="px-4 py-2 border rounded bg-[#1b4332] text-white font-medium">
          Farmer
        </button>
        <button className="px-4 py-2 border rounded text-gray-600 hover:bg-gray-50">
          Employee
        </button>
        <button className="px-4 py-2 border rounded text-gray-600 hover:bg-gray-50">
          Sales
        </button>
      </div>

      {/* Form Section */}
      <form
        className="border rounded-lg p-6 mb-8 bg-white shadow-sm"
        onSubmit={saveFarmer}
      >
        <h2 className="text-xl font-semibold mb-6">Add farmer</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-4">
          <div>
            <label
              htmlFor="farmer-id"
              className="block text-sm font-medium mb-1"
            >
              Farmer ID
            </label>
            <input
              id="farmer-id"
              name="farmerId"
              type="text"
              required
              className={inputClass}
            />
          </div>
          <div>
            <label
              htmlFor="farmer-name"
              className="block text-sm font-medium mb-1"
            >
              Full name
            </label>
            <input
              id="farmer-name"
              name="fullName"
              type="text"
              required
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-4">
          <div>
            <label
              htmlFor="farmer-estate"
              className="block text-sm font-medium mb-1"
            >
              Estate / Garden name
            </label>
            <input
              id="farmer-estate"
              name="estateName"
              type="text"
              className={inputClass}
            />
          </div>
          <div>
            <label
              htmlFor="farmer-village"
              className="block text-sm font-medium mb-1"
            >
              Location / Village
            </label>
            <input
              id="farmer-village"
              name="village"
              type="text"
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
          <div>
            <label
              htmlFor="farmer-registration"
              className="block text-sm font-medium mb-1"
            >
              Registration date
            </label>
            <input
              id="farmer-registration"
              name="registrationDate"
              type="date"
              className={inputClass}
            />
          </div>
          <div>
            <label
              htmlFor="farmer-contact"
              className="block text-sm font-medium mb-1"
            >
              Contact number
            </label>
            <input
              id="farmer-contact"
              name="contactNumber"
              type="tel"
              className={inputClass}
            />
          </div>
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={isSaving}
            className="px-4 py-2 bg-[#1b4332] text-white rounded hover:bg-green-900 disabled:opacity-60"
          >
            {isSaving ? "Saving..." : "Save farmer"}
          </button>
          <button
            type="reset"
            onClick={() => {
              setError("");
              setMessage("");
            }}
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

      {/* Recent Entries */}
      <div className="border rounded-lg p-6 bg-white shadow-sm">
        <h2 className="text-lg font-semibold mb-4">My recent entries</h2>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 text-gray-600 text-sm border-b">
              <th className="p-3 font-medium">Farmer</th>
              <th className="p-3 font-medium">Location</th>
              <th className="p-3 font-medium">Last updated</th>
              <th className="p-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="text-sm">
            {farmers.map((farmer) => (
              <tr className="border-b" key={farmer.id}>
                <td className="p-3">
                  {farmer.farmerId} · {farmer.fullName}
                </td>
                <td className="p-3">{farmer.village || "—"}</td>
                <td className="p-3">
                  {farmer.updatedAt
                    ? new Date(farmer.updatedAt).toLocaleDateString()
                    : "—"}
                </td>
                <td className="p-3">
                  {farmer.active === false ? "Inactive" : "Active"}
                </td>
              </tr>
            ))}
            {!farmers.length && (
              <tr>
                <td className="p-3 text-gray-500" colSpan="4">
                  No farmer records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default FarmerEntry;
