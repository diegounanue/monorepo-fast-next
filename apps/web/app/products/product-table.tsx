import type { Product } from "@/lib/bff-client";
import styles from "./products.module.css";

interface ProductTableProps {
  products: Product[];
}

export function ProductTable({ products }: ProductTableProps) {
  if (products.length === 0) {
    return <p className={styles.emptyState}>No hay productos todavía.</p>;
  }

  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead>
          <tr className={styles.headerRow}>
            <th className={`${styles.headerCell} ${styles.indexHeaderCell}`}>#</th>
            <th className={styles.headerCell}>Nombre</th>
            <th className={styles.headerCell}>Precio</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product, index) => (
            <tr key={product.id}>
              <td className={styles.indexCell}>{String(index + 1).padStart(2, "0")}</td>
              <td className={styles.bodyCell}>{product.nombre}</td>
              <td className={styles.bodyCell}>
                <span className={styles.priceBadge}>{product.precio}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
