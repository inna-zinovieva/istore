"use client";

import { startTransition, useActionState, type ComponentProps } from "react";
import { unstable_rethrow } from "next/navigation";
import type { ActionState, FormAction } from "@/lib/action-state";

type Props = Omit<ComponentProps<"form">, "action" | "onSubmit"> & {
  action: FormAction;
  // Question to ask before running the action
  confirm?: string;
  resetOnSuccess?: boolean;
};

type Submission = { form: HTMLFormElement; data: FormData };

// Uses onSubmit instead of the form's action, because React clears an action
// form after every submit, which would lose the input when there is an error.
export function ActionForm({ action, confirm, resetOnSuccess, children, ...props }: Props) {
  const [state, submit, pending] = useActionState(
    async (_previous: ActionState, { form, data }: Submission): Promise<ActionState> => {
      try {
        const result = await action(data);
        if (resetOnSuccess && !result.error) form.reset();
        return result;
      } catch (error) {
        unstable_rethrow(error);
        return { error: "Не вдалося зберегти. Перевірте з’єднання й спробуйте ще раз." };
      }
    },
    {},
  );

  return (
    <form
      {...props}
      method="post"
      onSubmit={(event) => {
        event.preventDefault();
        if (pending || (confirm && !window.confirm(confirm))) return;
        const form = event.currentTarget;
        const data = new FormData(form);
        startTransition(() => submit({ form, data }));
      }}
    >
      <fieldset disabled={pending} className="contents">
        {children}
      </fieldset>
      {state.error && (
        <p role="alert" className="basis-full text-sm text-destructive">
          {state.error}
        </p>
      )}
      {state.message && (
        <p role="status" className="basis-full text-sm text-muted-foreground">
          {state.message}
        </p>
      )}
    </form>
  );
}
