import { RioAngraPage } from "@/components/dayoff/RioAngraPage";

/* Raiz do site. Hoje mostra Rio e Angra (o que já está no ar).
   Quando o hub de destinos ficar pronto, ele entra aqui e Rio e Angra
   segue em /rio-angra. Links antigos de orçamento (/#d=...) devem ser
   encaminhados pelo hub para /rio-angra#d=... */
export default function Home() {
  return <RioAngraPage />;
}
