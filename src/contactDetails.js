export const phoneDisplay = '+92 322 9160096';
export const phoneHref = 'tel:+923229160096';

const whatsappBase = 'https://wa.me/923229160096';

export function whatsappUrl(message) {
  return message ? `${whatsappBase}?text=${encodeURIComponent(message)}` : whatsappBase;
}
