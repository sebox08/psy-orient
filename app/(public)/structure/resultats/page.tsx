import type { Metadata } from "next";
import { Suspense } from "react";
import { ResultsView } from "@/components/questionnaire/results-view";

export const metadata: Metadata = {
  title: "Vos résultats d'orientation",
};

export default function ResultatsPage() {
  return (
    <Suspense fallback={null}>
      <ResultsView />
    </Suspense>
  );
}
