import { getProducts } from "../server/queries";

export async function ProductList() {
  const products = await getProducts();

  if (products.length === 0) {
    return <p className="text-sm leading-6 opacity-75">No products yet.</p>;
  }

  return (
    <ul className="list-disc space-y-1 pl-5 text-sm leading-6">
      {products.map((product) => (
        <li key={product.id}>{product.name}</li>
      ))}
    </ul>
  );
}
