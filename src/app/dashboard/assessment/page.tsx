import ComingSoon from "@/components/ComingSoon";

export default function AssessmentPage() {
  return (
    <ComingSoon
      title="The OSS Index Assessment"
      description="Run the 20-indicator assessment to calculate your organization's structural stability score."
      features={[
        "20 indicators across 4 dimensions",
        "ER - Execution Rhythm (5 indicators)",
        "PR - Pressure Regulation (5 indicators)",
        "RI - Recovery Integrity (5 indicators)",
        "A - Acceleration Intensity (5 indicators)",
        "Live preview with real-time scoring",
        "Automatic risk zone classification",
        "Early warning trap detection",
      ]}
    />
  );
}
