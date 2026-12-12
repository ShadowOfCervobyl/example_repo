import { PageFrame } from "@/components/patterns/PageFrame";
import { Introduction } from "@/components/patterns/Introduction";
import { Steps } from "@/components/patterns/Steps";
import { STRINGS } from "@/content/strings";
import { FeedbackPrompt } from "@/modules/feedback";

export default function HomePage() {
  const { home, feedback } = STRINGS;
  return (
    <PageFrame>
      <Introduction title={home.title} intro={home.intro} />
      <Steps title={home.nextStepsTitle} items={home.nextSteps} />
      <FeedbackPrompt copy={feedback} />
    </PageFrame>
  );
}
