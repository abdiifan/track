// Placeholder for pages that still need to be migrated from the old
// vanilla-JS files. Keeps routing/nav fully wired end-to-end now, so each
// page can be swapped in one at a time following the Dashboard.jsx pattern
// (see MIGRATION_PLAN.md for the file-by-file mapping and order).
export default function ComingSoon({ title, oldFile }) {
  return (
    <div className="text-slate-500">
      <h1 className="text-2xl font-semibold text-slate-800 mb-2">{title}</h1>
      <p>
        Not yet migrated — currently lives in{" "}
        <code className="bg-slate-100 px-1 rounded">{oldFile}</code> in the
        old app. See MIGRATION_PLAN.md.
      </p>
    </div>
  );
}
