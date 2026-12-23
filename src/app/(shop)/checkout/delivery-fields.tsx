"use client";

import { useState } from "react";
import { SearchSelect } from "@/components/search-select";
import { Button } from "@/components/ui/button";
import { MIN_CITY_QUERY } from "@/lib/delivery-search";
import type { Branch, City } from "@/lib/nova-poshta";
import { Field } from "./field";

const methods = [
  { value: "branch", label: "Відділення або поштомат" },
  { value: "courier", label: "Кур’єр за адресою" },
] as const;

// Sends deliveryMethod, deliveryCity and deliveryAddress with the form.
export function DeliveryFields() {
  const [method, setMethod] = useState<"branch" | "courier">("branch");
  const [manual, setManual] = useState(false);
  const [city, setCity] = useState<City | null>(null);
  const [branch, setBranch] = useState<Branch | null>(null);

  const unavailable =
    city && !manual && !(method === "branch" ? city.hasBranches : city.hasCourier);

  return (
    <fieldset className="flex flex-col gap-4 rounded-lg border p-4">
      <legend className="px-1 font-semibold">Доставка Новою поштою</legend>
      <div className="flex flex-wrap gap-x-6 gap-y-2">
        {methods.map(({ value, label }) => (
          <label key={value} className="flex cursor-pointer items-center gap-2 text-sm">
            <input
              type="radio"
              name="deliveryMethod"
              value={value}
              checked={method === value}
              onChange={() => setMethod(value)}
              className="size-4 accent-foreground"
            />
            {label}
          </label>
        ))}
      </div>

      {manual ? (
        <Field label="Місто або село" name="deliveryCity" maxLength={200} required />
      ) : (
        <>
          <SearchSelect<City>
            label="Місто або село"
            placeholder="Почніть вводити назву"
            endpoint="/api/delivery/cities"
            minLength={MIN_CITY_QUERY}
            value={city}
            onChange={(next) => {
              setCity(next);
              setBranch(null);
            }}
          />
          <input type="hidden" name="deliveryCity" value={city?.name ?? ""} />
        </>
      )}

      {unavailable ? (
        <p role="status" className="text-sm text-destructive">
          {method === "branch"
            ? "Тут немає відділень. Виберіть доставку кур’єром або інше місто."
            : "Сюди кур’єр не їздить. Виберіть відділення або інше місто."}
        </p>
      ) : method === "courier" ? (
        <Field
          key="courier"
          label="Вулиця, будинок, квартира"
          name="deliveryAddress"
          autoComplete="street-address"
          maxLength={250}
          required
        />
      ) : manual ? (
        <Field
          key="branch"
          label="Номер і адреса відділення"
          name="deliveryAddress"
          placeholder="Відділення №1"
          maxLength={250}
          required
        />
      ) : (
        city && (
          <>
            <SearchSelect<Branch>
              key={city.id}
              label="Відділення або поштомат"
              placeholder="Номер або вулиця"
              endpoint={`/api/delivery/branches?city=${city.id}`}
              value={branch}
              onChange={setBranch}
            />
            <input type="hidden" name="deliveryAddress" value={branch?.name ?? ""} />
          </>
        )
      )}

      <Button
        type="button"
        variant="link"
        className="h-auto self-start p-0"
        onClick={() => setManual(!manual)}
      >
        {manual ? "Вибрати зі списку" : "Немає у списку? Ввести вручну"}
      </Button>
    </fieldset>
  );
}
