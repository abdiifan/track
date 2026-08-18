// Placeholder for pages that still need to be migrated from the old
// vanilla-JS files. Keeps routing/nav fully wired end-to-end now, so each
// page can be swapped in one at a time following the Dashboard.jsx pattern
// (see MIGRATION_PLAN.md for the file-by-file mapping and order).
export default function ComingSoon({ title, oldFile }) {
  return (
    <div>
      <div className="pb-4 mb-4 border-b border-border">
        <h1 className="text-[1.4rem] font-extrabold tracking-tight text-blue">
          {title}
        </h1>
      </div>
      <p className="text-muted text-sm leading-relaxed">
        Not yet migrated — currently lives in{" "}
        <code className="bg-surface2 border border-border text-text px-1.5 py-0.5 rounded text-xs font-mono">
          {oldFile}
        </code>{" "}
        in the old app. See MIGRATION_PLAN.md.
      </p>
    </div>
  );
}
