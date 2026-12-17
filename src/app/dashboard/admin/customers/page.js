import AdminUsers from "@/components/admin-users";

export default function AdminCustomersPage() {
  return (
    <AdminUsers
      presetRole="user"
      title="All Customers"
      subtitle="Registered customer accounts."
    />
  );
}
