/**
 * Candidate logistics statuses from the M15 catalog.
 *
 * This list validates labels only. It does not approve transitions, clinical
 * outcomes, access, or persistence; those remain behind institutional gates.
 */
export const M15_OPERATIONAL_STATUSES = [
  "Agendado",
  "Equipe designada",
  "Em deslocamento",
  "Equipe no local",
  "Em atendimento",
  "Concluído",
  "Beneficiário ausente",
  "Endereço incorreto",
  "Cancelado",
  "Reagendado",
  "Não realizado",
] as const;

export type M15OperationalStatus = (typeof M15_OPERATIONAL_STATUSES)[number];

export function isM15OperationalStatus(
  value: unknown,
): value is M15OperationalStatus {
  return (
    typeof value === "string" &&
    M15_OPERATIONAL_STATUSES.some((status) => status === value)
  );
}
