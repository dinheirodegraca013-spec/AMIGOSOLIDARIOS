export type PrototypeFieldKind =
  | "text"
  | "textarea"
  | "select"
  | "date"
  | "number";

export type PrototypeField = {
  id: string;
  label: string;
  kind: PrototypeFieldKind;
  required?: boolean;
  options?: readonly string[];
  placeholder?: string;
  proposed?: boolean;
};

export type PrototypeMetric = {
  label: string;
  value: string;
  note: string;
};

export type PrototypeColumn = {
  id: string;
  label: string;
};

export type PrototypeRecord = {
  id: string;
  values: Readonly<Record<string, string>>;
};

export type PrototypeModule = {
  id: `M${string}`;
  name: string;
  group: string;
  description: string;
  maturity: "base" | "candidate" | "proposed";
  screens: readonly string[];
  metrics: readonly PrototypeMetric[];
  fields: readonly PrototypeField[];
  columns: readonly PrototypeColumn[];
  records: readonly PrototypeRecord[];
  flow: readonly string[];
  actions: readonly string[];
  notice?: string;
};
