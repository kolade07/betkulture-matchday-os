const formatActions = [
  "H1",
  "H2",
  "H3",
  "Bold",
  "Italic",
  "Underline",
  "Bullet list",
  "Numbered list",
  "Quote",
  "Internal link",
  "External link",
  "Table",
  "Divider",
  "Image/media",
  "CTA block",
  "AI tools",
  "Undo",
  "Redo",
];

export function RichTextToolbar() {
  return (
    <div className="rounded-lg border border-stone-200 bg-white p-3 shadow-sm">
      <div className="flex flex-wrap items-center gap-2">
        <select
          aria-label="Heading dropdown"
          className="h-9 rounded-md border border-stone-300 bg-white px-3 text-sm font-medium text-stone-700 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
          defaultValue="Paragraph"
        >
          <option>Paragraph</option>
          <option>H1</option>
          <option>H2</option>
          <option>H3</option>
        </select>

        {formatActions.map((action) => (
          <button
            className="h-9 rounded-md border border-stone-200 bg-stone-50 px-3 text-sm font-semibold text-stone-700 transition hover:bg-stone-100"
            key={action}
            type="button"
          >
            {action}
          </button>
        ))}
      </div>
    </div>
  );
}
