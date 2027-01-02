import { useEffect, useState } from "react";
import { apiRequest } from "../../lib/api";

const SalesEntry = () => {
  const [sales, setSales] = useState([]);
  const [editingSale, setEditingSale] = useState(null);
  const [amounts, setAmounts] = useState({ quantityKg: "", unitPriceLkr: "" });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const reloadSales = async () => {
    try {
      setSales(await apiRequest("/sales?limit=100"));
    } catch (loadError) {
      setError(loadError.message);
    }
  };

  useEffect(() => {
    let active = true;
    apiRequest("/sales?limit=100")
      .then((records) => {
        if (active) setSales(records);
      })
      .catch((loadError) => {
        if (active) setError(loadError.message);
      });
    return () => {
      active = false;
    };
  }, []);

  const updateAmounts = (event) => {
    setAmounts((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const saveSale = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const quantityKg = Number(values.get("quantityKg"));
    const unitPriceLkr = Number(values.get("unitPriceLkr"));
    setError("");
    setMessage("");
    setIsSaving(true);
    try {
      await apiRequest(
        editingSale ? `/sales/${encodeURIComponent(editingSale.id)}` : "/sales",
        {
          method: editingSale ? "PATCH" : "POST",
          body: JSON.stringify({
            saleDate: values.get("saleDate"),
            batchId: values.get("batchId").trim(),
            teaType: values.get("teaType"),
            marketType: values.get("marketType"),
            marketCountry: values.get("marketCountry").trim(),
            customerName: values.get("customerName").trim(),
            quantityKg,
            unitPriceLkr,
            totalLkr: quantityKg * unitPriceLkr,
          }),
        },
      );
      form.reset();
      setAmounts({ quantityKg: "", unitPriceLkr: "" });
      setMessage(editingSale ? "Sale updated." : "Sale saved.");
      setEditingSale(null);
      await reloadSales();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setIsSaving(false);
    }
  };

  const editSale = (sale) => {
    setEditingSale(sale);
    setAmounts({
      quantityKg: String(sale.quantityKg ?? ""),
      unitPriceLkr: String(sale.unitPriceLkr ?? ""),
    });
    setError("");
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteSale = async (sale) => {
    if (!window.confirm(`Delete sale for batch ${sale.batchId}?`)) return;
    setError("");
    setMessage("");
    try {
      await apiRequest(`/sales/${encodeURIComponent(sale.id)}`, {
        method: "DELETE",
      });
      if (editingSale?.id === sale.id) {
        setEditingSale(null);
        setAmounts({ quantityKg: "", unitPriceLkr: "" });
      }
      setSales((current) => current.filter((item) => item.id !== sale.id));
      setMessage("Sale deleted.");
    } catch (deleteError) {
      setError(deleteError.message);
    }
  };

  const total =
    Number(amounts.quantityKg || 0) * Number(amounts.unitPriceLkr || 0);
  const formatMoney = (value) =>
    new Intl.NumberFormat().format(Number(value) || 0);

  return (
    <div className="p-8 max-w-5xl mx-auto text-gray-800 font-sans">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Sales entry</h1>
      <p className="text-gray-500 mb-6">
        Record a sale against a production batch.
      </p>

      <form
        key={editingSale?.id ?? "new-sale"}
        className="border rounded-lg p-6 mb-8 bg-white shadow-sm"
        onSubmit={saveSale}
      >
        <h2 className="text-xl font-semibold mb-6">
          {editingSale ? "Edit sale" : "Add sale"}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-4">
          <label className="block text-sm font-medium">
            Sale date
            <input
              name="saleDate"
              type="date"
              required
              defaultValue={
                editingSale?.saleDate ?? new Date().toISOString().slice(0, 10)
              }
              className="mt-1 w-full border border-gray-300 rounded p-2"
            />
          </label>
          <label className="block text-sm font-medium">
            Batch ID
            <input
              name="batchId"
              type="text"
              required
              defaultValue={editingSale?.batchId ?? ""}
              placeholder="Enter production batch number"
              className="mt-1 w-full border border-gray-300 rounded p-2"
            />
          </label>
          <label className="block text-sm font-medium">
            Tea type
            <select
              name="teaType"
              defaultValue={editingSale?.teaType ?? "black"}
              required
              className="mt-1 w-full border border-gray-300 rounded p-2"
            >
              <option value="black">Black tea</option>
              <option value="green">Green tea</option>
              <option value="white">White tea</option>
              <option value="other">Other</option>
            </select>
          </label>
          <label className="block text-sm font-medium">
            Market type
            <select
              name="marketType"
              defaultValue={editingSale?.marketType ?? "export"}
              required
              className="mt-1 w-full border border-gray-300 rounded p-2"
            >
              <option value="local">Local</option>
              <option value="export">Export</option>
            </select>
          </label>
          <label className="block text-sm font-medium">
            Market / country
            <input
              name="marketCountry"
              type="text"
              defaultValue={editingSale?.marketCountry ?? ""}
              className="mt-1 w-full border border-gray-300 rounded p-2"
            />
          </label>
          <label className="block text-sm font-medium">
            Customer / market name
            <input
              name="customerName"
              type="text"
              defaultValue={editingSale?.customerName ?? ""}
              className="mt-1 w-full border border-gray-300 rounded p-2"
            />
          </label>
          <label className="block text-sm font-medium">
            Quantity (kg)
            <input
              name="quantityKg"
              type="number"
              min="0.01"
              step="0.01"
              required
              value={amounts.quantityKg}
              onChange={updateAmounts}
              className="mt-1 w-full border border-gray-300 rounded p-2"
            />
          </label>
          <label className="block text-sm font-medium">
            Unit price (LKR / kg)
            <input
              name="unitPriceLkr"
              type="number"
              min="0.01"
              step="0.01"
              required
              value={amounts.unitPriceLkr}
              onChange={updateAmounts}
              className="mt-1 w-full border border-gray-300 rounded p-2"
            />
          </label>
        </div>
        <p className="mb-4 border border-gray-200 bg-gray-50 p-3 text-sm">
          Total: {formatMoney(amounts.quantityKg)} kg × LKR{" "}
          {formatMoney(amounts.unitPriceLkr)} = LKR {formatMoney(total)}
        </p>
        <div className="flex gap-3">
          <button
            type="submit"
            disabled={isSaving}
            className="px-4 py-2 bg-[#1b4332] text-white rounded disabled:opacity-60"
          >
            {isSaving ? "Saving..." : editingSale ? "Update sale" : "Save sale"}
          </button>
          <button
            type="button"
            onClick={(event) => {
              event.currentTarget.form.reset();
              setEditingSale(null);
              setAmounts({ quantityKg: "", unitPriceLkr: "" });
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
        <h2 className="text-lg font-semibold mb-4">Sales records</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-180 text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-600 text-sm border-b">
                <th className="p-3 font-medium">Sale date</th>
                <th className="p-3 font-medium">Batch</th>
                <th className="p-3 font-medium">Tea</th>
                <th className="p-3 font-medium">Market</th>
                <th className="p-3 font-medium">Quantity</th>
                <th className="p-3 font-medium">Total (LKR)</th>
                <th className="p-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {sales.map((sale) => (
                <tr className="border-b" key={sale.id}>
                  <td className="p-3">{sale.saleDate}</td>
                  <td className="p-3">{sale.batchId}</td>
                  <td className="p-3">{sale.teaType}</td>
                  <td className="p-3">{sale.marketType}</td>
                  <td className="p-3">{formatMoney(sale.quantityKg)} kg</td>
                  <td className="p-3">
                    {formatMoney(
                      sale.totalLkr ??
                        Number(sale.quantityKg) * Number(sale.unitPriceLkr),
                    )}
                  </td>
                  <td className="p-3">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => editSale(sale)}
                        className="text-[#1b4332] hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteSale(sale)}
                        className="text-red-700 hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!sales.length && (
                <tr>
                  <td className="p-3 text-gray-500" colSpan="7">
                    No sales records found.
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

export default SalesEntry;
