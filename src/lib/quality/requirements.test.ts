import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { validateRequirementDocuments } from "./requirements";

const questions = readFileSync(
  resolve(
    process.cwd(),
    "docs/01-requisitos/matriz-rastreabilidade-Q001-Q250.csv",
  ),
  "utf8",
);
const testPlan = readFileSync(
  resolve(process.cwd(), "docs/05-qualidade/PLANO_DE_TESTES.md"),
  "utf8",
);
const decisionRegister = readFileSync(
  resolve(process.cwd(), "docs/00-governanca/REGISTRO_DECISOES_PENDENTES.md"),
  "utf8",
);
const stageZero = readFileSync(
  resolve(process.cwd(), "docs/00-governanca/ETAPA_00.md"),
  "utf8",
);
const businessRules = readFileSync(
  resolve(process.cwd(), "docs/01-requisitos/REGRAS_DE_NEGOCIO.md"),
  "utf8",
);
const matrixGuide = readFileSync(
  resolve(process.cwd(), "docs/01-requisitos/README-matriz.md"),
  "utf8",
);
const rbacMatrix = readFileSync(
  resolve(process.cwd(), "docs/04-seguranca/MATRIZ_RBAC.md"),
  "utf8",
);
const rbacResourceMap = readFileSync(
  resolve(process.cwd(), "docs/04-seguranca/MAPA_RBAC_RECURSOS_ACOES.md"),
  "utf8",
);
const featureCatalog = readFileSync(
  resolve(process.cwd(), "docs/01-requisitos/CATALOGO_FUNCIONALIDADES.md"),
  "utf8",
);
const systemRequirements = readFileSync(
  resolve(process.cwd(), "docs/01-requisitos/SRS.md"),
  "utf8",
);
const roadmap = readFileSync(
  resolve(process.cwd(), "docs/00-governanca/ROADMAP.md"),
  "utf8",
);
const acceptanceCriteria = readFileSync(
  resolve(process.cwd(), "docs/05-qualidade/CRITERIOS_DE_ACEITE.md"),
  "utf8",
);
const readme = readFileSync(resolve(process.cwd(), "README.md"), "utf8");
const environmentExample = readFileSync(
  resolve(process.cwd(), ".env.example"),
  "utf8",
);
const ciWorkflow = readFileSync(
  resolve(process.cwd(), ".github/workflows/ci.yml"),
  "utf8",
);

describe("document traceability validation", () => {
  it("rejects stale case totals in D00-18 and Etapa 00", () => {
    const governance = { decisionRegister, stageZero };
    const validation = validateRequirementDocuments(
      questions,
      testPlan,
      governance,
    );
    expect(validation.errors).toEqual([]);

    const staleDecisionRegister = decisionRegister.replace(
      /\b\d+(?= IDs de caso únicos\b)/,
      "536",
    );
    expect(
      validateRequirementDocuments(questions, testPlan, {
        ...governance,
        decisionRegister: staleDecisionRegister,
      }).errors,
    ).toContain("O total de casos em D00-18 não corresponde ao catálogo.");

    const staleStageZero = stageZero.replace(/\b\d+(?= IDs únicos\b)/, "524");
    expect(
      validateRequirementDocuments(questions, testPlan, {
        ...governance,
        stageZero: staleStageZero,
      }).errors,
    ).toContain("O resumo de testes da Etapa 00 não corresponde ao catálogo.");
  });

  it("keeps all baseline question and test IDs continuous and the summary accurate", () => {
    expect(validateRequirementDocuments(questions, testPlan)).toEqual({
      errors: [],
      questionCount: 280,
      testCount: 789,
      statuses: { TODO: 721, PASS: 68, BLOQUEADO: 0 },
    });

    const matrixRows = questions
      .split(/\r?\n/)
      .filter((line) => /^Q\d{3};/.test(line));
    const candidateReferencesByRow = matrixRows.map(
      (line) => [...line.matchAll(/\bTC-Q\d{3}\b/g)].length,
    );
    const canonicalReferencesByRow = matrixRows.map((line) => [
      ...line.matchAll(/\bTC\d{3}\b/g),
    ]);
    const traceabilityCounts = {
      questions: matrixRows.length,
      candidateQuestions: candidateReferencesByRow.filter((count) => count > 0)
        .length,
      canonicalQuestions: canonicalReferencesByRow.filter(
        (references) => references.length > 0,
      ).length,
      overlappingQuestions: matrixRows.filter((line) => {
        return /\bTC-Q\d{3}\b/.test(line) && /\bTC\d{3}\b/.test(line);
      }).length,
      uniqueCanonicalCases: new Set(
        canonicalReferencesByRow.flatMap((references) =>
          references.map(([id]) => id),
        ),
      ).size,
    };

    const matrixGuideCountPhrases = [
      `${traceabilityCounts.questions} requisitos`,
      `${traceabilityCounts.candidateQuestions} usam \`TC-Qxxx\``,
      `${traceabilityCounts.canonicalQuestions} citam casos canônicos`,
      `${traceabilityCounts.overlappingQuestions} usam ambos`,
      `${traceabilityCounts.uniqueCanonicalCases} IDs canônicos distintos`,
    ];
    const testPlanCountPhrases = [
      `${traceabilityCounts.questions} requisitos`,
      `${traceabilityCounts.candidateQuestions} usam \`TC-Qxxx\``,
      `${traceabilityCounts.canonicalQuestions} citam IDs canônicos`,
      `${traceabilityCounts.overlappingQuestions} requisitos usam ambos`,
      `${traceabilityCounts.uniqueCanonicalCases} IDs canônicos distintos`,
    ];
    for (const phrase of matrixGuideCountPhrases) {
      expect(matrixGuide).toContain(phrase);
    }
    for (const phrase of testPlanCountPhrases) {
      expect(testPlan).toContain(phrase);
    }
  });

  it("keeps candidate TC-Q cases pending until the requirements are homologated", () => {
    const candidateRow = testPlan
      .split(/\r?\n/)
      .find((line) => line.startsWith("| TC-Q037 |"));
    if (!candidateRow) throw new Error("TC-Q037 fixture not found");
    const approvedCandidateRow = candidateRow.replace("| TODO —", "| PASS —");
    const improperlyApprovedPlan = testPlan.replace(
      candidateRow,
      approvedCandidateRow,
    );

    expect(approvedCandidateRow).not.toBe(candidateRow);
    expect(
      validateRequirementDocuments(questions, improperlyApprovedPlan).errors,
    ).toContain(
      "Os casos candidatos TC-Q devem permanecer TODO até homologação da Etapa 00.",
    );
  });

  it("requires every matrix-reserved candidate case to exist in the detailed plan", () => {
    const candidateRow = testPlan
      .split(/\r?\n/)
      .find((line) => line.startsWith("| TC-Q019 |"));
    if (!candidateRow) throw new Error("TC-Q019 fixture not found");

    const planWithoutCandidate = testPlan
      .replace(candidateRow, "")
      .replace("739 IDs ao todo", "738 IDs ao todo")
      .replace(
        "215 casos candidatos TC-Q001–TC-Q215 documentados",
        "214 casos candidatos TC-Q documentados",
      )
      .replace("671 TODO", "670 TODO");

    expect(planWithoutCandidate).not.toBe(testPlan);
    expect(
      validateRequirementDocuments(questions, planWithoutCandidate).errors,
    ).toContain(
      "Cada requisito Q deve referenciar seu TC-Qnnn reservado ou um TC canônico do plano.",
    );
  });

  it("keeps unhomologated requirement status fields pending", () => {
    const invalidMatrices = [
      questions.replace(';TODO;"Sem evidência;', ';PASS;"Sem evidência;'),
      questions.replace(
        '"Sem evidência; não implementado, testado ou homologado."',
        '"PASS sem homologação"',
      ),
      questions.replace(
        ";TODO_STAGE_00;CANDIDATE_INDIVIDUAL_PENDING_REVIEW",
        ";PASS;CANDIDATE_INDIVIDUAL_PENDING_REVIEW",
      ),
      questions.replace(";CANDIDATE_INDIVIDUAL_PENDING_REVIEW", ";APPROVED"),
    ];

    for (const invalidMatrix of invalidMatrices) {
      expect(invalidMatrix).not.toBe(questions);
      expect(
        validateRequirementDocuments(invalidMatrix, testPlan).errors,
      ).toContain(
        "Os status e evidências da matriz Q devem permanecer pendentes até a homologação da Etapa 00.",
      );
    }
  });

  it("keeps backup, service-wait, and operational indicators aligned to their questions", () => {
    const matrixRow = (id: string) =>
      questions.split(/\r?\n/).find((line) => line.startsWith(`${id};`));
    const planRow = (id: string) =>
      testPlan.split(/\r?\n/).find((line) => line.startsWith(`| ${id} |`));
    const backupTime = matrixRow("Q229");
    const restoreTime = matrixRow("Q230");
    const distinctServices = matrixRow("Q238");
    const cancellations = planRow("TC445");
    const demandVariation = planRow("TC446");
    const complaintsPrivacy = planRow("TC447");

    expect(backupTime).toBeDefined();
    expect(backupTime).not.toContain("proporção de execuções");
    expect(backupTime).toContain("último evento verificável");
    expect(restoreTime).toBeDefined();
    expect(restoreTime).not.toContain(
      "testes de restauração concluídos com resultado aprovado sobre testes planejados",
    );
    expect(restoreTime).toContain("último exercício verificável");
    expect(distinctServices).toBeDefined();
    expect(distinctServices).toContain("service_id");
    expect(distinctServices).toContain(
      "Aceite candidato: no corte, contar pessoas distintas com ao menos duas solicitações simultâneas para dois service_id distintos",
    );
    expect(cancellations).toContain("por serviço e período");
    expect(cancellations).toContain(
      "agrupar cancelamentos institucionais por serviço",
    );
    expect(cancellations).toContain(
      "duas solicitações para o mesmo service_id",
    );
    expect(cancellations).toContain("não satisfazem o critério");
    expect(demandVariation).toContain("por setor");
    expect(demandVariation).toContain("excluir espera interna");
    expect(complaintsPrivacy).toContain("case_handler");
    expect(complaintsPrivacy).toContain("UI/API/view/RPC");
    expect(complaintsPrivacy).toContain("privilégios de coluna");
    expect(complaintsPrivacy).toContain("Células pequenas");
    expect(complaintsPrivacy).toContain("alvo e pessoa impedida");
    expect(complaintsPrivacy).toContain(
      "permissão para conteúdo não concede acesso à identidade",
    );
    expect(complaintsPrivacy).toContain(
      "metas, demanda, capacidade, custos, privacidade, limitações e cobertura",
    );
    expect(complaintsPrivacy).toContain(
      "fonte, data de atualização, cobertura, lacunas e incerteza",
    );
    expect(complaintsPrivacy).toContain(
      "perfis de decisão explicitamente autorizados",
    );
    expect(complaintsPrivacy).toContain("ocultação de incerteza");
    expect(complaintsPrivacy).toContain("resolvidos dentro e fora do prazo");
    expect(complaintsPrivacy).toContain("suspensão e reabertura");
  });

  it("keeps matrix RN and TC references linked to their source catalogs", () => {
    const matrixRuleIds = new Set(
      [...questions.matchAll(/\bRN\d{3}\b/g)].map(([id]) => id),
    );
    const definedRuleIds = new Set(
      [...businessRules.matchAll(/\bRN\d{3}\b/g)].map(([id]) => id),
    );
    const matrixTestIds = new Set(
      [...questions.matchAll(/\bTC\d{3}\b/g)].map(([id]) => id),
    );
    const definedTestIds = new Set(
      [...testPlan.matchAll(/^\|\s*(TC\d{3})\s*\|/gm)].map(([, id]) => id),
    );

    expect([...matrixRuleIds].filter((id) => !definedRuleIds.has(id))).toEqual(
      [],
    );
    expect([...matrixTestIds].filter((id) => !definedTestIds.has(id))).toEqual(
      [],
    );
  });

  it("rejects missing or mismatched requirement-specific test IDs", () => {
    const missingRequirementCase = questions.replace(
      "TC-Q019 reservado, não escrito nem executado.",
      "sem caso de teste reservado.",
    );
    const mismatchedRequirementCase = questions.replace(
      "TC-Q019 reservado, não escrito nem executado.",
      "TC-Q020 reservado, não escrito nem executado.",
    );

    expect(missingRequirementCase).not.toBe(questions);
    expect(mismatchedRequirementCase).not.toBe(questions);
    for (const malformedMatrix of [
      missingRequirementCase,
      mismatchedRequirementCase,
    ]) {
      expect(
        validateRequirementDocuments(malformedMatrix, testPlan).errors,
      ).toContain(
        "Cada requisito Q deve referenciar seu TC-Qnnn reservado ou um TC canônico do plano.",
      );
    }
  });

  it("rejects canonical test IDs absent from the detailed test plan", () => {
    const invalidCanonicalReference = questions.replace("TC415", "TC999");

    expect(invalidCanonicalReference).not.toBe(questions);
    expect(
      validateRequirementDocuments(invalidCanonicalReference, testPlan).errors,
    ).toContain(
      "Cada requisito Q deve referenciar seu TC-Qnnn reservado ou um TC canônico do plano.",
    );
  });

  it("traces readiness to an Auth health probe without claiming database readiness", () => {
    const readinessCase = testPlan
      .split(/\r?\n/)
      .find((line) => /^\| TC522 \|/.test(line));

    expect(readinessCase).toContain("Supabase Auth health");
    expect(readinessCase).toContain("5 s");
    expect(readinessCase).toContain("não confirma disponibilidade do Postgres");
    expect(readinessCase).toContain("PASS — testes da rota 7/7");
    expect(readinessCase).toContain("servidor HTTP loopback");
  });

  it("keeps acceptance-criteria test references linked to the test plan", () => {
    const acceptanceTestIds = new Set(
      [...acceptanceCriteria.matchAll(/\bTC\d{3}\b/g)].map(([id]) => id),
    );
    const definedTestIds = new Set(
      [...testPlan.matchAll(/^\|\s*(TC\d{3})\s*\|/gm)].map(([, id]) => id),
    );

    expect(acceptanceTestIds.size).toBeGreaterThan(0);
    expect(
      [...acceptanceTestIds].filter((id) => !definedTestIds.has(id)),
    ).toEqual([]);
  });

  it("keeps every missing rule-to-question link as an explicit SIGS 2.2 gate", () => {
    const definedRuleIds = new Set(
      [...businessRules.matchAll(/\bRN\d{3}\b/g)].map(([id]) => id),
    );
    const matrixRuleIds = new Set(
      [...questions.matchAll(/\bRN\d{3}\b/g)].map(([id]) => id),
    );
    const unlinkedRules = [...definedRuleIds]
      .filter((id) => !matrixRuleIds.has(id))
      .sort();

    expect(definedRuleIds.size).toBe(100);
    expect(unlinkedRules).toEqual([
      "RN051",
      "RN081",
      "RN082",
      "RN084",
      "RN085",
      "RN086",
      "RN087",
      "RN088",
      "RN089",
      "RN092",
      "RN095",
      "RN096",
      "RN097",
      "RN099",
      "RN100",
    ]);
    expect(matrixGuide).toContain(
      "## Regras transversais sem pergunta gerencial própria",
    );
    expect(matrixGuide).toContain("`RN051` (SIGS exclusivamente interno)");
    expect(matrixGuide).toContain(
      "Gate de rastreabilidade SIGS 2.2: `RN081`, `RN082`, `RN084`–`RN089`, `RN092`, `RN095`–`RN097`, `RN099` e `RN100` ainda não têm vínculo RN→Q aprovado na matriz.",
    );
  });

  it("keeps all 20 RBAC profile codes represented in the permission map", () => {
    const profiles = [
      ...rbacMatrix.matchAll(/^\s+`([A-Z_]+)`(?:\s+\([^)]*\))?\s{2,}/gm),
    ].map(([, profile]) => profile);

    expect(profiles).toHaveLength(20);
    expect(new Set(profiles).size).toBe(20);
    expect(profiles).toContain("COUNCIL_MEMBER");
    expect(
      profiles.filter((profile) => !rbacResourceMap.includes(`\`${profile}\``)),
    ).toEqual([]);
    expect(rbacMatrix).toContain("papéis não herdam permissões uns dos outros");
  });

  it("keeps the pending council-member profile out of module grants", () => {
    const moduleRows = rbacResourceMap
      .split(/\r?\n/)
      .filter((line) => /^\| M\d{2}\b/.test(line));
    const councilRow = rbacMatrix
      .split(/\r?\n/)
      .find((line) => /^\s+`COUNCIL_MEMBER`\s+\(vereador\)\s{2,}/.test(line));

    expect(
      moduleRows.filter((line) => line.includes("COUNCIL_MEMBER")),
    ).toEqual([]);
    expect(councilRow).toContain("Negado até homologação explícita");
    expect(councilRow).toContain(
      "sem herdar permissões, aprovações ou acesso individual do Diretor",
    );
  });

  it("keeps manager account lifecycle denied until D00-15 is homologated", () => {
    const managerRow = testPlan
      .split(/\r?\n/)
      .find((line) => /^\| `MANAGER`/.test(line));

    expect(managerRow).toContain("Ler metadados mínimos da equipe/escala");
    expect(managerRow).not.toContain("M25");
    expect(managerRow).toContain("contas M01");
    expect(managerRow).toContain(
      "até D00-15 homologar alçada e escopo explícitos",
    );
    expect(managerRow).not.toContain("administrar usuários operacionais");
  });

  it("traces Q001-Q215 to SIGS 2.0 categories without claiming they are absent", () => {
    const derivedRows = questions.split(/\r?\n/).filter((line) => {
      const questionNumber = Number(line.slice(1, 4));
      return (
        line.startsWith("Q") && questionNumber >= 1 && questionNumber <= 215
      );
    });

    expect(derivedRows).toHaveLength(215);
    expect(
      derivedRows.every(
        (line) =>
          line.includes("Derivada da categoria/faixa") &&
          line.includes("do SIGS 2.0 §11") &&
          line.includes("elaborada internamente, sem enunciado fonte"),
      ),
    ).toBe(true);
    expect(
      derivedRows.some((line) => line.includes("ausente do SIGS 2.0")),
    ).toBe(false);
    expect(matrixGuide).not.toContain("ausentes do SIGS 2.0");
    expect(systemRequirements).not.toContain("ausentes do SIGS 2.0");
  });

  it("maps Q001-Q150 to thematic modules in the original SIGS 2.0 sections", () => {
    const expectedSourceCategories = [
      ["X01", "Q001–Q018", "Beneficiários e origens"],
      ["X02", "Q019–Q031", "Recepção e fluxo"],
      ["X03", "Q032–Q044", "Solicitações e demandas"],
      ["X04", "Q045–Q060", "Saúde"],
      ["X05", "Q061–Q075", "Educação"],
      ["X06", "Q076–Q090", "Benefícios e doações"],
      ["X07", "Q091–Q103", "Estoque e patrimônio"],
      ["X08", "Q104–Q116", "Funcionários"],
      ["X09", "Q117–Q128", "Financeiro"],
      ["X10", "Q129–Q150", "Impacto social"],
      ["X11", "Q151–Q175", "Home Care"],
      ["X12", "Q176–Q190", "Motoristas"],
      ["X13", "Q191–Q205", "Frota e custos"],
      ["X14", "Q206–Q215", "Eficiência externa"],
      ["X15", "Q216–Q230", "Proposta da equipe (sem categoria no SIGS 2.0)"],
      ["X16", "Q231–Q250", "Proposta da equipe (sem categoria no SIGS 2.0)"],
      [
        "X17",
        "Q251–Q260",
        "Proposta do solicitante (sem categoria no SIGS 2.0)",
      ],
      [
        "X18",
        "Q261–Q270",
        "Proposta do solicitante (sem categoria no SIGS 2.0)",
      ],
      [
        "X19",
        "Q271–Q280",
        "Proposta do solicitante (sem categoria no SIGS 2.0)",
      ],
    ];
    const actualSourceCategories = matrixGuide
      .split(/\r?\n/)
      .filter((line) => /^\| X\d{2} \|/.test(line))
      .map((line) =>
        line
          .split("|")
          .slice(1, 4)
          .map((cell) => cell.trim()),
      );
    const sourceMapRows = [
      "| X01 | Q001–Q018 | Beneficiários e origens | Beneficiários e origens | §6: M03 CRM, M04 Origem/encaminhamentos; M29 impacto |",
      "| X02 | Q019–Q031 | Recepção e fluxo | Recepção e filas | §6: M05 Recepção, M06 Filas; §9 central de comando |",
      "| X03 | Q032–Q044 | Solicitações e demandas | Solicitações, encaminhamentos e prazos | §6: M07 Solicitações, M08 Processos/SLA, M09 Atendimentos; §9 central de comando |",
      "| X04 | Q045–Q060 | Saúde | Saúde e agenda | §6: M09–M10 Atendimentos/Agenda, M13–M15 Saúde/Psicologia/Fisioterapia |",
      "| X05 | Q061–Q075 | Educação | Educação | §6: M19 Educação, cursos e oficinas |",
      "| X06 | Q076–Q090 | Benefícios e doações | Assistência, benefícios e doações | §6: M11 Assistência, M12 Benefícios, M21 Doadores/Doações |",
      "| X07 | Q091–Q103 | Estoque e patrimônio | Estoque e patrimônio | §6: M18 Frota/Logística, M20 Estoque, M21 Doações, M22 Patrimônio |",
      "| X08 | Q104–Q116 | Funcionários | Funcionários e gestão | §6: M01 Fundação/Segurança, M23 Recursos Humanos, M24 Tarefas, M28 Ocorrências |",
      "| X09 | Q117–Q128 | Financeiro | Financeiro | §6: M25 Financeiro e prestação de contas |",
      "| X10 | Q129–Q150 | Impacto social | Indicadores e impacto | §6: M29 Business Intelligence/Impacto; §10 indicadores; §14 relatórios |",
    ];

    expect(actualSourceCategories).toEqual(expectedSourceCategories);
    for (const row of sourceMapRows) {
      expect(matrixGuide).toContain(row);
    }
    expect(matrixGuide).toContain(
      "códigos `Mxx` desta tabela são os módulos numerados originalmente no SIGS 2.0 §6",
    );
    expect(matrixGuide).toContain(
      "referências são contexto temático do grupo/faixa, não comprovação de que cada pergunta esteja literalmente na fonte",
    );
    expect(matrixGuide).not.toContain("| X05 | Q061–Q075 | Educação | §12 |");
    expect(matrixGuide).not.toContain("| X09 | Q117–Q128 | Financeiro | §18 |");
  });

  it("keeps matrix module and delivery references in the catalog and roadmap", () => {
    const matrixModules = new Set(
      [...questions.matchAll(/\bM\d{2}\b/g)].map(([id]) => id),
    );
    const catalogModules = new Set(
      [
        ...featureCatalog.matchAll(/^(?:##|###) (M\d{2}) —|^\*\*(M\d{2}) —/gm),
      ].map(([, headingId, boldId]) => headingId ?? boldId),
    );
    const matrixParts = new Set(
      [
        ...questions.matchAll(
          /\bPartes?\s+((?:\d{2}(?:\s*(?:,|e|–)\s*\d{2})*))/gi,
        ),
      ].flatMap(([, list]) => list.match(/\d{2}/g) ?? []),
    );
    const roadmapParts = new Set(
      [...roadmap.matchAll(/^\|\s*(\d{2})\s*\|/gm)].map(([, id]) => id),
    );

    expect([...matrixModules].filter((id) => !catalogModules.has(id))).toEqual(
      [],
    );
    expect([...matrixParts].filter((id) => !roadmapParts.has(id))).toEqual([]);
  });

  it("keeps the canonical module inventory aligned across catalog, SRS, and roadmap", () => {
    const catalogModules = [
      ...featureCatalog.matchAll(/^(?:##|###) (M\d{2}) —|^\*\*(M\d{2}) —/gm),
    ].map(([, headingId, boldId]) => headingId ?? boldId);
    const srsModules = [...systemRequirements.matchAll(/^\| (M\d{2}) /gm)].map(
      ([, id]) => id,
    );
    const roadmapModules = new Set(
      [...roadmap.matchAll(/\b(M\d{2})\b/g)].map(([, id]) => id),
    );

    expect(catalogModules).toHaveLength(37);
    expect([...new Set(catalogModules)].sort()).toEqual(srsModules.sort());
    expect(catalogModules.filter((id) => !roadmapModules.has(id))).toEqual([]);
  });

  it("keeps a dedicated acceptance-criteria section for every project part", () => {
    const sections = [
      ...acceptanceCriteria.matchAll(/^## Parte (\d{2}) —[^\n]*$/gm),
    ];
    const sectionOrder = sections.map(([, part]) => part);
    const expectedOrder = Array.from({ length: 17 }, (_, index) =>
      String(index + 1).padStart(2, "0"),
    );

    expect(sectionOrder).toEqual(expectedOrder);
    sections.forEach((section, index) => {
      const start = section.index + section[0].length;
      const end = sections[index + 1]?.index ?? acceptanceCriteria.length;
      expect(acceptanceCriteria.slice(start, end)).toMatch(/^- /m);
    });
  });

  it("documents the supported local Supabase env export command consistently", () => {
    const exportCommand = readme.match(
      /supabase status --output-format json \| python3 -c '[^']+'/,
    )?.[0];

    expect(exportCommand).toContain("supabase status --output-format json");
    expect(exportCommand).toContain('"API_URL"');
    expect(exportCommand).toContain('"PUBLISHABLE_KEY"');
    expect(exportCommand).not.toMatch(/SECRET_KEY|SERVICE_ROLE_KEY|sb_secret_/);
    expect(environmentExample).toContain(
      "filtered `supabase status --output-format json` command in README",
    );
    expect(environmentExample).not.toContain("supabase status --env");
    expect(readme).not.toContain("supabase status --output-format env");
  });

  it("scans full Git history for secrets in CI with no write permissions", () => {
    const checkoutRevisions = [
      ...ciWorkflow.matchAll(/uses: actions\/checkout@([a-f0-9]{40})/g),
    ].map(([, revision]) => revision);
    expect(checkoutRevisions).toEqual([
      "d23441a48e516b6c34aea4fa41551a30e30af803",
      "d23441a48e516b6c34aea4fa41551a30e30af803",
      "d23441a48e516b6c34aea4fa41551a30e30af803",
      "d23441a48e516b6c34aea4fa41551a30e30af803",
    ]);
    expect(ciWorkflow).toContain("fetch-depth: 0");
    expect(ciWorkflow).toContain(
      "ghcr.io/gitleaks/gitleaks:v8.30.1@sha256:c00b6bd0aeb3071cbcb79009cb16a60dd9e0a7c60e2be9ab65d25e6bc8abbb7f",
    );
    expect(ciWorkflow).toContain("--diff-merges=first-parent");
    expect(ciWorkflow).toContain("--all --diff-merges=first-parent");
    expect(ciWorkflow).toContain("--network none");
    expect(ciWorkflow).toContain("--cap-drop ALL");
    expect(ciWorkflow).toContain('--volume "$GITHUB_WORKSPACE:/repo:ro"');
    expect(ciWorkflow).toContain("Verify Gitleaks detects merged commits");
    expect(ciWorkflow).toContain(
      "bash scripts/ci/verify-gitleaks-merge-range.sh",
    );
    expect(ciWorkflow).not.toContain("gitleaks/gitleaks-action");
    const secretScanJob = ciWorkflow.match(
      / {2}secret-scan:\r?\n([\s\S]*?)(?=\r?\n {2}[a-z-]+:|$)/,
    )?.[1];
    expect(secretScanJob).toBeDefined();
    const scanPermissions = secretScanJob?.match(
      /permissions:\r?\n((?: {6}[^\r\n]+\r?\n?)+)/,
    )?.[1];
    expect(scanPermissions?.trim()).toBe("contents: read");
    expect(scanPermissions).not.toMatch(/write|read-all/);
  });

  it("builds Vercel Preview and Production targets in CI without Supabase keys", () => {
    for (const target of ["Preview", "Production"]) {
      const targetName = target.toLowerCase();
      const buildStep = ciWorkflow.match(
        new RegExp(
          `- name: Build for Vercel ${target}\\r?\\n([\\s\\S]*?)(?=\\r?\\n      - name:|\\r?\\n  [a-z-]+:|$)`,
        ),
      )?.[1];

      expect(buildStep).toBeDefined();
      expect(buildStep).toContain("run: npm run build");
      expect(buildStep).toContain(`VERCEL_ENV: ${targetName}`);
      expect(buildStep).not.toMatch(
        /NEXT_PUBLIC_SUPABASE_(URL|PUBLISHABLE_KEY)/,
      );
    }
  });

  it("withholds Supabase CLI startup and status output from public CI logs", () => {
    const databaseJob = ciWorkflow.match(
      / {2}database:\r?\n([\s\S]*?)(?=\r?\n {2}[a-z-]+:|$)/,
    )?.[1];

    if (!databaseJob) throw new Error("Database job not found in CI workflow");
    expect(databaseJob).toContain(
      'if supabase --debug start --runtime docker --preparation on-demand --frozen >"$start_log" 2>&1; then',
    );
    expect(databaseJob).toContain(
      'node scripts/ci/summarize-supabase-start-failure.mjs "$start_log" "$start_status"',
    );
    expect(databaseJob).toContain(
      "supabase status --env --output-format text 2>/dev/null",
    );
    expect(databaseJob).toContain("::error::Supabase local startup failed");
    expect(databaseJob).toContain("::error::Supabase status failed");
    expect([...databaseJob.matchAll(/rm -f "\$start_log"/g)]).toHaveLength(3);
    expect([...databaseJob.matchAll(/\$start_log/g)]).toHaveLength(7);
    expect(databaseJob).not.toMatch(/cat\s+.*supabase-start\.log/);
  });

  it("traces the clean Vercel target builds to formal case TC482", () => {
    const buildCase = testPlan
      .split(/\r?\n/)
      .find((line) => /^\| TC482 \|/.test(line));

    expect(buildCase).toContain("preview");
    expect(buildCase).toContain("Production");
    expect(buildCase).toContain("`.env.local` ausente");
    expect(buildCase).toContain("`/api/health`");
    expect(buildCase).toContain("CSP limita `connect-src` a `'self'`");
    expect(buildCase).toContain("health usa `no-store`");
    expect(buildCase).toContain("PASS local");
    expect(buildCase).toContain("CI remoto NÃO EXECUTADO");
  });

  it("traces the repository secret scan to formal case TC481", () => {
    const scanCase = testPlan
      .split(/\r?\n/)
      .find((line) => /^\| TC481 \|/.test(line));

    expect(scanCase).toContain("Gitleaks");
    expect(scanCase).toContain("segundo pai de merge");
    expect(scanCase).toContain("contents: read");
    expect(scanCase).toContain("PASS local");
    expect(scanCase).toContain("fingerprint exato");
    expect(scanCase).toContain("CI remoto NÃO EXECUTADO");
  });

  it("detects a stale summary when test statuses change", () => {
    const stalePlan = testPlan.replace(
      "721 TODO e 68 PASS",
      "455 TODO e 45 PASS",
    );

    expect(stalePlan).not.toBe(testPlan);
    expect(validateRequirementDocuments(questions, stalePlan).errors).toContain(
      "O resumo de status não corresponde aos casos detalhados.",
    );
  });

  it("rejects a duplicate state summary that could hide contradictory totals", () => {
    const contradictoryPlan = `${testPlan.trimEnd()}\n\n**Estado:** 475 IDs únicos TC001–TC476, 455 TODO e 20 PASS, sem bloqueios.\n`;

    expect(
      validateRequirementDocuments(questions, contradictoryPlan).errors,
    ).toContain("O resumo de status não corresponde aos casos detalhados.");
  });

  it("rejects repeated counts inside the state summary", () => {
    const contradictoryPlans = [
      testPlan.replace("721 TODO e 68 PASS", "468 TODO e 20 PASS; 999 TODO"),
      testPlan.replace("721 TODO e 68 PASS", "468 TODO e 20 PASS; 999 PASS"),
      testPlan.replace(
        "721 TODO e 68 PASS",
        "456 TODO e 20 PASS, 0 bloqueados, 1 bloqueado",
      ),
    ];

    for (const contradictoryPlan of contradictoryPlans) {
      expect(contradictoryPlan).not.toBe(testPlan);
      expect(
        validateRequirementDocuments(questions, contradictoryPlan).errors,
      ).toContain("O resumo de status não corresponde aos casos detalhados.");
    }
  });

  it("rejects a summary that both declares and denies blocked tests", () => {
    const detailedRow = testPlan
      .split(/\r?\n/)
      .find((line) => line.startsWith("| TC100 |"));
    if (!detailedRow) throw new Error("TC100 fixture not found");
    const blockedRow = detailedRow.replace("| TODO —", "| BLOQUEADO —");
    expect(blockedRow).not.toBe(detailedRow);
    const contradictoryPlan = testPlan
      .replace(
        "671 TODO e 68 PASS",
        "455 TODO e 45 PASS, 1 bloqueado; sem bloqueios",
      )
      .replace(detailedRow, blockedRow);

    expect(
      validateRequirementDocuments(questions, contradictoryPlan).errors,
    ).toContain("O resumo de status não corresponde aos casos detalhados.");
  });

  it("detects a duplicate or missing requirement question ID", () => {
    const duplicateQuestion = questions.replace(/^Q001;/m, "Q002;");

    expect(
      validateRequirementDocuments(duplicateQuestion, testPlan).errors,
    ).toContain(
      "Os IDs de perguntas devem ser únicos e contínuos de Q001 a Q280.",
    );
  });

  it("accepts a valid CSV question ID enclosed in quotes", () => {
    const quotedQuestionId = questions.replace(/^Q001;/m, '"Q001";');

    expect(quotedQuestionId).not.toBe(questions);
    expect(
      validateRequirementDocuments(quotedQuestionId, testPlan).errors,
    ).not.toContain(
      "Os IDs de perguntas devem ser únicos e contínuos de Q001 a Q280.",
    );
  });

  it("accepts an escaped pipe inside a test-plan table cell", () => {
    const escapedPipePlan = testPlan.replace(
      "| TC001 | Login autorizado. | TODO —",
      "| TC001 | Login autorizado \\| verificado. | TODO —",
    );

    expect(escapedPipePlan).not.toBe(testPlan);
    expect(
      validateRequirementDocuments(questions, escapedPipePlan).errors,
    ).toEqual([]);
  });

  it("reads the status before an escaped pipe in a row without a trailing delimiter", () => {
    const escapedStatusPipePlan = testPlan.replace(
      "| TC001 | Login autorizado. | TODO — não executado |",
      "| TC001 | Login autorizado. | TODO — não executado \\| registrado",
    );

    expect(escapedStatusPipePlan).not.toBe(testPlan);
    expect(
      validateRequirementDocuments(questions, escapedStatusPipePlan).errors,
    ).toEqual([]);
  });

  it("detects a RequirementID that does not match its question row", () => {
    const mismatchedRequirement = questions.replace(
      "Q001;FR-Q001;",
      "Q001;FR-Q002;",
    );

    expect(mismatchedRequirement).not.toBe(questions);
    expect(
      validateRequirementDocuments(mismatchedRequirement, testPlan).errors,
    ).toContain(
      "Cada RequirementID deve corresponder ao ID da linha (FR-Qnnn).",
    );
  });

  it("detects question statuses that contradict their source range", () => {
    const rows = questions.split(/\r?\n/);
    const baselineIndex = rows.findIndex((line) => line.startsWith("Q001;"));
    const proposalIndex = rows.findIndex((line) => line.startsWith("Q216;"));
    expect(baselineIndex).toBeGreaterThan(0);
    expect(proposalIndex).toBeGreaterThan(0);
    rows[baselineIndex] = rows[baselineIndex].replace(
      "BASELINE_PENDING_HOMOLOGATION",
      "PROPOSAL_PENDING_HOMOLOGATION",
    );
    rows[proposalIndex] = rows[proposalIndex].replace(
      "PROPOSAL_PENDING_HOMOLOGATION",
      "BASELINE_PENDING_HOMOLOGATION",
    );
    const misclassifiedQuestions = rows.join("\n");

    expect(misclassifiedQuestions).not.toBe(questions);
    expect(
      validateRequirementDocuments(misclassifiedQuestions, testPlan).errors,
    ).toContain(
      "QuestionStatus deve refletir as faixas: Q001–Q215 baseline, Q216–Q250 proposta da equipe e Q251–Q280 proposta do solicitante.",
    );
  });

  it("detects question origins that contradict the source domains, range, category, or own ID", () => {
    const baselineOriginMismatch = questions.replace(
      /^Q001;[^\r\n]*$/m,
      (row) => row.replace("SIGS 2.0", "SIGS 2.1"),
    );
    const baselineRangeMismatch = questions.replace(/^Q001;[^\r\n]*$/m, (row) =>
      row.replace(
        "Beneficiários e origens Q001–Q018",
        "Beneficiários e origens Q019–Q031",
      ),
    );
    const baselineThemeMismatch = questions.replace(/^Q001;[^\r\n]*$/m, (row) =>
      row.replace("M03 CRM", "M25 Financeiro"),
    );
    const proposalOriginMismatch = questions.replace(
      /^Q216;[^\r\n]*$/m,
      (row) => row.replace("Proposta Q216", "Proposta Q215"),
    );
    const extensionOriginMismatch = questions.replace(
      /^Q151;[^\r\n]*$/m,
      (row) =>
        row.replace("categoria/faixa Home Care", "categoria/faixa Saúde"),
    );
    const contradictoryBaselineOrigin = questions.replace(
      /^Q001;[^\r\n]*$/m,
      (row) =>
        row.replace(
          "Baseline pendente de homologação.",
          "Baseline pendente de homologação. Ampliação proposta.",
        ),
    );

    for (const malformedOrigin of [
      baselineOriginMismatch,
      baselineRangeMismatch,
      baselineThemeMismatch,
      proposalOriginMismatch,
      extensionOriginMismatch,
      contradictoryBaselineOrigin,
    ]) {
      expect(malformedOrigin).not.toBe(questions);
      expect(
        validateRequirementDocuments(malformedOrigin, testPlan).errors,
      ).toContain(
        "Origin deve corresponder à origem, categoria e ID da pergunta.",
      );
    }
  });

  it("detects a question CSV row with a missing field", () => {
    const malformedQuestions = questions.replace(/^Q001;FR-Q001;/m, "Q001;");

    expect(malformedQuestions).not.toBe(questions);
    expect(
      validateRequirementDocuments(malformedQuestions, testPlan).errors,
    ).toContain(
      "A matriz Q deve conter o cabeçalho esperado e 16 campos preenchidos por linha.",
    );
  });

  it("rejects an unescaped quote inside an unquoted CSV field", () => {
    const malformedQuestions = questions.replace(
      "Quem procurou o projeto?;",
      'Quem "procurou" o projeto?;',
    );

    expect(malformedQuestions).not.toBe(questions);
    expect(
      validateRequirementDocuments(malformedQuestions, testPlan).errors,
    ).toContain(
      "A matriz Q deve conter o cabeçalho esperado e 16 campos preenchidos por linha.",
    );
  });

  it("rejects an empty required question field", () => {
    const incompleteQuestions = questions.replace("Q001;FR-Q001;", "Q001;;");

    expect(incompleteQuestions).not.toBe(questions);
    expect(
      validateRequirementDocuments(incompleteQuestions, testPlan).errors,
    ).toContain(
      "A matriz Q deve conter o cabeçalho esperado e 16 campos preenchidos por linha.",
    );
  });

  it("detects a duplicate detailed test row when no ID is missing", () => {
    const detailedRow = testPlan
      .split(/\r?\n/)
      .find((line) => line.startsWith("| TC100 |"));
    expect(detailedRow).toBeDefined();
    const duplicatePlan = `${testPlan.trimEnd()}\n${detailedRow}\n`;

    expect(
      validateRequirementDocuments(questions, duplicatePlan).errors,
    ).toContain(
      "Cada teste detalhado deve aparecer uma vez; somente o índice essencial pode repetir IDs.",
    );
  });

  it("rejects an out-of-range test ID even when its status is invalid", () => {
    for (const id of ["TC", "TC999", "TC1000", "TC001X"]) {
      const outOfRangePlan = `${testPlan.trimEnd()}\n| ${id} | Extra fora da matriz. | STATUS_INVALIDO |\n`;

      expect(
        validateRequirementDocuments(questions, outOfRangePlan).errors,
      ).toContain(
        "Os casos de teste devem ter IDs únicos e contínuos de TC001 a TC574.",
      );
    }
  });

  it("requires a complete essential-summary index", () => {
    const heading = "## Resumo dos casos essenciais derivados da fonte";
    const start = testPlan.indexOf(heading);
    const end = testPlan.indexOf("\n## ", start + heading.length);
    expect(start).toBeGreaterThanOrEqual(0);
    expect(end).toBeGreaterThan(start);

    const withoutSummary = testPlan.slice(0, start) + testPlan.slice(end);
    expect(
      validateRequirementDocuments(questions, withoutSummary).errors,
    ).toContain(
      "O índice essencial deve conter TC001–TC045 exatamente uma vez.",
    );

    const missingEssentialRow = testPlan
      .split(/\r?\n/)
      .find((line) => line.startsWith("| TC020 |"));
    expect(missingEssentialRow).toBeDefined();
    const withoutOneEssential = testPlan
      .split(/\r?\n/)
      .filter((line) => line !== missingEssentialRow)
      .join("\n");
    expect(
      validateRequirementDocuments(questions, withoutOneEssential).errors,
    ).toContain(
      "O índice essencial deve conter TC001–TC045 exatamente uma vez.",
    );
  });

  it("rejects test rows with the wrong number of columns", () => {
    const detailedRow = testPlan
      .split(/\r?\n/)
      .find((line) => line.startsWith("| TC100 |"));
    const summaryRow = testPlan
      .split(/\r?\n/)
      .find((line) => line.startsWith("| TC001 |"));
    if (!detailedRow || !summaryRow) {
      throw new Error("Test row fixtures not found");
    }

    const detailedCells = detailedRow.slice(1, -1).split("|");
    const malformedDetailedRow = `| ${detailedCells[0].trim()} | ${detailedCells[1].trim()} ${detailedCells[2].trim()} | ${detailedCells[3].trim()} |`;
    const malformedDetailedPlan = testPlan.replace(
      detailedRow,
      malformedDetailedRow,
    );
    expect(
      validateRequirementDocuments(questions, malformedDetailedPlan).errors,
    ).toContain(
      "Cada linha de teste deve ter 3 colunas no índice e 4 no detalhamento.",
    );

    const summaryCells = summaryRow.slice(1, -1).split("|");
    const malformedSummaryRow = `| ${summaryCells[0].trim()} | ${summaryCells[1].trim()} ${summaryCells[2].trim()} |`;
    const malformedSummaryPlan = testPlan.replace(
      summaryRow,
      malformedSummaryRow,
    );
    expect(
      validateRequirementDocuments(questions, malformedSummaryPlan).errors,
    ).toContain(
      "Cada linha de teste deve ter 3 colunas no índice e 4 no detalhamento.",
    );
  });

  it("rejects blank scenario, preparation, or expected-result cells", () => {
    const detailedRow = testPlan
      .split(/\r?\n/)
      .find((line) => line.startsWith("| TC100 |"));
    const summaryRow = testPlan
      .split(/\r?\n/)
      .find((line) => line.startsWith("| TC001 |"));
    if (!detailedRow || !summaryRow) {
      throw new Error("Test row fixtures not found");
    }

    const emptyDetailedCells = [1, 2].map((index) => {
      const cells = detailedRow.slice(1, -1).split("|");
      cells[index] = " ";
      return `|${cells.join("|")}|`;
    });
    const emptySummaryScenario = `| ${summaryRow
      .slice(1, -1)
      .split("|")
      .map((cell, index) => (index === 1 ? " " : cell.trim()))
      .join(" | ")} |`;

    for (const malformedRow of [...emptyDetailedCells, emptySummaryScenario]) {
      const source =
        malformedRow === emptySummaryScenario ? summaryRow : detailedRow;
      const malformedPlan = testPlan.replace(source, malformedRow);
      expect(
        validateRequirementDocuments(questions, malformedPlan).errors,
      ).toContain("Cada caso de teste deve ter cenário e passos preenchidos.");
    }
  });

  it("rejects a test-table header that does not describe its columns", () => {
    const incorrectHeader = testPlan.replace(
      "| ID | Preparação e ação | Resultado esperado | Estado |",
      "| ID | Descrição | Resultado esperado | Estado |",
    );
    const missingHeader = testPlan.replace(
      /\| ID \| Preparação e ação \| Resultado esperado \| Estado \|\r?\n/,
      "",
    );

    expect(incorrectHeader).not.toBe(testPlan);
    expect(missingHeader).not.toBe(testPlan);
    for (const malformedPlan of [incorrectHeader, missingHeader]) {
      expect(
        validateRequirementDocuments(questions, malformedPlan).errors,
      ).toContain(
        "As tabelas de teste devem ter cabeçalhos correspondentes às colunas esperadas.",
      );
    }
  });

  it("rejects a test-table row with a blank ID", () => {
    const existingRow = testPlan
      .split(/\r?\n/)
      .find((line) => line.startsWith("| TC002 |"));
    if (!existingRow) throw new Error("TC002 summary fixture not found");
    const blankIdRow = "|  | Caso sem identificador. | TODO — não executado |";
    const malformedPlan = testPlan.replace(
      existingRow,
      `${blankIdRow}\n${existingRow}`,
    );

    expect(
      validateRequirementDocuments(questions, malformedPlan).errors,
    ).toContain("Cada linha de teste deve conter um ID TC válido.");
  });

  it("rejects an essential-summary status that differs from its detailed row", () => {
    const summaryRow = testPlan
      .split(/\r?\n/)
      .find((line) => line.startsWith("| TC001 |"));
    if (!summaryRow) throw new Error("TC001 summary fixture not found");
    const inconsistentRow = summaryRow.replace("| TODO —", "| PASS —");
    expect(inconsistentRow).not.toBe(summaryRow);
    const inconsistentPlan = testPlan.replace(summaryRow, inconsistentRow);

    expect(
      validateRequirementDocuments(questions, inconsistentPlan).errors,
    ).toContain(
      "O status dos casos essenciais deve coincidir com o detalhamento.",
    );
  });

  it("does not hide an invalid later status behind an earlier duplicate row", () => {
    const lastOccurrence = testPlan.lastIndexOf("| TC001 |");
    const rowEnd = testPlan.indexOf("\n", lastOccurrence);
    const lastRow = testPlan.slice(lastOccurrence, rowEnd);
    const invalidRow = lastRow.replace("| TODO —", "| UNKNOWN —");
    const invalidPlan =
      testPlan.slice(0, lastOccurrence) + invalidRow + testPlan.slice(rowEnd);

    expect(invalidRow).not.toBe(lastRow);
    expect(
      validateRequirementDocuments(questions, invalidPlan).errors,
    ).toContain(
      "Os casos de teste devem ter IDs únicos e contínuos de TC001 a TC574.",
    );
  });
});
