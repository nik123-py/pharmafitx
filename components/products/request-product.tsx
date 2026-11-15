"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { PackagePlus } from "lucide-react";
import { useCart } from "@/store/cart";
import { quantityUnits, sanitiseText, type QuantityUnit } from "@/lib/validations/enquiry";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import { notifyAdd } from "./add-to-enquiry";

const FORMS = ["Tablet", "Capsule", "Syrup", "Suspension", "Injection", "Cream", "Ointment", "Drops", "Powder", "Other"];

function customId() {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  return "custom_" + Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}

/**
 * Lets a buyer add any product to the enquiry by name. Always available, and the
 * main way in when the live catalogue is unavailable, so enquiries keep flowing.
 */
export function RequestProduct({ className, compact = false }: { className?: string; compact?: boolean }) {
  const router = useRouter();
  const add = useCart((s) => s.add);
  const uid = useId();
  const [name, setName] = useState("");
  const [strength, setStrength] = useState("");
  const [form, setForm] = useState("");
  const [qty, setQty] = useState("1000");
  const [unit, setUnit] = useState<QuantityUnit>("Units");
  const [error, setError] = useState<string | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = sanitiseText(name).slice(0, 200);
    const quantity = Math.round(Number(qty));
    if (cleanName.length < 2) return setError("Enter the product name (brand or generic).");
    if (!Number.isFinite(quantity) || quantity < 1) return setError("Enter a quantity of at least 1.");
    setError(null);
    const cleanStrength = sanitiseText(strength).slice(0, 120) || undefined;
    const result = add(
      {
        id: customId(),
        name: cleanName,
        type: "drug",
        ingredients: [],
        strength: cleanStrength,
        dosageForm: form && form !== "Other" ? form : undefined,
      },
      quantity,
      unit,
    );
    notifyAdd(result, cleanName, () => router.push("/cart"));
    if (result !== "full") {
      setName("");
      setStrength("");
      setForm("");
    }
  };

  return (
    <form
      onSubmit={submit}
      noValidate
      className={cn("rounded-3xl border border-line bg-white p-5 sm:p-6", className)}
      aria-labelledby={`${uid}-title`}
    >
      <div className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-accent text-on-accent">
          <PackagePlus className="size-5" strokeWidth={1.8} />
        </span>
        <div>
          <h2 id={`${uid}-title`} className="text-lg font-semibold">
            Request a product by name
          </h2>
          {!compact && (
            <p className="mt-0.5 text-sm text-muted">Know what you need? Add it straight to your enquiry.</p>
          )}
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr]">
        <div className="sm:col-span-2 lg:col-span-1">
          <label htmlFor={`${uid}-name`} className="mb-1.5 block text-xs font-medium text-muted">
            Product name
          </label>
          <input
            id={`${uid}-name`}
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={200}
            placeholder="e.g. Amoxicillin + Clavulanic acid"
            className="field h-11 py-0"
            aria-invalid={error?.startsWith("Enter the product") ? true : undefined}
          />
        </div>
        <div>
          <label htmlFor={`${uid}-strength`} className="mb-1.5 block text-xs font-medium text-muted">
            Strength
          </label>
          <input
            id={`${uid}-strength`}
            value={strength}
            onChange={(e) => setStrength(e.target.value)}
            maxLength={120}
            placeholder="625 mg"
            className="field h-11 py-0"
          />
        </div>
        <div>
          <label htmlFor={`${uid}-form`} className="mb-1.5 block text-xs font-medium text-muted">
            Form
          </label>
          <select id={`${uid}-form`} value={form} onChange={(e) => setForm(e.target.value)} className="field h-11 py-0">
            <option value="">Any</option>
            {FORMS.map((f) => (
              <option key={f}>{f}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`${uid}-qty`} className="mb-1.5 block text-xs font-medium text-muted">
            Quantity
          </label>
          <input
            id={`${uid}-qty`}
            type="number"
            inputMode="numeric"
            min={1}
            value={qty}
            onChange={(e) => setQty(e.target.value)}
            className="field h-11 py-0"
            aria-invalid={error?.startsWith("Enter a quantity") ? true : undefined}
          />
        </div>
        <div>
          <label htmlFor={`${uid}-unit`} className="mb-1.5 block text-xs font-medium text-muted">
            Unit
          </label>
          <select
            id={`${uid}-unit`}
            value={unit}
            onChange={(e) => setUnit(e.target.value as QuantityUnit)}
            className="field h-11 py-0"
          >
            {quantityUnits.map((u) => (
              <option key={u}>{u}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {error ? (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        ) : (
          <p className="text-xs text-muted">Our team confirms the exact product, pack and price with you.</p>
        )}
        <Button type="submit" variant="accent">
          Add to enquiry
        </Button>
      </div>
    </form>
  );
}
