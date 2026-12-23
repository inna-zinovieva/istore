"use client";

import { useState } from "react";
import { ActionForm } from "@/components/action-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ActionState } from "@/lib/action-state";
import { MAX_PHOTO_BYTES } from "@/lib/photo-rules";
import { preparePhoto, savePhoto } from "./photo-actions";

async function uploadPhoto(productId: string, file: File): Promise<string | undefined> {
  if (file.size > MAX_PHOTO_BYTES) return "Файл більший за 10 МБ.";
  const { error, upload } = await preparePhoto(productId);
  if (error !== undefined) return error;

  const body = new FormData();
  for (const [name, value] of Object.entries(upload.fields)) body.set(name, value);
  body.set("file", file);
  const response = await fetch(upload.url, { method: "POST", body });
  if (response.status === 400) return "Cloudinary не прийняв файл. Підходять JPG, PNG, WebP, AVIF і HEIC.";
  if (!response.ok) return `Cloudinary відповів помилкою ${response.status}.`;
  return (await savePhoto(productId, upload.fields.public_id)).error;
}

export function PhotoUpload({ productId }: { productId: string }) {
  const [progress, setProgress] = useState("");

  async function upload(formData: FormData): Promise<ActionState> {
    const files = formData
      .getAll("photos")
      .filter((file): file is File => file instanceof File && file.size > 0);
    if (files.length === 0) return { error: "Виберіть фото." };
    try {
      for (const [index, file] of files.entries()) {
        setProgress(`Завантажую ${index + 1} з ${files.length}…`);
        const error = await uploadPhoto(productId, file);
        if (error) return { error: `${file.name}: ${error} Завантажено ${index} з ${files.length}.` };
      }
    } finally {
      setProgress("");
    }
    return { message: `Завантажено фото: ${files.length}.` };
  }

  return (
    <ActionForm action={upload} resetOnSuccess className="flex flex-col items-start gap-3">
      <Label htmlFor="photos">Додати фото (до 10 МБ кожне)</Label>
      <Input id="photos" name="photos" type="file" accept="image/*" multiple required />
      <Button type="submit" variant="outline">
        Завантажити
      </Button>
      {progress && (
        <p role="status" className="text-sm text-muted-foreground">
          {progress}
        </p>
      )}
    </ActionForm>
  );
}
