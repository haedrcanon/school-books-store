import CheckoutForm from "@/components/CheckoutForm";
import { getCatalogForCheckout } from "@/lib/store";

export default async function CheckoutPage() {
  const data = await getCatalogForCheckout();

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <CheckoutForm stages={data.stages} />
    </section>
  );
}
