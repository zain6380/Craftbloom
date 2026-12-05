import Reveal from "./Reveal.jsx";
import ProductCard from "./ProductCard.jsx";
import "./ProductGrid.css";

export default function ProductGrid({
  products,
  className = "",
  label = "Products",
}) {
  return (
    <div
      className={`product-grid ${className}`.trim()}
      aria-label={label}
    >
      {products.map((product, index) => (
        <Reveal key={product.id} delay={Math.min(index, 5) * 60}>
          <ProductCard product={product} />
        </Reveal>
      ))}
    </div>
  );
}
