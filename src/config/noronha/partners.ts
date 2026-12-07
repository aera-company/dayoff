/* LOCAL CONNECTIONS · estrutura para parceiros reais.
   Enquanto um parceiro não autoriza o uso de nome, marca e imagens, a vaga
   aparece como "Em validação" e nada dele é exibido.
   Pousada Zé Maria: incluída por decisão do Tiago em 07/12/2026, só pelo
   NOME, em texto. Sem logotipo, sem fotos da pousada, sem descrição de
   instalações e sem ofertas: isso entra quando a pousada enviar e aprovar. Condições comerciais
   nunca entram neste arquivo nem na página. Para publicar um parceiro:
   preencher `name`, trocar `status` para "confirmado" e apontar `image`. */
export type Partner = { role: string; text: string; name: string | null; status: "validacao" | "confirmado"; image: string | null };

export const PARTNERS: Partner[] = [
  { role: "Hospitalidade", text: "A hospedagem parceira da DAYOFF em Fernando de Noronha.", name: "Pousada Zé Maria", status: "confirmado", image: null },
  { role: "Mergulho", text: "Operadoras credenciadas, instrutores que conhecem cada ponto.", name: null, status: "validacao", image: null },
  { role: "Mar", text: "Barcos, canoas e bicicletas aquáticas de quem vive do mar de Noronha.", name: null, status: "validacao", image: null },
  { role: "Mesa", text: "Cozinhas locais, peixe do dia, mesa posta com tempo.", name: null, status: "validacao", image: null },
];
