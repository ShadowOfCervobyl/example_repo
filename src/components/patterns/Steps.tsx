import { useId } from "react";
export function Steps({ title, items }: { title: string; items: readonly string[] }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="flex flex-col gap-component-sm">
      <h2 id={id} className="text-2xl leading-tight font-semibold">
        {title}
      </h2>
      <ol className="flex list-decimal flex-col gap-component-xs pl-component-lg leading-normal">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ol>
    </section>
  );
}
