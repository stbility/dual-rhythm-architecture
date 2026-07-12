import ComingSoon from "@/components/ComingSoon";

export default function AdminPage() {
  return (
    <ComingSoon
      title="Admin"
      description="System administration and governance controls."
      features={["User management", "Organization management", "System audit logs", "Canonical compliance", "Deployment status"]}
    />
  );
}
