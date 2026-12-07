/* DAYOFF Noronha Edition · regras do roteiro ilustrativo. Tudo configurável.
   São cuidados de planejamento, não orientação médica nem operacional:
   quem valida é o profissional responsável por cada atividade. */

export const RULES = {
  /* Intervalo mínimo entre o fim de um mergulho com cilindro e o voo.
     Referência conservadora de mercado; a operadora de mergulho confirma. */
  noFlyHoursAfterScuba: 24,
  /* Hora assumida do voo de volta e do fim de cada turno (para a conta acima). */
  flightHour: 14,
  slotEndHour: { morning: 12, afternoon: 17, sunset: 18.5, night: 22 } as Record<string, number>,
  /* Atividades de manhã e tarde por dia (pôr do sol e noite não contam). */
  maxActivePerDay: 2,
  /* No dia da chegada nada de manhã; no dia da volta só a manhã. */
  arrivalSlots: ["afternoon", "sunset", "night"],
  departureSlots: ["morning"],
  /* Um mergulho com cilindro por dia. */
  oneScubaPerDay: true,
};
