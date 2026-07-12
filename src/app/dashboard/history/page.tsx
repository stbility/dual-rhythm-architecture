import ComingSoon from "@/components/ComingSoon";

export default function HistoryPage() {
  return (
    <ComingSoon
      title="History &amp; Trends"
      description="Immutable historical records of all assessments. Track The OSS Index trends over time."
      features={["Permanent assessment history", "Trend analysis (delta/delta time)", "Yellow Alert (>8% change)", "Red Alert (>15% change)", "Multi-period comparison", "Audit trail"]}
    />
  );
}
