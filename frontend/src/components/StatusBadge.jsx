const STYLES = {
  pending: {
    label: "Pending",
    color: "bg-amber-100 text-amber-800 border-amber-200",
  },
  approved: {
    label: "Approved",
    color: "bg-[#ede9ff] text-[#30285e] border-[#30285e]",
  },
  rejected: {
    label: "Rejected",
    color: "bg-[#F6E8EA] text-[#A6192E] border-[#A6192E] py-2",
  },
  open: {
    label: "Open",
    color: "bg-amber-100 text-amber-800 border-amber-200",
  },
  claimed: {
    label: "Claimed",
    color: "bg-[#30285e] text-white border-[#30285e]",
  },
  closed: {
    label: "Closed",
    color: "bg-slate-100 text-slate-600 border-slate-200",
  },
};

function StatusBadge({ status }) {
  const style = STYLES[status] || {
    label: status,
    color: "bg-slate-100 text-slate-600 border-slate-200",
  };

  return (
    <span
      className={`badge inline-flex items-center rounded-lg border px-3 py-2 text-xs font-semibold ${style.color}`}
    >
      {style.label}
    </span>
  );
}

export default StatusBadge;
