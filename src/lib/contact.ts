// Public Renters Club contact already used on rentersclub.in.
// A valid business number configured in Vercel overrides it.
const publishedNumber = "919990061053";
const configuredNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, "");
export const businessNumber =
  configuredNumber && /^91[6-9]\d{9}$/.test(configuredNumber) && configuredNumber !== "919999999999"
    ? configuredNumber
    : publishedNumber;

export function whatsappLink(message: string) {
  return `https://wa.me/${businessNumber}?text=${encodeURIComponent(message)}`;
}
