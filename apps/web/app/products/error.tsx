"use client";

import { useEffect } from "react";

interface ProductsErrorProps {
  error: Error;
  reset: () => void;
}

export default function ProductsError({ error, reset }: ProductsErrorProps) {
  useEffect(() => {
    console.error("No se pudo cargar el catálogo de productos", error);
  }, [error]);

  return (
    <main>
      <section aria-labelledby="products-error-heading">
        <h1 id="products-error-heading">No pudimos cargar los productos</h1>
        <p>Ocurrió un error al conectar con el servidor. Intenta de nuevo.</p>
        <button type="button" onClick={reset}>
          Reintentar
        </button>
      </section>
    </main>
  );
}
