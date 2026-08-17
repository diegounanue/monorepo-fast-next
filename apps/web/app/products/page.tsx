import type { Metadata } from "next";
import { getProducts } from "@/lib/bff-client";
import { AddProductForm } from "./add-product-form";
import { ProductTable } from "./product-table";
import styles from "./products.module.css";

export const metadata: Metadata = {
  title: "Productos",
};

export default async function ProductsPage() {
  const products = await getProducts();

  return (
    <main className={styles.page}>
      <section aria-labelledby="products-heading">
        <div className={styles.sectionHead}>
          <p className={styles.eyebrow}>Catálogo · {products.length} productos</p>
          <h1 id="products-heading" className={styles.heading}>
            Productos
          </h1>
        </div>
        <ProductTable products={products} />
      </section>
      <section aria-labelledby="add-product-heading">
        <div className={styles.sectionHead}>
          <p className={styles.eyebrow}>Nuevo componente</p>
          <h2 id="add-product-heading" className={styles.heading}>
            Agregar producto
          </h2>
        </div>
        <AddProductForm />
      </section>
    </main>
  );
}
