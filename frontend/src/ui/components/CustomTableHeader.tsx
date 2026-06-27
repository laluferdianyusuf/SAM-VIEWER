interface CustomTableHeaderProps {
  headers: string[];
}

export function CustomTableHeader({ headers }: CustomTableHeaderProps) {
  return (
    <thead>
      <tr className="bg-brand-700 text-white">
        {headers.map((header, idx) => (
          <th
            key={header}
            className={`px-3 py-2.5 text-left text-xs font-semibold tracking-wide ${
              idx === 0 ? "text-center w-12" : ""
            }`}
          >
            {header}
          </th>
        ))}
      </tr>
    </thead>
  );
}
