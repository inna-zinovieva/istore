"use client";

import { Combobox } from "@base-ui/react/combobox";
import { useEffect, useId, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Option = { id: string; name: string };

type Props<T extends Option> = {
  label: string;
  placeholder?: string;
  value: T | null;
  onChange: (value: T | null) => void;
  // Returns the matching options as JSON; the typed text is added as "q"
  endpoint: string;
  minLength?: number;
};

// A text field that searches on the server and lets the person pick from the results.
export function SearchSelect<T extends Option>({
  label,
  placeholder,
  value,
  onChange,
  endpoint,
  minLength = 0,
}: Props<T>) {
  const id = useId();
  const [text, setText] = useState(value?.name ?? "");
  const [result, setResult] = useState<{ query: string; items: T[]; failed?: boolean }>();
  const [open, setOpen] = useState(false);

  // After a choice the field holds its full name; show the whole list again instead
  const query = text === value?.name ? "" : text.trim();
  const tooShort = query.length < minLength;

  useEffect(() => {
    if (!open || tooShort) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const url = new URL(endpoint, window.location.origin);
        url.searchParams.set("q", query);
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) throw new Error(String(response.status));
        setResult({ query, items: await response.json() });
      } catch {
        if (!controller.signal.aborted) setResult({ query, items: [], failed: true });
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [endpoint, open, query, tooShort]);

  const ready = !tooShort && result?.query === query;
  const items = ready ? result.items : [];
  let status = "";
  if (tooShort) status = `Введіть щонайменше ${minLength} літери.`;
  else if (!ready) status = "Шукаю…";
  else if (result.failed) status = "Пошук зараз не працює. Введіть адресу вручну.";
  else if (items.length === 0) status = "Нічого не знайдено.";

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Combobox.Root
        items={items}
        filter={null}
        value={value}
        onValueChange={onChange}
        inputValue={text}
        onInputValueChange={setText}
        open={open}
        onOpenChange={setOpen}
        itemToStringLabel={(item: T) => item.name}
        isItemEqualToValue={(a: T, b: T) => a.id === b.id}
        autoHighlight
      >
        <Combobox.Input id={id} placeholder={placeholder} autoComplete="off" render={<Input />} />
        <Combobox.Portal>
          <Combobox.Positioner sideOffset={4} className="z-50 outline-none">
            <Combobox.Popup className="max-h-[min(20rem,var(--available-height))] w-(--anchor-width) overflow-y-auto rounded-lg border bg-background p-1 text-sm shadow-md">
              <Combobox.Status className="px-2 py-1.5 text-muted-foreground empty:hidden">
                {status}
              </Combobox.Status>
              <Combobox.List>
                {(item: T) => (
                  <Combobox.Item
                    key={item.id}
                    value={item}
                    className="cursor-pointer rounded-md px-2 py-2 break-words outline-none data-highlighted:bg-muted data-selected:font-medium"
                  >
                    {item.name}
                  </Combobox.Item>
                )}
              </Combobox.List>
            </Combobox.Popup>
          </Combobox.Positioner>
        </Combobox.Portal>
      </Combobox.Root>
    </div>
  );
}
