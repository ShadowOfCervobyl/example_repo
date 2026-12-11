import { Icon } from "@/components/icons/Icon";
import { STRINGS } from "@/content/strings";
import { FeedbackPrompt } from "@/modules/feedback";

/** Demo home page: replace it with the first real screen in phase 2. */
export default function HomePage() {
  return (
    <main
      id="main-content"
      className="mx-auto flex max-w-prose flex-col gap-layout-sm px-component-lg py-layout-md"
    >
      <header className="flex flex-col gap-component-md">
        <Icon name="layers" size="lg" className="text-brand-default" />
        <h1 className="text-4xl leading-tight font-bold">{STRINGS.home.title}</h1>
        <p className="text-lg leading-relaxed text-foreground-muted">{STRINGS.home.intro}</p>
      </header>
      <section aria-labelledby="next-steps" className="flex flex-col gap-component-sm">
        <h2 id="next-steps" className="text-2xl leading-tight font-semibold">
          {STRINGS.home.nextStepsTitle}
        </h2>
        <ol className="flex list-decimal flex-col gap-component-xs pl-component-lg leading-normal">
          {STRINGS.home.nextSteps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>
      <FeedbackPrompt copy={STRINGS.feedback} />
    </main>
  );
}
