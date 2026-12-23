import { ActionForm } from "@/components/action-form";
import { Panel } from "@/components/admin/panel";
import { ProductPhoto } from "@/components/shop/product-photo";
import { Button } from "@/components/ui/button";
import { hasCloudinary } from "@/lib/cloudinary";
import { MAX_PHOTOS } from "@/lib/photo-rules";
import { deletePhoto, makeMainPhoto } from "./photo-actions";
import { PhotoUpload } from "./photo-upload";

type Props = { productId: string; photos: { id: string; url: string }[] };

export function Photos({ productId, photos }: Props) {
  return (
    <Panel title="Фото">
      {photos.length > 0 && (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4 xl:grid-cols-2">
          {photos.map((photo, index) => (
            <li key={photo.id} className="flex flex-col items-start gap-2">
              <ProductPhoto
                url={photo.url}
                alt={`Фото ${index + 1}`}
                sizes="160px"
                className="w-full"
              />
              {index === 0 ? (
                <p className="text-sm text-muted-foreground">Головне фото</p>
              ) : (
                <ActionForm action={makeMainPhoto.bind(null, productId, photo.id)}>
                  <Button type="submit" variant="outline" size="sm">
                    Зробити головним
                  </Button>
                </ActionForm>
              )}
              <ActionForm
                action={deletePhoto.bind(null, photo.id)}
                confirm="Видалити це фото назавжди?"
              >
                <Button type="submit" variant="destructive" size="sm">
                  Видалити
                </Button>
              </ActionForm>
            </li>
          ))}
        </ul>
      )}
      {!hasCloudinary() ? (
        <p className="text-sm text-muted-foreground">
          Щоб додавати фото, впишіть CLOUDINARY_URL у файл .env і перезапустіть застосунок.
        </p>
      ) : photos.length < MAX_PHOTOS ? (
        <PhotoUpload productId={productId} />
      ) : (
        <p className="text-sm text-muted-foreground">
          Це максимум: {MAX_PHOTOS} фото. Щоб додати нове, видаліть одне з наявних.
        </p>
      )}
    </Panel>
  );
}
