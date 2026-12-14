export type ReceptionFormId =
  | "F01"
  | "F02"
  | "F03"
  | "F04"
  | "F05"
  | "F06"
  | "F07"
  | "F08";

export type ReceptionFieldId =
  | "registrationDate"
  | "referral"
  | "fullName"
  | "rg"
  | "cpf"
  | "birthDate"
  | "susCard"
  | "address"
  | "neighborhood"
  | "postalCode"
  | "phone"
  | "professional"
  | "equipmentRequested";

export type ReceptionFieldDefinition = {
  readonly id: ReceptionFieldId;
  readonly label: string;
  readonly serverGenerated?: true;
  readonly restricted?: true;
  readonly requiresApprovedAccess?: true;
  readonly visibleByDefault: boolean;
};

export type ReceptionFormDefinition = {
  readonly id: ReceptionFormId;
  readonly name: string;
  readonly version: 1;
  readonly fields: readonly ReceptionFieldDefinition[];
};

const field = (
  id: ReceptionFieldId,
  label: string,
): ReceptionFieldDefinition => ({ id, label, visibleByDefault: true });

const restrictedField = (
  id: "rg" | "cpf" | "susCard",
  label: string,
): ReceptionFieldDefinition => ({
  id,
  label,
  restricted: true,
  requiresApprovedAccess: true,
  visibleByDefault: false,
});

const registrationDate: ReceptionFieldDefinition = {
  id: "registrationDate",
  label: "Data do cadastro",
  serverGenerated: true,
  visibleByDefault: true,
};

const referral = field("referral", "Indicação");
const fullName = field("fullName", "Nome");
const birthDate = field("birthDate", "Data de nascimento");
const address = field("address", "Endereço");
const neighborhood = field("neighborhood", "Bairro");
const postalCode = field("postalCode", "CEP");
const phone = field("phone", "Telefone");
const rg = restrictedField("rg", "RG");
const cpf = restrictedField("cpf", "CPF");
const susCard = restrictedField("susCard", "Cartão SUS");
const professional = field("professional", "Profissional designado");
const equipmentRequested = field(
  "equipmentRequested",
  "Equipamento solicitado",
);

const formDefinitions: ReceptionFormDefinition[] = [
  {
    id: "F01",
    name: "Falar com Santiago",
    version: 1,
    fields: [
      registrationDate,
      referral,
      fullName,
      address,
      neighborhood,
      birthDate,
      phone,
    ],
  },
  {
    id: "F02",
    name: "Falar com Márcia",
    version: 1,
    fields: [
      registrationDate,
      referral,
      fullName,
      rg,
      cpf,
      birthDate,
      susCard,
      address,
      neighborhood,
      postalCode,
      phone,
    ],
  },
  {
    id: "F03",
    name: "Currículos",
    version: 1,
    fields: [
      registrationDate,
      referral,
      fullName,
      address,
      neighborhood,
      birthDate,
      phone,
    ],
  },
  {
    id: "F04",
    name: "Psicologia",
    version: 1,
    fields: [
      registrationDate,
      referral,
      fullName,
      rg,
      cpf,
      birthDate,
      susCard,
      address,
      neighborhood,
      postalCode,
      phone,
      professional,
    ],
  },
  {
    id: "F05",
    name: "Fisioterapia",
    version: 1,
    fields: [
      registrationDate,
      referral,
      fullName,
      rg,
      cpf,
      birthDate,
      susCard,
      address,
      neighborhood,
      postalCode,
      phone,
      professional,
    ],
  },
  {
    id: "F06",
    name: "Psicologia Home Care",
    version: 1,
    fields: [
      registrationDate,
      referral,
      fullName,
      rg,
      cpf,
      birthDate,
      susCard,
      address,
      neighborhood,
      postalCode,
      phone,
      professional,
    ],
  },
  {
    id: "F07",
    name: "Fisioterapia Home Care",
    version: 1,
    fields: [
      registrationDate,
      referral,
      fullName,
      rg,
      cpf,
      birthDate,
      susCard,
      address,
      neighborhood,
      postalCode,
      phone,
      professional,
    ],
  },
  {
    id: "F08",
    name: "Equipamentos hospitalares",
    version: 1,
    fields: [
      registrationDate,
      referral,
      fullName,
      address,
      phone,
      equipmentRequested,
    ],
  },
];

export const receptionFormDefinitions: readonly ReceptionFormDefinition[] =
  Object.freeze(
    formDefinitions.map((form) =>
      Object.freeze({
        ...form,
        fields: Object.freeze(
          form.fields.map((item) => Object.freeze({ ...item })),
        ),
      }),
    ),
  );

export function getReceptionFormDefinition(
  id: ReceptionFormId,
): ReceptionFormDefinition {
  const definition = receptionFormDefinitions.find((form) => form.id === id);
  if (!definition) throw new Error(`Unknown reception form: ${id}`);
  return definition;
}
