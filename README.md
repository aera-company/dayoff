# DAYOFF · Ocean Playground

Experiência digital da DAYOFF, marca conceitual de experiências náuticas no Rio de Janeiro e em Angra dos Reis.

**AERA / Concept Project.** DAYOFF não é uma operação comercial. Preços, capacidade e disponibilidade são demonstrativos. Não há reserva, pagamento nem coleta de dados. As imagens foram geradas com IA e o logotipo é provisório.

## Rodar

```bash
npm install
npm run dev     # http://localhost:3110
npm run build
npm test        # cálculos do configurador
```

## Estrutura

- `src/components/dayoff` · seções da página (hero, experience, playground, yacht, configurador, destinos, supply, encerramento)
- `src/config/pricing.ts` · valores, limites e opções demonstrativos do configurador
- `src/config/supply.ts` · coleção DAYOFF Supply, Drop 001
- `src/config/integrations.ts` · pontos de integração futura (WhatsApp, CRM), vazios
- `src/lib/quote.ts` · cálculo do orçamento, com testes em `tools/quote.test.ts`
- `public/media` · mídia otimizada para a web

O filme da marca não está neste repositório.

Next.js 16 · React 19 · Tailwind CSS 4 · Framer Motion · Lenis
