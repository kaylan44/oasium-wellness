import { PrimaryLink } from "@/components/admin/parts";

export default function AdminNotFound() {
  return (
    <div className="max-w-xl">
      <h1 className="text-4xl">This record no longer exists</h1>
      <p className="text-mushroom-dark mt-4 mb-6 leading-relaxed">
        Demo data is replaced every night, so older links stop working.
      </p>
      <PrimaryLink href="/admin">Back to the overview</PrimaryLink>
    </div>
  );
}
