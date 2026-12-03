export default function TagList({ items }: { items: string[] }) {
  return (
    <ul lang="en" className="flex flex-wrap gap-2">
      {items.map((item) => (
        <li key={item} className="rounded-md bg-mist px-2.5 py-1 text-sm font-medium">
          {item}
        </li>
      ))}
    </ul>
  );
}
