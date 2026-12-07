import { getProducts } from "../server/queries";

export async function ProductList() {
  const products = await getProducts();

  if (products.length === 0) {
    return <p className="text-muted">No products yet.</p>;
  }

  return (
    <ul className="list-disc space-y-1 pl-5 text-sm">
      {products.map((p) => (
        <li key={p.id}>{p.name}</li>
      ))}
    </ul>
  );
}
