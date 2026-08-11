"use client";

import { useState, type FormEvent } from "react";
import { Button, Card } from "@repo/ui";

interface CheckoutFormData {
  fullName: string;
  taxId: string;
}

export function CheckoutForm() {
  const [formData, setFormData] = useState<CheckoutFormData>({
    fullName: "",
    taxId: "",
  });
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <Card title="¡Listo!">
        <p>Recibimos los datos de {formData.fullName}. Te contactaremos pronto.</p>
      </Card>
    );
  }

  return (
    <Card title="Datos para tu declaración">
      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="fullName">Nombre completo</label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            required
            value={formData.fullName}
            onChange={(event) =>
              setFormData((current) => ({ ...current, fullName: event.target.value }))
            }
          />
        </div>

        <div>
          <label htmlFor="taxId">RFC / Identificación fiscal</label>
          <input
            id="taxId"
            name="taxId"
            type="text"
            required
            value={formData.taxId}
            onChange={(event) =>
              setFormData((current) => ({ ...current, taxId: event.target.value }))
            }
          />
        </div>

        <Button type="submit">Continuar</Button>
      </form>
    </Card>
  );
}
