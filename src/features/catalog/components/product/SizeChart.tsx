type SizeChartProps = {
  chart: string;
  id?: string;
};

export function parseSizeChart(chart: string) {
  const lines = chart
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const rows = lines
    .filter((line) => line.includes("|"))
    .map((line) => line.split("|").map((cell) => cell.trim()));
  const notes = lines.filter((line) => !line.includes("|"));
  const [head, ...body] = rows;
  return { head: head ?? [], body, notes };
}

export function SizeChart({ chart, id }: SizeChartProps) {
  const { head, body, notes } = parseSizeChart(chart);
  if (!head.length) return null;
  return (
    <div id={id} className="flex flex-col gap-2">
      <div className="border-line overflow-x-auto border">
        <table className="w-full border-collapse text-left text-[12.5px]">
          <thead className="bg-sand">
            <tr>
              {head.map((cell, index) => (
                <th
                  key={index}
                  scope="col"
                  className={`px-3 py-2.5 font-semibold ${index ? "text-center" : "text-muted text-[10.5px] tracking-[0.15em] uppercase"}`}
                >
                  {cell}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {body.map((row, rowIndex) => (
              <tr key={rowIndex} className="border-line border-t">
                {row.map((cell, index) =>
                  index ? (
                    <td key={index} className="px-3 py-2.5 text-center whitespace-pre-line">
                      {cell}
                    </td>
                  ) : (
                    <th key={index} scope="row" className="text-muted px-3 py-2.5 font-normal">
                      {cell}
                    </th>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {notes.map((note, index) => (
        <p key={index} className="text-muted text-[11.5px]">
          {note}
        </p>
      ))}
    </div>
  );
}
