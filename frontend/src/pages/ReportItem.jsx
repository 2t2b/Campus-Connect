import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../lib/api";

function ReportItem() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const lostItemId = searchParams.get("lost_item_id");
  const today = new Date().toISOString().slice(0, 10);

  const [form, setForm] = useState({
    type: searchParams.get("type") === "found" ? "found" : "lost",
    title: "",
    description: "",
    category_id: "",
    location_id: "",
    specific_location: "",
    date_occurred: today,
  });
  const [photo, setPhoto] = useState(null);
  const [categories, setCategories] = useState([]);
  const [locations, setLocations] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const isLost = form.type === "lost";

  // Loads the available categories and locations when the page opens
  useEffect(() => {
    Promise.all([api.getCategories(), api.getLocations()])
      .then(([catRes, locRes]) => {
        setCategories(catRes.categories);
        setLocations(locRes.locations);
      })
      .catch((err) => setError(err.message));
  }, []);

  // Updates the form field based on the input's name
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setFieldErrors({});
    setSaving(true);

    // FormData allows the report to include both text fields and an uploaded photo
    const formData = new FormData();
    Object.entries(form).forEach(([key, val]) =>
      formData.append(key, val.trim()),
    );

    if (photo) formData.append("photo", photo);

    // Links a found-item report to the original lost-item report, if provided
    if (lostItemId) {
      formData.append("related_item_id", lostItemId);
    }

    try {
      const result = await api.addItem(formData);
      navigate(`/items/${result.item_id}`);
    } catch (err) {
      setError(err.message);
      setFieldErrors(err.errors || {});
    }

    setSaving(false);
  };

  return (
    <section className="py-8">
      <form
        onSubmit={handleSubmit}
        className="panel w-[90%] max-w-[640px] mx-auto md:p-8 bg-white"
      >
        <h1 className="text-3xl font-bold text-[#24213f]">
          {isLost ? "Report a lost item" : "Post a found item"}
        </h1>

        <div className="my-4 flex gap-2">
          <button
            type="button"
            onClick={() => setForm({ ...form, type: "lost" })}
            className={`flex-1 rounded-lg border-[1.5px] py-2.5 font-semibold transition-colors cursor-pointer ${
              isLost
                ? "border-[#30285e] bg-[#30285e] text-white"
                : "border-gray-300 bg-white text-gray-800 hover:bg-gray-50"
            }`}
          >
            I lost something
          </button>

          <button
            type="button"
            onClick={() => setForm({ ...form, type: "found" })}
            className={`flex-1 rounded-lg border-[1.5px] py-2.5 font-semibold transition-colors cursor-pointer ${
              !isLost
                ? "border[#A6192E] bg-[#A6192E] text-white"
                : "border-gray-300 bg-white text-gray-800 hover:bg-gray-50"
            }`}
          >
            I found something
          </button>
        </div>

        {error && (
          <p className="alert-error mt-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {error}
          </p>
        )}

        <div className="mt-2">
          <label htmlFor="title" className="font-bold text-sm">
            Item name
          </label>
          <input
            id="title"
            name="title"
            value={form.title}
            onChange={handleChange}
            maxLength={150}
            required
            className="input w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-800 focus:border-black focus:outline-none focus:ring-2 focus:ring-gray-200 text-sm"
            placeholder="Black backpack with a red zipper"
          />
          {fieldErrors.title && (
            <span className="field-error">{fieldErrors.title}</span>
          )}
        </div>

        <div className="mt-4">
          <label htmlFor="description" className="font-bold text-sm">
            Description
          </label>
          <textarea
            id="description"
            name="description"
            rows="4"
            value={form.description}
            onChange={handleChange}
            maxLength={2000}
            required
            className="input w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-800 focus:border-black focus:outline-none focus:ring-2 focus:ring-gray-200 text-sm"
            placeholder={
              isLost
                ? "Colors, brand, marks, and what was inside."
                : "Describe it, but leave out one detail only the owner would know."
            }
          />
          {fieldErrors.description && (
            <span className="field-error">{fieldErrors.description}</span>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 mt-2">
          <div className="field">
            <label htmlFor="category" className="font-bold text-sm">
              Category
            </label>
            <select
              id="category"
              name="category_id"
              value={form.category_id}
              onChange={handleChange}
              required
              className="input w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-800 focus:border-black focus:outline-none focus:ring-2 focus:ring-gray-200 text-sm"
            >
              <option value="">Choose a category</option>
              {categories.map((category) => (
                <option key={category.category_id} value={category.category_id}>
                  {category.name}
                </option>
              ))}
            </select>
            {fieldErrors.category_id && (
              <span className="field-error">{fieldErrors.category_id}</span>
            )}
          </div>

          <div className="field">
            <label htmlFor="location" className="font-bold text-sm">
              Location
            </label>
            <select
              id="location"
              name="location_id"
              value={form.location_id}
              onChange={handleChange}
              required={!form.specific_location}
              className="input w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-800 focus:border-black focus:outline-none focus:ring-2 focus:ring-gray-200 text-sm"
            >
              <option value="">Choose a location</option>
              {locations.map((location) => (
                <option key={location.location_id} value={location.location_id}>
                  {location.name}
                </option>
              ))}
              <option value="other">Other / Specify location</option>
            </select>
            {fieldErrors.location_id && (
              <span className="field-error">{fieldErrors.location_id}</span>
            )}
            {form.location_id === "other" && (
              <input
                type="text"
                name="specific_location"
                value={form.specific_location}
                onChange={handleChange}
                maxLength={255}
                required
                className="input mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-800 focus:border-black focus:outline-none focus:ring-2 focus:ring-gray-200 text-sm"
                placeholder="Enter the specific location"
              />
            )}
          </div>
        </div>

        <div className="field mt-4">
          <label htmlFor="date" className="font-bold text-sm">
            {isLost ? "Date lost" : "Date found"}
          </label>
          <input
            id="date"
            name="date_occurred"
            type="date"
            max={today}
            value={form.date_occurred}
            onChange={handleChange}
            required
            className="input w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-800 focus:border-black focus:outline-none focus:ring-2 focus:ring-gray-200 text-sm"
          />
          {fieldErrors.date_occurred && (
            <span className="field-error">{fieldErrors.date_occurred}</span>
          )}
        </div>

        <div className="field mt-4">
          <label htmlFor="photo" className="font-bold text-sm">
            Photo (optional, up to 5 MB)
          </label>
          <input
            id="photo"
            type="file"
            accept="image/*"
            onChange={(e) => setPhoto(e.target.files[0] || null)}
            className="input w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-800 focus:border-black focus:outline-none focus:ring-2 focus:ring-gray-200 text-sm"
          />
        </div>

        {photo && (
          <img
            src={URL.createObjectURL(photo)}
            alt="Selected item preview"
            className="mb-4 max-w-[220px] rounded-lg"
          />
        )}

        <button
          type="submit"
          disabled={saving}
          className="btn mt-4 px-4 py-2 rounded-lg border border-[#14202e] bg-[#14202e] text-white font-bold hover:opacity-85 transition-all duration-200 hover:scale-105 active:scale-95"
        >
          {saving
            ? "Saving..."
            : isLost
              ? "Report lost item"
              : "Post found item"}
        </button>
      </form>
    </section>
  );
}

export default ReportItem;
