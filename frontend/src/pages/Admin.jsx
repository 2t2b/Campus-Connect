import { useState } from "react";
import ClaimsTab from "../components/admin/ClaimsTab";
import ReportsTab from "../components/admin/ReportsTab";
import ListsTab from "../components/admin/ListsTab";

function Admin() {
  // Stores the currently selected dashboard tab
  const [tab, setTab] = useState("claims");

  return (
    <section className="min-h-screen py-8">
      <div className="mx-auto w-[90%] max-w-[1120px]">
        <h1 className="text-3xl md:text-4xl font-bold text-[#24213f]">
          Admin Dashboard
        </h1>

        <p className="mt-2 text-gray-600">
          Verify claims and keep reports, categories, and locations in order.
        </p>

        {/* Tab buttons for switching between dashboard sections */}
        <div className="mb-6 mt-4 flex flex-wrap gap-1 border-b border-gray-300">
          <button
            // Changes the active tab to claims
            onClick={() => setTab("claims")}
            className={`border-b-[3px] px-4 py-2.5 font-semibold ${
              tab === "claims"
                ? "border-[#5944B5] text-[#5944B5]"
                : "border-transparent text-gray-500"
            }`}
          >
            Claims
          </button>

          <button
            // Changes the active tab to reports
            onClick={() => setTab("reports")}
            className={`border-b-[3px] px-4 py-2.5 font-semibold ${
              tab === "reports"
                ? "border-[#5944B5] text-[#5944B5]"
                : "border-transparent text-gray-500"
            }`}
          >
            All reports
          </button>

          <button
            // Changes the active tab to categories and locations
            onClick={() => setTab("lists")}
            className={`border-b-[3px] px-4 py-2.5 font-semibold ${
              tab === "lists"
                ? "border-[#5944B5] text-[#5944B5]"
                : "border-transparent text-gray-500"
            }`}
          >
            Categories and locations
          </button>
        </div>

        {/* Displays only the component that matches the selected tab */}
        {tab === "claims" && <ClaimsTab />}
        {tab === "reports" && <ReportsTab />}
        {tab === "lists" && <ListsTab />}
      </div>
    </section>
  );
}

export default Admin;
