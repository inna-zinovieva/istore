export type ActionState = { error?: string; message?: string };
export type FormAction = (formData: FormData) => Promise<ActionState>;
