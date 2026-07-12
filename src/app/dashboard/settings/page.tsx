import ComingSoon from "@/components/ComingSoon";

export default function SettingsPage() {
  return (
    <ComingSoon
      title="Settings"
      description="Manage your profile, organization, and notification preferences."
      features={["Profile settings", "Organization settings", "Notification preferences", "API keys", "Security settings"]}
    />
  );
}
