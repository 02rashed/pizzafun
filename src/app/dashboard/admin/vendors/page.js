import AdminUsers from "@/components/admin-users";

export default function AdminVendorsPage() {
  return (
    <AdminUsers
      presetRole="vendor"
      title="All Vendors"
      subtitle="Registered food sellers and their Premium status."
    />
  );
}
