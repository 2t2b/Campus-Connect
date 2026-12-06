import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import ItemCard from "../components/ItemCard";
import { api } from "../lib/api";
import { useAuth } from "../context/AuthContext";

function Browse() {
  const [searchParams] = useSearchParams();
  const { user, openLogin } = useAuth();

  // Stores the values selected in the search and filter fields
  const [filters, setFilters] = useState({
    search: "",
    type: "",
    category_id: "",
    location_id: "",
    specific_location: "",
    date_from: "",
    date_to: "",
  });

  // Stores items, categories, and locations retrieved from the database and tracks loading status and error messages
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Gets the item type from the URL and applies it as a filter
  useEffect(() => {
    const urlType = searchParams.get("type") || "";
    setFilters((prev) => ({
      ...prev,
      type: urlType,
    }));
  }, [searchParams]);

  // Fetches categories and locations when the page loads
  useEffect(() => {
    api
      .getCategories()
      .then((result) => setCategories(result.categories))
      .catch((err) => setError(err.message));

    api
      .getLocations()
      .then((result) => setLocations(result.locations))
      .catch((err) => setError(err.message));
  }, []);

  // Fetches items whenever the selected filters change waits before sending the search request
  useEffect(() => {
    const timer = setTimeout(() => {
      api
        .getItems(filters)
        .then((result) => {
          setItems(result.items);
          setError("");
        })
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false));
    }, 250);

    // Cancels the previous timer if the filters change
    return () => clearTimeout(timer);
  }, [filters]);

  // Updates the filter based on the name of the changed input
  const handleChange = (event) => {
    setFilters({
      ...filters,
      [event.target.name]: event.target.value,
    });
  };

  return (
    <div className="w-[90%] max-w-[1120px] mx-auto py-8">
      <section className="max-w-2xl pb-8">
        <h1 className="text-3xl md:text-5xl font-bold text-[#29264a]">
          Lost something? Found something? Start here.
        </h1>

        <p className="text-[#4b5563] text-lg mt-3">
          Browse reports from schools, offices, malls, terminals, and
          neighborhoods, or add your own.
        </p>

        <div className="flex flex-wrap gap-3 mt-5">
          {/* Shows report links for logged-in users and login buttons for guests */}
          {user ? (
            <>
              <Link
                to="/report?type=lost"
                className="btn btn-lost bg-[#30285e] px-4 py-2 rounded-lg text-white hover:opacity-85 font-bold transition-all duration-200 hover:scale-105 active:scale-95"
              >
                I lost something
              </Link>

              <Link
                to="/report?type=found"
                className="btn btn-lost bg-[#A6192E] px-4 py-2 rounded-lg text-white hover:bg-[#861323] font-bold transition-all duration-200 hover:scale-105 active:scale-95"
              >
                I found something
              </Link>
            </>
          ) : (
            <>
              <button
                onClick={openLogin}
                className="btn btn-lost bg-[#30285e] px-4 py-2 rounded-lg text-white hover:opacity-85 font-bold transition-all duration-200 hover:scale-105 active:scale-95"
              >
                I lost something
              </button>

              <button
                onClick={openLogin}
                className="btn btn-lost bg-[#A6192E] px-4 py-2 rounded-lg text-white hover:bg-[#861323] font-bold transition-all duration-200 hover:scale-105 active:scale-95"
              >
                I found something
              </button>
            </>
          )}
        </div>
      </section>

      <div className="grid gap-6 md:grid-cols-[350px_1fr] items-start">
        {/* Sidebar containing the search and filter options */}
        <aside className="panel p-4 md:sticky md:top-20 bg-white space-y-4 rounded-xl shadow-sm">
          <div className="field flex flex-col gap-1">
            <label className="text-sm font-semibold text-gray-700">
              Search
            </label>
            <input
              name="search"
              value={filters.search}
              onChange={handleChange}
              placeholder="Wallet, keys, bottle..."
              className="input w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-800 focus:border-teal-700 focus:outline-none text-sm"
            />
          </div>

          <div className="field">
            <label className="text-sm font-semibold text-gray-700">Type</label>
            <select
              name="type"
              value={filters.type}
              onChange={handleChange}
              className="input w-full rounded-lg border border-gray-300 px-3 py-3 text-gray-800 focus:border-teal-700 focus:outline-none text-sm"
            >
              <option value="">Lost and found</option>
              <option value="lost">Lost only</option>
              <option value="found">Found only</option>
            </select>
          </div>

          <div className="field">
            <label className="text-sm font-semibold text-gray-700">
              Category
            </label>
            <select
              name="category_id"
              value={filters.category_id}
              onChange={handleChange}
              className="input w-full rounded-lg border border-gray-300 px-3 py-3 text-gray-800 focus:border-teal-700 focus:outline-none text-sm"
            >
              <option value="">All categories</option>

              {/* Creates an option for each category retrieved from the database */}
              {categories.map((category) => (
                <option key={category.category_id} value={category.category_id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label className="text-sm font-semibold text-gray-700">
              Location
            </label>
            <select
              name="location_id"
              value={filters.location_id}
              onChange={handleChange}
              className="input w-full rounded-lg border border-gray-300 px-3 py-3 text-gray-800 focus:border-teal-700 focus:outline-none text-sm"
            >
              <option value="">All locations</option>

              {/* Creates an option for each location retrieved from the database */}
              {locations.map((location) => (
                <option key={location.location_id} value={location.location_id}>
                  {location.name}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label className="text-sm font-semibold text-gray-700">
              Others / Specify location
            </label>
            <input
              name="specific_location"
              value={filters.specific_location}
              onChange={handleChange}
              placeholder="e.g. Room 1, Library, Canteen"
              className="input w-full rounded-lg border border-gray-300 px-3 py-3 text-gray-800 focus:border-teal-700 focus:outline-none text-sm"
            />
          </div>

          {/* Date range filters */}
          <div className="grid grid-cols-2 gap-3">
            <div className="field">
              <label className="text-sm font-semibold text-gray-700">
                From
              </label>
              <input
                name="date_from"
                type="date"
                value={filters.date_from}
                onChange={handleChange}
                className="input w-full rounded-lg border border-gray-300 px-3 py-3 text-gray-800 focus:border-teal-700 focus:outline-none text-sm"
              />
            </div>

            <div className="field">
              <label className="text-sm font-semibold text-gray-700">To</label>
              <input
                name="date_to"
                type="date"
                value={filters.date_to}
                onChange={handleChange}
                className="input w-full rounded-lg border border-gray-300 px-3 py-3 text-gray-800 focus:border-teal-700 focus:outline-none text-sm"
              />
            </div>
          </div>

          {/* Resets all filters to their default values */}
          <button
            onClick={() =>
              setFilters({
                search: "",
                type: "",
                category_id: "",
                location_id: "",
                specific_location: "",
                date_from: "",
                date_to: "",
              })
            }
            className="w-full btn btn-lost bg-[#A6192E] px-4 py-2 rounded-lg text-white hover:opacity-85 font-bold transition-all duration-200 hover:scale-105 active:scale-95"
          >
            Clear filters
          </button>
        </aside>

        {/* Displays the filtered item results */}
        <section>
          <h2 className="mb-5 text-2xl font-bold text-[#29264a]">
            {filters.type === "found"
              ? "Found Items"
              : filters.type === "lost"
                ? "Lost Items"
                : "Lost and Found Items"}
          </h2>

          {/* Displays error message if the request fails */}
          {error && (
            <p className="alert-error mb-4 rounded-lg border border-red-300/80 bg-red-50/80 px-4 py-3 text-sm text-red-900">
              {error}
            </p>
          )}

          {/* Displays loading message while items are being fetched */}
          {loading && <p className="text-center py-10">Loading items...</p>}

          {/* Displays message when no items match the selected filters */}
          {!loading && !error && items.length === 0 && (
            <p className="py-10 text-center text-gray-500 text-sm">
              No items match these filters. Try a wider search, or report the
              item yourself.
            </p>
          )}

          {/* Creates ItemCard for every item returned by the API */}
          <div className="grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-4">
            {items.map((item) => (
              <ItemCard key={item.item_id} item={item} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

export default Browse;
