/* Pontos de integração futura. Nenhum contato comercial foi inventado:
   enquanto os campos estiverem nulos, o pedido é só demonstrativo. */

export const INTEGRATIONS: {
  whatsappNumber: string | null; // formato internacional, só dígitos
  crmEndpoint: string | null; // POST com o JSON de `QuoteRequest`
} = {
  whatsappNumber: null,
  crmEndpoint: null,
};

export function whatsappUrl(message: string): string | null {
  if (!INTEGRATIONS.whatsappNumber) return null;
  return `https://wa.me/${INTEGRATIONS.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
