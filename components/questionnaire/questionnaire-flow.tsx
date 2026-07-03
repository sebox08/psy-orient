"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { StepAge } from "@/components/questionnaire/step-age";
import { StepNeed } from "@/components/questionnaire/step-need";
import { StepUrgency } from "@/components/questionnaire/step-urgency";
import { StepPreference } from "@/components/questionnaire/step-preference";
import type { AgeRange, NeedSlug, Preference } from "@/types/database";

const STEPS = ["age", "besoin", "urgence", "preference"] as const;
type Step = (typeof STEPS)[number];

export function QuestionnaireFlow() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [stepIndex, setStepIndex] = useState(0);
  const [ageRange, setAgeRange] = useState<AgeRange | null>(null);
  const [needSlug, setNeedSlug] = useState<NeedSlug | null>(null);
  const [isUrgent, setIsUrgent] = useState<boolean | null>(null);
  const [preference, setPreference] = useState<Preference | null>(null);

  const currentStep: Step = STEPS[stepIndex]!;
  const progress = ((stepIndex + 1) / STEPS.length) * 100;

  const goNext = () => {
    if (stepIndex < STEPS.length - 1) {
      setStepIndex((i) => i + 1);
    } else {
      submit();
    }
  };

  const goBack = () => {
    if (stepIndex > 0) setStepIndex((i) => i - 1);
  };

  const submit = () => {
    const params = new URLSearchParams(searchParams.toString());
    if (ageRange) params.set("age", ageRange);
    if (needSlug) params.set("besoin", needSlug);
    if (isUrgent !== null) params.set("urgence", String(isUrgent));
    if (preference) params.set("preference", preference);
    router.push(`/structure/resultats?${params.toString()}`);
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      {isUrgent === true && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 flex items-start gap-3 rounded-2xl bg-urgence-50 p-4 dark:bg-urgence-900/20"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-urgence-600" />
          <p className="text-sm text-urgence-700 dark:text-urgence-100">
            Si vous êtes en danger immédiat, appelez le <strong>15</strong> (SAMU) ou le{" "}
            <strong>3114</strong> (prévention du suicide, 24h/24) sans attendre la fin du questionnaire.
          </p>
        </motion.div>
      )}

      <div className="mb-8">
        <div className="mb-2 flex justify-between text-xs font-medium text-muted-foreground">
          <span>
            Étape {stepIndex + 1} sur {STEPS.length}
          </span>
          <span>{Math.round(progress)}%</span>
        </div>
        <Progress value={progress} />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.25 }}
        >
          {currentStep === "age" && <StepAge value={ageRange} onChange={setAgeRange} />}
          {currentStep === "besoin" && <StepNeed value={needSlug} onChange={setNeedSlug} />}
          {currentStep === "urgence" && <StepUrgency value={isUrgent} onChange={setIsUrgent} />}
          {currentStep === "preference" && <StepPreference value={preference} onChange={setPreference} />}
        </motion.div>
      </AnimatePresence>

      <div className="mt-10 flex justify-between">
        <Button variant="ghost" onClick={goBack} disabled={stepIndex === 0}>
          Retour
        </Button>
        <Button
          onClick={goNext}
          disabled={
            (currentStep === "age" && !ageRange) ||
            (currentStep === "besoin" && !needSlug) ||
            (currentStep === "urgence" && isUrgent === null) ||
            (currentStep === "preference" && !preference)
          }
        >
          {stepIndex === STEPS.length - 1 ? "Voir les résultats" : "Suivant"}
        </Button>
      </div>
    </div>
  );
}
