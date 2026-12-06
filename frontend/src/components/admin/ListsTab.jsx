import { useEffect, useState } from "react";
import { api } from "../../lib/api";

const LOCATION_TYPES = ["school", "office", "mall", "terminal", "park", "neighborhood", "other"];

const EMPTY_LOCATION = { name: "", type: "other", city: "" };

function ListsTab() {
  const [categories, setCategories] = useState([]);
  const [locations, setLocations] = useState([]);
  const [categoryName, setCategoryName] = useState("");
  const [location, setLocation] = useState(EMPTY_LOCATION);
  const [error, setError] = useState("");

  const loadLists = async () => {
    try {
      const [categoryResult, locationResult] = await Promise.all([
        api.getCategories(),
        api.getLocations(),
      ]);
      setCategories(categoryResult.categories);
      setLocations(locationResult.locations);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadLists();
  }, []);

  const handleAddCategory = async (event) => {
    event.preventDefault();
    setError("");

    try {
      await api.addCategory({ name: categoryName });
      setCategoryName("");
      await loadLists();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteCategory = async (id) => {
    setError("");

    try {
      await api.deleteCategory(id);
      await loadLists();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAddLocation = async (event) => {
    event.preventDefault();
    setError("");

    try {
      await api.addLocation(location);
      setLocation(EMPTY_LOCATION);
      await loadLists();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteLocation = async (id) => {
    setError("");

    try {
      await api.deleteLocation(id);
      await loadLists();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      {error && (
        <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 w-[420px]">{error}</div>
      )}

      <div className="grid items-start gap-4 md:grid-cols-2">
        <section className="bg-white px-3 py-4 rounded-lg">
          <h2 className="text-xl font-bold mb-3">Categories</h2>

          <form onSubmit={handleAddCategory} className="flex gap-2">
            <input
              value={categoryName}
              onChange={(event) => setCategoryName(event.target.value)}
              placeholder="New category"
              maxLength={60}
              required
              className="input w-full px-2 py-2 rounded-lg focus:outline-gray-500 border border-gray-500"
            />

            <button type="submit" className="btn shrink-0 bg-[#30285e] text-white rounded-lg py-2 px-3 hover:opacity-85 transition-all duration-200 hover:scale-105 active:scale-95">Add category</button>
          </form>

          <ul className="m-0 mt-4 list-none p-0">
            {categories.map((category) => (
              <li
                key={category.category_id}
                className="flex items-center justify-between border-b border-line py-2"
              >
                {category.name}

                <button
                  type="button"
                  onClick={() => handleDeleteCategory(category.category_id)}
                  className="text-danger underline text-red-500"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="bg-white px-3 py-4 rounded-lg">
          <h2 className="text-xl font-bold mb-3">Locations</h2>

          <form onSubmit={handleAddLocation} className="space-y-2">
            <input
              value={location.name}
              onChange={(event) => setLocation({ ...location, name: event.target.value })}
              placeholder="Location name"
              maxLength={120}
              required
              className="input w-full px-2 py-2 rounded-lg focus:outline-gray-500 border border-gray-500  "
            />

            <div className="grid grid-cols-2 gap-2">
              <select
                value={location.type}
                onChange={(event) => setLocation({ ...location, type: event.target.value })}
                aria-label="Location type"
                className="input w-full px-2 py-2 rounded-lg focus:outline-gray-500 border border-gray-500"
              >
                {LOCATION_TYPES.map((type) => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>

              <input
                value={location.city}
                onChange={(event) => setLocation({ ...location, city: event.target.value })}
                placeholder="City (optional)"
                maxLength={80}
                className="input w-full px-2 py-2 rounded-lg focus:outline-gray-500 border border-gray-500"
              />
            </div>

            <button type="submit" className="btn shrink-0 bg-[#30285e] text-white rounded-lg py-2 px-3 hover:opacity-85 transition-all duration-200 hover:scale-105 active:scale-95">Add location</button>
          </form>

          <ul className="m-0 mt-4 list-none p-0">
            {locations.map((item) => (
              <li
                key={item.location_id}
                className="flex items-center justify-between gap-2 border-b border-line py-2"
              >
                <span>
                  {item.name}{" "}
                  <span className="text-sm text-gray-500">
                    ({item.type}{item.city ? `, ${item.city}` : ""})
                  </span>
                </span>

                <button
                  type="button"
                  onClick={() => handleDeleteLocation(item.location_id)}
                  className="text-danger underline text-red-500"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

export default ListsTab;
