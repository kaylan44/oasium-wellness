import { ButtonLink } from "@/components/ui/button-link";

export default function NotFound() {
  return (
    <main className="shell py-28">
      <h1 className="text-title">This page does not exist</h1>
      <p className="text-mushroom-dark mt-5">It may have moved, or the address may be incomplete.</p>
      <ButtonLink href="/" className="mt-8">
        Back to the homepage
      </ButtonLink>
    </main>
  );
}
