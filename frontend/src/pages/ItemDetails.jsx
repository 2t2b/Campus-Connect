import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import StatusBadge from "../components/StatusBadge";
import { api, assetUrl, formatDate } from "../lib/api";
import { useAuth } from "../context/AuthContext";

function ItemDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, openLogin } = useAuth();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [details, setDetails] = useState("");
  const [claimError, setClaimError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Retrieves the item details from the database using its ID
  const loadItem = async () => {
    try {
      const result = await api.getItem(id);
      setItem(result.item);
      setError("");
    } catch (err) {
      setError(err.message);
    }

    setLoading(false);
  };

  useEffect(() => {
    loadItem();
  }, [id, user?.id]);

  // Submits the claim and reloads the item to display its updated claim status
  const handleClaim = async (event) => {
    event.preventDefault();
    setClaimError("");
    setSubmitting(true);

    try {
      await api.submitClaim(item.item_id, details);
      setDetails("");
      await loadItem();
    } catch (err) {
      setClaimError(err.errors?.identifying_details || err.message);
    }

    setSubmitting(false);
  };

  // Updates the item's status and refreshes its details
  const handleStatus = async (status) => {
    setError("");

    try {
      await api.updateItemStatus(item.item_id, status);
      await loadItem();
    } catch (err) {
      setError(err.message);
    }
  };

  // Asks for confirmation before permanently deleting the report
  const handleDelete = async () => {
    if (!window.confirm("Delete this report? This cannot be undone.")) {
      return;
    }

    try {
      await api.deleteItem(item.item_id);
      navigate("/");
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center">
        <p>Loading item...</p>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="mx-auto w-[90%] max-w-[1120px] py-8">
        <p className="alert-error">{error || "Item not found."}</p>
      </div>
    );
  }

  // Determines who can claim, manage, or update the item
  const isLost = item.type === "lost";
  const isOwner = user && user.id === item.user_id;
  const canManage = isOwner || (user && user.role === "admin");
  const claim = item.my_claim;

  const canClaim =
    !isLost &&
    item.status === "open" &&
    user &&
    !isOwner &&
    (!claim || claim.status === "rejected");

  const claimBorder = {
    pending: "border-l-pending",
    approved: "border-l-found",
    rejected: "border-l-danger",
  };

   return (
    <div className="mx-auto w-[90%] max-w-[1120px] py-8">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="mb-4 font-semibold text-teal-700 hover:underline"
      >
        ← Back
      </button>

      <article className="grid items-start gap-8 md:grid-cols-2">
        {/* Photo */}
        <div className="grid aspect-[4/4] w-full place-items-center overflow-hidden rounded-2xl bg-slate-200 text-gray-500 md:sticky md:top-24">
          {item.photo_url ? (
            <img
              src={assetUrl(item.photo_url)}
              alt={item.title}
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="text-center">No photo provided</span>
          )}
        </div>

        <div className="space-y-5 rounded-2xl bg-white p-6 shadow-sm md:p-8">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span
                className="rounded-lg px-3 py-1.5 text-xs font-bold text-white"
                style={{ backgroundColor: isLost ? "#dc2626" : "#16a34a" }}
              >
                {isLost ? "Lost" : "Found"}
              </span>
              <StatusBadge status={item.status} />
            </div>

            <h1 className="text-2xl font-bold leading-tight text-[#24213f] md:text-3xl">
              {item.title}
            </h1>

            <p className="mt-2 max-w-[60ch] text-base leading-relaxed text-gray-700">
              {item.description}
            </p>
          </div>

          {/* Info grid: labels sit tight above their values */}
          <dl className="grid grid-cols-1 gap-x-8 gap-y-4 border-y border-gray-100 py-5 sm:grid-cols-2">
            <div>
              <dt className="text-sm text-gray-500">Category</dt>
              <dd className="mt-0.5 font-semibold">{item.category_name}</dd>
            </div>

            <div>
              <dt className="text-sm text-gray-500">Location</dt>
              <dd className="mt-0.5 font-semibold">
                {item.specific_location || item.location_name || "Not specified"}
              </dd>
            </div>

            <div>
              <dt className="text-sm text-gray-500">
                {isLost ? "Date lost" : "Date found"}
              </dt>
              <dd className="mt-0.5 font-semibold">
                {formatDate(item.date_occurred)}
              </dd>
            </div>

            <div>
              <dt className="text-sm text-gray-500">Posted by</dt>
              <dd className="mt-0.5 font-semibold">{item.reporter_name}</dd>
            </div>
          </dl>

          {error && <p className="alert-error">{error}</p>}

          {isLost && item.status === "open" && !isOwner && (
            <div className="rounded-lg border border-line border-l-[5px] border-l-ink bg-slate-50 p-4 leading-relaxed">
              {user ? (
                <>
                  <strong>Did you find this?</strong> Contact the owner at{" "}
                  <a
                    href={`mailto:${item.reporter_email}`}
                    className="font-semibold underline"
                  >
                    {item.reporter_email}
                  </a>
                  .
                  <div>
                    <Link
                      to={`/report?type=found&lost_item_id=${item.item_id}`}
                      className="mt-3 inline-block rounded-lg bg-green-900 px-4 py-2 font-semibold text-white hover:opacity-85"
                    >
                      Report Found Item
                    </Link>
                  </div>
                </>
              ) : (
                <>
                  Did you find this?{" "}
                  <button
                    type="button"
                    onClick={openLogin}
                    className="font-semibold underline"
                  >
                    Log in
                  </button>{" "}
                  to see how to contact the owner.
                </>
              )}
            </div>
          )}

          {!isLost && item.status === "open" && !user && (
            <div className="rounded-lg border border-line border-l-[5px] border-l-ink bg-slate-50 p-4 leading-relaxed">
              Is this yours?{" "}
              <button
                type="button"
                onClick={openLogin}
                className="font-semibold underline"
              >
                Log in
              </button>{" "}
              to submit a claim.
            </div>
          )}

          {claim && (
            <div
              className={`rounded-lg border border-line border-l-[5px] bg-slate-50 p-4 leading-relaxed ${
                claimBorder[claim.status]
              }`}
            >
              <p className="mb-2 flex flex-wrap items-center gap-2 font-bold">
                Your claim: <StatusBadge status={claim.status} />
              </p>

              {claim.status === "pending" && (
                <p>
                  An admin is checking your details. You can track this on{" "}
                  <Link to="/my" className="font-semibold underline">
                    My activity
                  </Link>
                  .
                </p>
              )}

              {claim.status === "approved" && (
                <p>Your claim was approved. {claim.admin_note}</p>
              )}

              {claim.status === "rejected" && (
                <p>Your claim was rejected. {claim.admin_note}</p>
              )}
            </div>
          )}

          {canClaim && (
            <form
              onSubmit={handleClaim}
              className="space-y-3 rounded-xl border border-line bg-slate-50 p-4"
            >
              <div>
                <h2 className="text-xl font-bold">Claim this item</h2>
                <p className="mt-1 text-sm leading-relaxed text-gray-500">
                  Describe details only the owner would know, such as marks,
                  contents, or serial numbers. An admin will check them before
                  the item is returned.
                </p>
              </div>

              {claimError && (
                <p className="alert-error text-[15px] font-semibold">
                  {claimError}
                </p>
              )}

              <textarea
                rows="4"
                required
                value={details}
                onChange={(event) => setDetails(event.target.value)}
                aria-label="Identifying details"
                maxLength={2000}
                className="input w-full rounded-lg border border-gray-400 px-3 py-2"
              />

              <button
                type="submit"
                disabled={submitting}
                className="btn rounded-lg bg-[#30285e] px-4 py-2 text-white hover:opacity-85"
              >
                {submitting ? "Sending..." : "Submit claim"}
              </button>
            </form>
          )}

          {canManage && (
            <div className="flex flex-wrap gap-3">
              {item.status === "closed" ? (
                <button
                  type="button"
                  onClick={() => handleStatus("open")}
                  className="btn rounded-lg border border-black px-4 py-2 font-bold hover:opacity-85"
                >
                  Reopen
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleStatus("closed")}
                  className="btn rounded-lg border border-black px-4 py-2 font-bold hover:opacity-85"
                >
                  Mark as closed
                </button>
              )}

              <button
                type="button"
                onClick={handleDelete}
                className="btn rounded-lg bg-[#A6192E] px-4 py-2 text-white hover:opacity-85"
              >
                Delete report
              </button>
            </div>
          )}
        </div>
      </article>
    </div>
  );
}

export default ItemDetail;