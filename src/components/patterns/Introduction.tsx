import { Icon } from "@/components/icons/Icon";
export function Introduction({ title, intro }: { title: string; intro: string }) {
  return (
    <header className="flex flex-col gap-component-md">
      <Icon name="layers" size="lg" className="text-brand-default" />
      <h1 className="text-4xl leading-tight font-bold">{title}</h1>
      <p className="text-lg leading-relaxed text-foreground-muted">{intro}</p>
    </header>
  );
}
