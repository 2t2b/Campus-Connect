import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ItemCard from "../components/ItemCard";
import StatusBadge from "../components/StatusBadge";
import { api, formatDate } from "../lib/api";

function MyActivity() {
  const [tab, setTab] = useState("reports");
  const [items, setItems] = useState([]);
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetches the user's reports and claims at the same time
  const loadActivity = async () => {
    try {
      const [itemResult, claimResult] = await Promise.all([
        api.getMyItems(),
        api.getMyClaims(),
      ]);

      setItems(itemResult.items);
      setClaims(claimResult.claims);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadActivity();
  }, []);

  // Cancels a pending claim and refreshes the activity list
  const handleCancel = async (id) => {
    setError("");

    try {
      await api.cancelClaim(id);
      await loadActivity();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return <p className="py-20 text-center">Loading your activity...</p>;
  }

  return (
    <section className="mx-auto w-[90%] max-w-[1120px] py-8">
      <h1 className="text-3xl md:text-4xl font-bold text-[#24213f]">
        My activity
      </h1>

      {/* Tabs */}
      <div className="my-4 flex gap-2 border-b border-gray-300">
        <button
          onClick={() => setTab("reports")}
          className={`border-b-[3px] px-4 py-3 font-semibold ${
            tab === "reports"
              ? "border-[#5944B5] text-[#5944B5]"
              : "border-transparent text-gray-500"
          }`}
        >
          My reports ({items.length})
        </button>

        <button
          onClick={() => setTab("claims")}
          className={`border-b-[3px] px-4 py-3 font-semibold ${
            tab === "claims"
              ? "border-[#5944B5] text-[#5944B5]"
              : "border-transparent text-gray-500"
          }`}
        >
          My claims ({claims.length})
        </button>
      </div>

      {error && (
        <p className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-[#A6192E]">
          {error}
        </p>
      )}

      {tab === "reports" &&
        (items.length === 0 ? (
          <p className="py-10 text-center text-gray-500">
            You haven't reported anything yet.{" "}
            <Link
              to="/report"
              className="font-semibold text-[#A6192E] underline"
            >
              Report an item
            </Link>
          </p>
        ) : (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-4">
            {items.map((item) => (
              <ItemCard key={item.item_id} item={item} />
            ))}
          </div>
        ))}

      {tab === "claims" &&
        (claims.length === 0 ? (
          <p className="py-10 text-center text-gray-500">
            You haven't claimed anything yet. Browse found items to start a
            claim.
          </p>
        ) : (
          <div className="space-y-3">
            {claims.map((claim) => (
              <div
                key={claim.claim_id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
              >
                <div>
                  <h3 className="font-bold text-[#24213f]">
                    <Link
                      to={`/items/${claim.item_id}`}
                      className="hover:text-[#5944B5] hover:underline"
                    >
                      {claim.item_title}
                    </Link>
                  </h3>

                  <p className="text-sm text-gray-500">
                    Claimed on {formatDate(claim.created_at)} at{" "}
                    {claim.location_name}
                  </p>

                  {claim.admin_note && (
                    <p className="mt-1 text-sm text-gray-600">
                      Admin note: {claim.admin_note}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={claim.status} />

                  {claim.status === "pending" && (
                    <button
                      type="button"
                      onClick={() => handleCancel(claim.claim_id)}
                      className="rounded-lg border border-[#A6192E] px-4 py-2 text-sm font-semibold text-[#A6192E] transition hover:bg-[#A6192E] hover:text-white"
                    >
                      Cancel claim
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ))}
    </section>
  );
}

export default MyActivity;
