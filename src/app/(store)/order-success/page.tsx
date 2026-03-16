import OrderSuccessClient from "@/components/OrderSuccessClient";

type SearchParamsInput = Promise<{
  order?: string | string[];
  token?: string | string[];
  stage?: string | string[];
  grade?: string | string[];
  price?: string | string[];
}>;

function firstValue(value?: string | string[]) {
  if (Array.isArray(value)) {
    return value[0] ?? "";
  }

  return value ?? "";
}

export default async function OrderSuccessPage({
  searchParams,
}: {
  searchParams: SearchParamsInput;
}) {
  const params = await searchParams;

  return (
    <OrderSuccessClient
      orderNumber={firstValue(params.order) || "BK-UNKNOWN"}
      token={firstValue(params.token)}
      stage={firstValue(params.stage)}
      grade={firstValue(params.grade)}
      price={Number(firstValue(params.price) || "0")}
    />
  );
}