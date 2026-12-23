// Cloudinary makes a copy of the photo in this width and in the best format for the browser.
export function photoAtWidth(url: string, width: number) {
  return url.replace("/image/upload/", `/image/upload/f_auto,q_auto,c_limit,w_${width}/`);
}
