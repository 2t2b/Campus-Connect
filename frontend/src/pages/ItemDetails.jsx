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
    <article className="mx-auto grid w-[90%] max-w-[1120px] items-start gap-8 py-8 md:grid-cols-2">
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mt-2 whitespace-nowrap font-semibold text-teal-700 hover:underline"
        >
          ← Back
        </button>
        <div className="grid min-h-[220px] min-w-0 flex-1 place-items-center overflow-hidden rounded-xl bg-slate-200 text-gray-500">
          {item.photo_url ? (
            <img
              src={assetUrl(item.photo_url)}
              alt={item.title}
              className="block w-full"
            />
          ) : (
            <span w-full text-center>
              No photo provided
            </span>
          )}
        </div>
      </div>

      <div>
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <span
            className="rounded-lg px-3 py-2 text-xs font-bold text-white"
            style={{
              backgroundColor: isLost ? "#dc2626" : "#16a34a",
            }}
          >
            {isLost ? "Lost" : "Found"}
          </span>
          <StatusBadge status={item.status} />
        </div>

        <h1 className="mb-3 text-3xl font-bold md:text-4xl">{item.title}</h1>

        <p className="max-w-[60ch] text-lg">{item.description}</p>

        <div className="my-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <p className="text-sm text-gray-500">Category</p>
            <p className="font-semibold">{item.category_name}</p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Location</p>
            <p className="font-semibold">
              {item.specific_location || item.location_name || "Not specified"}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">
              {isLost ? "Date lost" : "Date found"}
            </p>
            <p className="font-semibold">{formatDate(item.date_occurred)}</p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Posted by</p>
            <p className="font-semibold">{item.reporter_name}</p>
          </div>
        </div>

        {error && <p className="alert-error">{error}</p>}

        {isLost && item.status === "open" && !isOwner && (
          <div className="mb-4 rounded-lg border border-line border-l-[5px] border-l-ink bg-white p-4">
            {user ? (
              <>
                <strong>Did you find this?</strong> Contact the owner at{" "}
                <a
                  href={`mailto:${item.reporter_email}`}
                  className="underline font-semibold"
                >
                  {item.reporter_email}
                </a>
                .
                <div>
                  <Link
                    to={`/report?type=found&lost_item_id=${item.item_id}`}
                    className="inline-block mt-3 rounded-lg bg-green-900 px-4 py-2 font-semibold text-white hover:opacity-85"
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
          <div className="mb-4 rounded-lg border border-line border-l-[5px] border-l-ink bg-white p-4">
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
            className={`mb-4 rounded-lg border border-line border-l-[5px] bg-white p-4 ${
              claimBorder[claim.status]
            }`}
          >
            <p className="mb-1 font-bold">
              Your claim: <StatusBadge status={claim.status} />
            </p>

            {claim.status === "pending" && (
              <p className="m-0">
                An admin is checking your details. You can track this on{" "}
                <Link to="/my" className="underline font-semibold">
                  My activity
                </Link>
                .
              </p>
            )}

            {claim.status === "approved" && (
              <p className="m-0">Your claim was approved. {claim.admin_note}</p>
            )}

            {claim.status === "rejected" && (
              <p className="m-0">Your claim was rejected. {claim.admin_note}</p>
            )}
          </div>
        )}

        {canClaim && (
          <form
            onSubmit={handleClaim}
            className="mb-4 rounded-xl border border-line bg-white p-4"
          >
            <h2 className="mb-1 text-xl font-bold">Claim this item</h2>

            <p className="mb-3 text-sm text-gray-500">
              Describe details only the owner would know, such as marks,
              contents, or serial numbers. An admin will check them before the
              item is returned.
            </p>

            {claimError && <p className="alert-error font-semibold text-[15px]">{claimError}</p>}

            <textarea
              rows="4"
              required
              value={details}
              onChange={(event) => setDetails(event.target.value)}
              aria-label="Identifying details"
              maxLength={2000}
              className="input mb-3 w-full border border-gray-500 rounded-lg px-2"
            />

            <button
              type="submit"
              disabled={submitting}
              className="btn bg-[#30285e] text-white rounded-lg py-2 px-2 hover:opacity-85"
            >
              {submitting ? "Sending..." : "Submit claim"}
            </button>
          </form>
        )}

        {canManage && (
          <div className="mt-4 flex flex-wrap gap-3">
            {item.status === "closed" ? (
              <button
                type="button"
                onClick={() => handleStatus("open")}
                className="btn border border-black rounded-lg py-2 px-2 font-bold hover:opacity-85"
              >
                Reopen
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleStatus("closed")}
                className="btn border border-black rounded-lg py-2 px-2 font-bold hover:opacity-85"
              >
                Mark as closed
              </button>
            )}

            <button
              type="button"
              onClick={handleDelete}
              className="btn bg-[#A6192E] text-white rounded-lg w-[110px] py-2 hover:opacity-85"
            >
              Delete report
            </button>
          </div>
        )}
      </div>
    </article>
  );
}

export default ItemDetail;
