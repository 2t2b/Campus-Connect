import { Link } from "react-router-dom";
import StatusBadge from "./StatusBadge";
import { assetUrl, formatDate } from "../lib/api";

function ItemCard({ item }) {
  const isLost = item.type === "lost";

  return (
    <Link
      to={`/items/${item.item_id}`}
      className={`relative flex flex-col overflow-hidden rounded-t border border-t-[6px] rounded-b-2xl border-line bg-white text-inherit no-underline transition-transform hover:-translate-y-0.5 ${
        isLost ? "border-t-[#30285e]" : "border-t-[#A6192E]"
      }`}
    >
      <span className="absolute right-2.5 top-2.5 z-10 h-3 w-3 rounded-full border border-line bg-canvas" />

      <div className="grid aspect-[4/3] place-items-center bg-slate-200 text-sm text-gray-500">
        {item.photo_url ? (
          <img
            src={assetUrl(item.photo_url)}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          <span>No photo</span>
        )}
      </div>

      <div className="px-4 pb-4 pt-3">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full px-2 py-px text-xs font-bold text-white ${
              isLost ? "bg-lost" : "bg-found"
            }`}
          >
            {isLost ? "Lost" : "Found"}
          </span>

          {item.status !== "open" && <StatusBadge status={item.status} />}
        </div>

        <h3 className="mb-1 text-base font-bold">{item.title}</h3>
        <p className="m-0 text-sm text-gray-500">
          {item.specific_location
            ? item.specific_location
            : item.location_name
              ? item.location_name
              : "Not specified"}
        </p>
        <p className="m-0 text-sm text-gray-500">
          {item.category_name}, {formatDate(item.date_occurred)}
        </p>
      </div>
    </Link>
  );
}

export default ItemCard;
