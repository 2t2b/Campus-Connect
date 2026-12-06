import { useState } from "react";
import ClaimsTab from "../components/admin/ClaimsTab";
import ReportsTab from "../components/admin/ReportsTab";
import ListsTab from "../components/admin/ListsTab";

function Admin() {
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

        <div className="mb-6 mt-4 flex flex-wrap gap-1 border-b border-gray-300">
          <button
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

        {tab === "claims" && <ClaimsTab />}
        {tab === "reports" && <ReportsTab />}
        {tab === "lists" && <ListsTab />}
      </div>
    </section>
  );
}

export default Admin;
