import ComingSoon from "@/components/ComingSoon";

export default function DownloadsPage() {
  return (
    <ComingSoon
      title="Downloads"
      description="Access your generated PDF reports and exported data files."
      features={["PDF report downloads", "CSV data export", "JSON data export", "Assessment snapshots"]}
    />
  );
}
