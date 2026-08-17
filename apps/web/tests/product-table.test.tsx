import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ProductTable } from "@/app/products/product-table";

describe("ProductTable", () => {
  it("renders one row per product with its name and price", () => {
    render(
      <ProductTable
        products={[
          { id: 1, nombre: "Teclado Mecánico", precio: 80 },
          { id: 2, nombre: "Mouse Inalámbrico", precio: 45 },
        ]}
      />,
    );

    expect(screen.getByText("Teclado Mecánico")).toBeInTheDocument();
    expect(screen.getByText("80")).toBeInTheDocument();
    expect(screen.getByText("Mouse Inalámbrico")).toBeInTheDocument();
    expect(screen.getByText("45")).toBeInTheDocument();
    expect(screen.getAllByRole("row")).toHaveLength(3); // header + 2 products
  });

  it("shows an empty-state message when there are no products", () => {
    render(<ProductTable products={[]} />);

    expect(screen.getByText(/no hay productos/i)).toBeInTheDocument();
  });

  it("exposes Nombre and Precio as column headers for assistive tech", () => {
    render(<ProductTable products={[{ id: 1, nombre: "Teclado Mecánico", precio: 80 }]} />);

    expect(screen.getByRole("columnheader", { name: "Nombre" })).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "Precio" })).toBeInTheDocument();
  });
});
