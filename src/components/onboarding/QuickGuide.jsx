import { useState } from "react";
import QuickGuideCard from "./QuickGuideCard";
import SkipGuideConfirm from "./SkipGuideConfirm";
import { QUICK_GUIDE_STEPS } from "./quickGuideSteps";

export default function QuickGuide({ onFinish }) {
  const [index, setIndex] = useState(0);
  const [confirmingSkip, setConfirmingSkip] = useState(false);
  const [dontShowAgain, setDontShowAgain] = useState(true);

  const isLast = index === QUICK_GUIDE_STEPS.length - 1;

  const next = () => {
    if (isLast) {
      onFinish(true);
      return;
    }
    setIndex((i) => i + 1);
  };

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center px-5"
      style={{ backgroundColor: "rgba(0,0,0,0.6)" }}
    >
      {confirmingSkip ? (
        <SkipGuideConfirm
          dontShowAgain={dontShowAgain}
          onToggleDontShow={() => setDontShowAgain((v) => !v)}
          onBack={() => setConfirmingSkip(false)}
          onDone={() => onFinish(dontShowAgain)}
        />
      ) : (
        <QuickGuideCard
          step={QUICK_GUIDE_STEPS[index]}
          index={index}
          total={QUICK_GUIDE_STEPS.length}
          isLast={isLast}
          onNext={next}
          onBack={() => setIndex((i) => Math.max(0, i - 1))}
          onSkip={() => setConfirmingSkip(true)}
        />
      )}
    </div>
  );
}