
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import StatusBadge from "../StatusBadge";
import { api, assetUrl, formatDate } from "../../lib/api";

function ClaimsTab() {
  const [status, setStatus] = useState("pending");
  const [claims, setClaims] = useState([]);
  const [notes, setNotes] = useState({});
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadClaims = async () => {
    try {
      const result = await api.getClaims(status);
      setClaims(result.claims);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadClaims();
  }, [status]);

  const handleReview = async (id, decision) => {
    setError("");
    setNotice("");

    try {
      await api.reviewClaim(id, decision, notes[id] || "");
      setNotice(`Claim ${decision} successfully.`);
      loadClaims();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <div className="mb-4 flex items-center gap-3">
        <label htmlFor="claim-status" className="font-semibold">
          Show
        </label>

        <select
          id="claim-status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="input rounded-lg border border-gray-300 px-4 py-3 text-gray-800 focus:border-black focus:outline-none focus:ring-2 focus:ring-gray-200 text-sm"
        >
          <option value="pending">Pending claims</option>
          <option value="approved">Approved claims</option>
          <option value="rejected">Rejected claims</option>
        </select>
      </div>

      {notice && <div role="status" className="alert-success">{notice}</div>}
      {error && <div role="alert" className="alert-error">{error}</div>}

      {claims.length === 0 && (
        <p className="py-10 text-center text-gray-500">
          No {status} claims.
        </p>
      )}

      <div className="space-y-4">
        {claims.map((claim) => (
          <div
            key={claim.claim_id}
            className="grid overflow-hidden rounded-xl border border-line bg-white md:grid-cols-2"
          >
            <div className="flex gap-4 bg-slate-50 p-4">
              {claim.photo_url && (
                <img
                  src={assetUrl(claim.photo_url)}
                  alt=""
                  className="h-24 w-24 rounded-lg object-cover"
                />
              )}

              <div>
                <h3 className="font-bold">
                  <Link to={`/items/${claim.item_id}`} className="underline">
                    {claim.item_title}
                  </Link>
                </h3>

                <p>{claim.item_description}</p>

                <p className="text-sm text-gray-500">
                  {claim.category_name} at {claim.location_name},
                  {" "}found {formatDate(claim.date_occurred)} by {claim.finder_name}
                </p>
              </div>
            </div>

            <div className="p-4">
              <p className="mb-1 text-sm text-gray-500">
                Claim by {claim.claimant_name} ({claim.claimant_email}) on{" "}
                {formatDate(claim.created_at)}
              </p>

              <blockquote className="my-2 mb-4 rounded border-l-4 border-pending px-3 py-2 border-l-[#A6192E] bg-[#F6E8EA]">
                {claim.identifying_details}
              </blockquote>

              {claim.status === "pending" ? (
                <>
                  <input
                    value={notes[claim.claim_id] || ""}
                    onChange={(e) =>
                      setNotes({
                        ...notes,
                        [claim.claim_id]: e.target.value,
                      })
                    }
                    maxLength={500}
                    placeholder="Note to the claimant (optional)"
                    className="input mb-3 border border-gray-300 w-full px-3 py-2 rounded-lg focus:outline-gray-200"
                  />

                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => handleReview(claim.claim_id, "approved")}
                      className="btn btn-found bg-[#30285e] text-white rounded-lg py-2 px-3"
                    >
                      Approve claim
                    </button>

                    <button
                      onClick={() => handleReview(claim.claim_id, "rejected")}
                      className="btn btn-danger bg-[#A6192E] text-white rounded-lg py-2 px-3"
                    >
                      Reject claim
                    </button>
                  </div>
                </>
              ) : (
                <p>
                  <StatusBadge status={claim.status} /> {claim.admin_note}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ClaimsTab;
