import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, formatDate } from "../../lib/api";

function ReportsTab() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");

  const loadItems = async () => {
    try {
      const result = await api.getItems({ status: "all" });
      setItems(result.items);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadItems();
  }, []);

  const handleStatusChange = async (id, status) => {
    setError("");

    const formData = new FormData();
    formData.append("status", status);

    try {
      await api.updateItem(id, formData);
      await loadItems();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this report and its claims?")) {
      return;
    }

    setError("");

    try {
      await api.deleteItem(id);
      setItems(items.filter((item) => item.item_id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      {error && (
        <div role="alert" className="alert-error">{error}</div>
      )}

      {items.length === 0 ? (
        <p className="py-10 text-center text-gray-500">No reports yet.</p>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.item_id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-white p-4"
            >
              <div>
                <h3 className="font-bold">
                  <Link to={`/items/${item.item_id}`} className="underline">
                    {item.title}
                  </Link>
                </h3>

                <p className="text-sm text-gray-500">
                  {item.type === "lost" ? "Lost" : "Found"} at {item.location_name} on{" "}
                  {formatDate(item.date_occurred)}, posted by {item.reporter_name}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={item.status}
                  onChange={(event) => handleStatusChange(item.item_id, event.target.value)}
                  aria-label="Item status"
                  className="input w-auto border border-gray-500 py-2.5 px-3 rounded-lg focus:outline-gray-200"
                >
                  <option value="open">Open</option>
                  <option value="claimed">Claimed</option>
                  <option value="closed">Closed</option>
                </select>

                <button
                  type="button"
                  onClick={() => handleDelete(item.item_id)}
                  className="btn btn-danger bg-[#A6192E] text-white rounded-lg py-2 px-3 hover:opacity-85 transition-all duration-200 hover:scale-105 active:scale-95"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ReportsTab;
