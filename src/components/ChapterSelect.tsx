import C from '../lib/content';

interface Props {
  id: string;
  value: string;
  onChange: (v: string) => void;
  bank: { 0: string }[];
}

export default function ChapterSelect({ id, value, onChange, bank }: Props) {
  const counts: Record<string, number> = {};
  bank.forEach((x) => (counts[x[0]] = (counts[x[0]] ?? 0) + 1));
  return (
    <>
      <label htmlFor={id} className="counter">Chapter</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="all">All chapters ({bank.length})</option>
        {C.CH.filter((c) => counts[c.id]).map((c) => (
          <option key={c.id} value={c.id}>
            {c.name} ({counts[c.id]})
          </option>
        ))}
      </select>
    </>
  );
}
