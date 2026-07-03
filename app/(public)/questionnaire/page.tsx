import type { Metadata } from "next";
import { Suspense } from "react";
import { QuestionnaireFlow } from "@/components/questionnaire/questionnaire-flow";

export const metadata: Metadata = {
  title: "Questionnaire d'orientation",
  description: "Répondez à quelques questions pour être orienté vers la structure de santé mentale adaptée.",
};

export default function QuestionnairePage() {
  return (
    <Suspense fallback={null}>
      <QuestionnaireFlow />
    </Suspense>
  );
}
