import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AddProductForm } from "@/app/products/add-product-form";
import { useCreateProduct } from "@/lib/use-create-product";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn() }),
}));

vi.mock("@/lib/use-create-product", () => ({
  useCreateProduct: vi.fn(),
}));

const mockedUseCreateProduct = vi.mocked(useCreateProduct);

describe("AddProductForm", () => {
  beforeEach(() => {
    mockedUseCreateProduct.mockReset();
  });

  it("shows field-level errors on invalid submit without clearing other fields", async () => {
    mockedUseCreateProduct.mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof useCreateProduct>);

    render(<AddProductForm />);

    fireEvent.change(screen.getByLabelText(/nombre/i), {
      target: { value: "Teclado" },
    });
    fireEvent.change(screen.getByLabelText(/precio/i), {
      target: { value: "-5" },
    });
    fireEvent.click(screen.getByRole("button", { name: /agregar/i }));

    const fieldError = await screen.findByRole("alert");
    expect(fieldError).toHaveTextContent(/el precio debe ser mayor a 0/i);
    expect(screen.getByLabelText(/precio/i)).toHaveAttribute(
      "aria-describedby",
      fieldError.id,
    );
    expect(screen.getByLabelText(/nombre/i)).toHaveValue("Teclado");
  });

  it("disables the submit control while the mutation is pending", () => {
    mockedUseCreateProduct.mockReturnValue({
      mutate: vi.fn(),
      isPending: true,
      isError: false,
    } as unknown as ReturnType<typeof useCreateProduct>);

    render(<AddProductForm />);

    expect(screen.getByRole("button", { name: /agregar/i })).toBeDisabled();
  });

  it("shows a recoverable error state on a failed mutation without discarding entered values", async () => {
    mockedUseCreateProduct.mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
      isError: true,
    } as unknown as ReturnType<typeof useCreateProduct>);

    render(<AddProductForm />);

    fireEvent.change(screen.getByLabelText(/nombre/i), {
      target: { value: "Teclado" },
    });

    await waitFor(() => {
      expect(screen.getByText(/no se pudo crear el producto/i)).toBeInTheDocument();
    });
    expect(screen.getByLabelText(/nombre/i)).toHaveValue("Teclado");
  });
});
