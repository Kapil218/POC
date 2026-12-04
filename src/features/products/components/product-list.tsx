import { getProducts } from "../server/queries";

export async function ProductList() {
  const products = await getProducts();
  if (products.length === 0) return <p>No products yet.</p>;
  return (
    <ul className="list-disc pl-5">
      {products.map((p) => (
        <li key={p.id}>{p.name}</li>
      ))}
    </ul>
  );
}
