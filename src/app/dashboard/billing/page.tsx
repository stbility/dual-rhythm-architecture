import ComingSoon from "@/components/ComingSoon";

export default function BillingPage() {
  return (
    <ComingSoon
      title="Billing"
      description="Manage your Stripe billing, invoices, and payment methods."
      features={["Payment methods", "Invoice history", "Subscription management", "Usage tracking", "Tax documents"]}
    />
  );
}
