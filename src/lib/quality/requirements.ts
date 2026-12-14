const QUESTION_COUNT = 280;
const TEST_CASE_COUNT = 574;
const CANDIDATE_CASE_ID_PATTERN = /^TC-Q\d{3}$/;
const ESSENTIAL_SUMMARY_COUNT = 45;
const QUESTION_HEADERS = [
  "ID",
  "RequirementID",
  "Question",
  "FormulaOrQuery",
  "TraceGroup",
  "BusinessRules",
  "EntitiesAndCandidateFields",
  "PermissionAndRLS",
  "ModuleAndDelivery",
  "AcceptanceAndTest",
  "ImplementationStatus",
  "Evidence",
  "Origin",
  "QuestionStatus",
  "TraceabilityStatus",
  "ModuleMappingStatus",
];

function parseCsvRecords(csv: string): string[][] | null {
  const records: string[][] = [];
  let record: string[] = [];
  let field = "";
  let quoted = false;
  let closedQuote = false;

  for (let index = 0; index < csv.length; index += 1) {
    const char = csv[index];
    if (index === 0 && char === "\uFEFF") continue;
    if (quoted) {
      if (char === '"' && csv[index + 1] === '"') {
        field += '"';
        index += 1;
      } else if (char === '"') {
        quoted = false;
        closedQuote = true;
      } else {
        field += char;
      }
      continue;
    }

    if (char === '"') {
      if (field || closedQuote) return null;
      quoted = true;
    } else if (char === ";" || char === "\n" || char === "\r") {
      record.push(field);
      field = "";
      closedQuote = false;
      if (char === ";") continue;
      if (char === "\r" && csv[index + 1] === "\n") index += 1;
      if (record.some((value) => value !== "") || records.length > 0) {
        records.push(record);
      }
      record = [];
    } else {
      if (closedQuote) return null;
      field += char;
    }
  }

  if (quoted) return null;
  record.push(field);
  if (record.some((value) => value !== "") || records.length === 0) {
    records.push(record);
  }
  return records;
}

export type RequirementDocumentValidation = {
  errors: string[];
  questionCount: number;
  testCount: number;
  statuses: { TODO: number; PASS: number; BLOQUEADO: number };
};

export type RequirementGovernanceDocuments = {
  decisionRegister: string;
  stageZero: string;
};

function makeIds(prefix: "Q" | "TC", count: number): string[] {
  return Array.from({ length: count }, (_, index) => {
    return `${prefix}${String(index + 1).padStart(3, "0")}`;
  });
}

function parseMarkdownTableRow(line: string): string[] {
  const trimmedLine = line.trim();
  const content = trimmedLine.slice(
    1,
    trimmedLine.endsWith("|") ? -1 : undefined,
  );
  const cells: string[] = [];
  let cell = "";

  for (let index = 0; index < content.length; index += 1) {
    const char = content[index];
    if (char === "|") {
      let precedingBackslashes = 0;
      for (
        let cursor = index - 1;
        cursor >= 0 && content[cursor] === "\\";
        cursor -= 1
      ) {
        precedingBackslashes += 1;
      }
      if (precedingBackslashes % 2 === 0) {
        cells.push(cell.trim());
        cell = "";
        continue;
      }
    }
    cell += char;
  }

  cells.push(cell.trim());
  return cells;
}

export function validateRequirementDocuments(
  questionsCsv: string,
  testPlan: string,
  governanceDocuments?: RequirementGovernanceDocuments,
): RequirementDocumentValidation {
  const errors: string[] = [];
  const expectedQuestionIds = makeIds("Q", QUESTION_COUNT);
  const questionRecords = parseCsvRecords(questionsCsv);
  if (
    !questionRecords ||
    JSON.stringify(questionRecords[0]) !== JSON.stringify(QUESTION_HEADERS) ||
    questionRecords.slice(1).length !== QUESTION_COUNT ||
    questionRecords.some(
      (record) =>
        record.length !== QUESTION_HEADERS.length ||
        record.some((value) => value.trim() === ""),
    )
  ) {
    errors.push(
      "A matriz Q deve conter o cabeçalho esperado e 16 campos preenchidos por linha.",
    );
  }
  const questionIds =
    questionRecords?.slice(1).map((record) => record[0]) ?? [];
  const questionSet = new Set(questionIds);

  if (
    questionIds.length !== QUESTION_COUNT ||
    questionSet.size !== QUESTION_COUNT ||
    expectedQuestionIds.some((id) => !questionSet.has(id))
  ) {
    errors.push(
      "Os IDs de perguntas devem ser únicos e contínuos de Q001 a Q280.",
    );
  }
  if (
    questionRecords?.slice(1).some((record) => {
      const questionId = record[0];
      return !questionId || record[1] !== `FR-${questionId}`;
    })
  ) {
    errors.push(
      "Cada RequirementID deve corresponder ao ID da linha (FR-Qnnn).",
    );
  }
  if (
    questionRecords?.slice(1).some((record) => {
      const questionNumber = Number(record[0]?.slice(1));
      const expectedStatus =
        questionNumber <= 215
          ? "BASELINE_PENDING_HOMOLOGATION"
          : "PROPOSAL_PENDING_HOMOLOGATION";
      return record[13] !== expectedStatus;
    })
  ) {
    errors.push(
      "QuestionStatus deve refletir as faixas: Q001–Q215 baseline, Q216–Q250 proposta da equipe e Q251–Q280 proposta do solicitante.",
    );
  }
  if (
    questionRecords
      ?.slice(1)
      .some(
        (record) =>
          record[10] !== "TODO" ||
          record[11] !==
            "Sem evidência; não implementado, testado ou homologado." ||
          record[14] !== "TODO_STAGE_00" ||
          ![
            "CANDIDATE_GROUP_PENDING_REVIEW",
            "CANDIDATE_INDIVIDUAL_PENDING_REVIEW",
          ].includes(record[15] ?? ""),
      )
  ) {
    errors.push(
      "Os status e evidências da matriz Q devem permanecer pendentes até a homologação da Etapa 00.",
    );
  }
  if (
    questionRecords?.slice(1).some((record) => {
      const questionId = record[0];
      const questionNumber = Number(questionId?.slice(1));
      const origin = record[12] ?? "";
      if (questionNumber <= 150) {
        const baselineTheme =
          questionNumber <= 18
            ? "§6: M03 CRM, M04 Origem/encaminhamentos; M29 BI/impacto"
            : questionNumber <= 31
              ? "§6: M05 Recepção, M06 Filas; §9 central de comando"
              : questionNumber <= 44
                ? "§6: M07 Solicitações, M08 Processos/SLA, M09 Atendimentos; §9 central de comando"
                : questionNumber <= 60
                  ? "§6: M09–M10 Atendimentos/Agenda, M13–M15 Saúde/Psicologia/Fisioterapia"
                  : questionNumber <= 75
                    ? "§6: M19 Educação, cursos e oficinas"
                    : questionNumber <= 90
                      ? "§6: M11 Assistência, M12 Benefícios, M21 Doadores/Doações"
                      : questionNumber <= 103
                        ? "§6: M18 Frota/Logística, M20 Estoque, M21 Doações, M22 Patrimônio"
                        : questionNumber <= 116
                          ? "§6: M01 Fundação/Segurança, M23 Recursos Humanos, M24 Tarefas, M28 Ocorrências"
                          : questionNumber <= 128
                            ? "§6: M25 Financeiro e prestação de contas"
                            : "§6: M29 Business Intelligence/Impacto; §10 indicadores; §14 relatórios";
        const baselineCategory =
          questionNumber <= 18
            ? "Beneficiários e origens"
            : questionNumber <= 31
              ? "Recepção e fluxo"
              : questionNumber <= 44
                ? "Solicitações e demandas"
                : questionNumber <= 60
                  ? "Saúde"
                  : questionNumber <= 75
                    ? "Educação"
                    : questionNumber <= 90
                      ? "Benefícios e doações"
                      : questionNumber <= 103
                        ? "Estoque e patrimônio"
                        : questionNumber <= 116
                          ? "Funcionários"
                          : questionNumber <= 128
                            ? "Financeiro"
                            : "Impacto social";
        const baselineRange =
          questionNumber <= 18
            ? "Q001–Q018"
            : questionNumber <= 31
              ? "Q019–Q031"
              : questionNumber <= 44
                ? "Q032–Q044"
                : questionNumber <= 60
                  ? "Q045–Q060"
                  : questionNumber <= 75
                    ? "Q061–Q075"
                    : questionNumber <= 90
                      ? "Q076–Q090"
                      : questionNumber <= 103
                        ? "Q091–Q103"
                        : questionNumber <= 116
                          ? "Q104–Q116"
                          : questionNumber <= 128
                            ? "Q117–Q128"
                            : "Q129–Q150";
        return !(
          origin.includes(
            `Derivada da categoria/faixa ${baselineCategory} ${baselineRange} do SIGS 2.0 §11`,
          ) &&
          origin.includes(`referência temática original: ${baselineTheme}`) &&
          origin.includes("a faixa também consta no SIGS 2.1 §11") &&
          origin.includes("sem enunciado fonte") &&
          origin.includes(`pergunta ${questionId} elaborada internamente`) &&
          origin.includes("Baseline pendente de homologação") &&
          !origin.toLowerCase().includes("proposta")
        );
      }
      if (questionNumber <= 215) {
        const category =
          questionNumber <= 175
            ? "Home Care"
            : questionNumber <= 190
              ? "Motoristas"
              : questionNumber <= 205
                ? "Frota e custos"
                : "Eficiência externa";
        const range =
          questionNumber <= 175
            ? "Q151–Q175"
            : questionNumber <= 190
              ? "Q176–Q190"
              : questionNumber <= 205
                ? "Q191–Q205"
                : "Q206–Q215";
        const domainModule =
          questionNumber <= 175
            ? "M16"
            : questionNumber <= 190
              ? "M17"
              : questionNumber <= 205
                ? "M18"
                : null;
        return !(
          origin.includes(
            `Derivada da categoria/faixa ${category} ${range} do SIGS 2.0 §11`,
          ) &&
          (!domainModule ||
            origin.includes(
              `domínio detalhado em ${domainModule} do SIGS 2.0`,
            )) &&
          origin.includes("a faixa também consta no SIGS 2.1 §11") &&
          origin.includes(`pergunta ${questionId} elaborada internamente`) &&
          origin.includes("sem enunciado fonte") &&
          origin.includes("Baseline pendente de homologação") &&
          !origin.includes("ausente do SIGS 2.0")
        );
      }
      if (questionNumber <= 250) {
        return !(
          origin.includes(`Proposta ${questionId} elaborada pela equipe`) &&
          origin.includes("análise do escopo SIGS 2.1") &&
          origin.includes("não consta como enunciado na fonte") &&
          origin.includes("pendente de homologação") &&
          !origin.includes("SIGS 2.0") &&
          !origin.includes("Baseline")
        );
      }
      return !(
        origin.includes(`Proposta ${questionId} elaborada pelo solicitante`) &&
        origin.includes("adendo SIGS 2.2 de 14/12/2026") &&
        origin.includes("pendente de homologação") &&
        !origin.includes("elaborada pela equipe")
      );
    })
  ) {
    errors.push(
      "Origin deve corresponder à origem, categoria e ID da pergunta.",
    );
  }

  const detailedStatuses = new Map<string, "TODO" | "PASS" | "BLOQUEADO">();
  const testRowOccurrences = new Map<string, number>();
  const testRowColumnCounts = new Map<number, number>();
  const testRowCellsByLine = new Map<number, string[]>();
  const statusesByOccurrence = new Map<
    string,
    Array<"TODO" | "PASS" | "BLOQUEADO" | undefined>
  >();
  const testTableHeaders: Array<{ lineIndex: number; cells: string[] }> = [];
  const testPlanLines = testPlan.split(/\r?\n/);
  let inTestCaseTable = false;
  let hasTestTableRowWithoutValidId = false;
  let hasTestTableRowWithoutHeader = false;
  for (const [lineIndex, line] of testPlanLines.entries()) {
    const trimmedLine = line.trim();
    let parsedColumnCount = 0;
    let parsedCells: string[] = [];
    if (!trimmedLine.startsWith("|")) {
      inTestCaseTable = false;
    } else {
      const cells = parseMarkdownTableRow(trimmedLine);
      parsedCells = cells;
      parsedColumnCount = cells.length;
      if (cells[0] === "ID") {
        inTestCaseTable = true;
        testTableHeaders.push({ lineIndex, cells });
      } else if (
        inTestCaseTable &&
        !cells.every((cell) => /^:?-{3,}:?$/.test(cell)) &&
        !/^(?:TC\d{3}|TC-Q\d{3})$/.test(cells[0] ?? "")
      ) {
        hasTestTableRowWithoutValidId = true;
      } else if (
        /^(?:TC\d{3}|TC-Q\d{3})$/.test(cells[0] ?? "") &&
        !inTestCaseTable
      ) {
        hasTestTableRowWithoutHeader = true;
      }
    }

    const id = line.match(/^\|\s*(TC[^|]*)\|/)?.[1]?.trim();
    if (!id) continue;
    testRowOccurrences.set(id, (testRowOccurrences.get(id) ?? 0) + 1);
    testRowColumnCounts.set(lineIndex, parsedColumnCount);
    testRowCellsByLine.set(lineIndex, parsedCells);

    const lastCell = parsedCells.at(-1) ?? "";
    const status = lastCell.match(/^(TODO|PASS|BLOQUEADO)\b/)?.[1];
    const parsedStatus =
      status === "TODO" || status === "PASS" || status === "BLOQUEADO"
        ? status
        : undefined;
    const occurrences = statusesByOccurrence.get(id) ?? [];
    occurrences.push(parsedStatus);
    statusesByOccurrence.set(id, occurrences);

    if (status === "TODO" || status === "PASS" || status === "BLOQUEADO") {
      detailedStatuses.set(id, status);
    } else {
      detailedStatuses.delete(id);
    }
  }
  if (hasTestTableRowWithoutValidId) {
    errors.push("Cada linha de teste deve conter um ID TC válido.");
  }

  const expectedTestIds = makeIds("TC", TEST_CASE_COUNT);
  const expectedTestIdSet = new Set(expectedTestIds);
  const canonicalTestIds = [...detailedStatuses.keys()].filter((id) =>
    /^TC\d{3}$/.test(id),
  );
  const candidateTestIds = [...detailedStatuses.keys()].filter((id) =>
    CANDIDATE_CASE_ID_PATTERN.test(id),
  );
  if (
    [...testRowOccurrences.keys()].some(
      (id) => !CANDIDATE_CASE_ID_PATTERN.test(id) && !expectedTestIdSet.has(id),
    ) ||
    canonicalTestIds.length !== TEST_CASE_COUNT ||
    expectedTestIds.some((id) => !detailedStatuses.has(id))
  ) {
    errors.push(
      "Os casos de teste devem ter IDs únicos e contínuos de TC001 a TC574.",
    );
  }

  if (
    questionRecords?.slice(1).some((record) => {
      const questionId = record[0] ?? "";
      const questionNumber = Number(questionId.slice(1));
      const acceptanceAndTest = record[9] ?? "";
      const reservedIds = Array.from(
        acceptanceAndTest.matchAll(/\bTC-Q\d{3}\b/g),
        ([id]) => id,
      );
      const canonicalIds = Array.from(
        acceptanceAndTest.matchAll(/\bTC\d{3}\b/g),
        ([id]) => id,
      );

      return (
        reservedIds.length !== (questionNumber <= 215 ? 1 : 0) ||
        (reservedIds.length === 0 && canonicalIds.length === 0) ||
        reservedIds.some(
          (id) => id !== `TC-${questionId}` || !detailedStatuses.has(id),
        ) ||
        canonicalIds.some((id) => !detailedStatuses.has(id))
      );
    })
  ) {
    errors.push(
      "Cada requisito Q deve referenciar seu TC-Qnnn reservado ou um TC canônico do plano.",
    );
  }

  const matrixCandidateIds = new Set(
    questionRecords
      ?.slice(1)
      .flatMap((record) =>
        Array.from((record[9] ?? "").matchAll(/\bTC-Q\d{3}\b/g), ([id]) => id),
      ) ?? [],
  );
  if (
    candidateTestIds.some(
      (id) =>
        testRowOccurrences.get(id) !== 1 ||
        !matrixCandidateIds.has(id) ||
        detailedStatuses.get(id) !== "TODO",
    )
  ) {
    errors.push(
      "Os casos candidatos TC-Q devem permanecer TODO até homologação da Etapa 00.",
    );
  }

  const essentialSummaryHeading =
    "## Resumo dos casos essenciais derivados da fonte";
  const summaryStart = testPlan.indexOf(essentialSummaryHeading);
  const summaryEnd =
    summaryStart < 0
      ? -1
      : testPlan.indexOf(
          "\n## ",
          summaryStart + essentialSummaryHeading.length,
        );
  const summarySection =
    summaryStart < 0
      ? ""
      : testPlan.slice(summaryStart, summaryEnd < 0 ? undefined : summaryEnd);
  const summaryStartLine =
    summaryStart < 0
      ? -1
      : testPlan.slice(0, summaryStart).split(/\r?\n/).length - 1;
  const summaryEndLine =
    summaryEnd < 0
      ? testPlanLines.length
      : testPlan.slice(0, summaryEnd).split(/\r?\n/).length - 1;
  const summaryHeaders = testTableHeaders.filter(
    ({ lineIndex }) =>
      lineIndex > summaryStartLine && lineIndex < summaryEndLine,
  );
  const detailedHeaders = testTableHeaders.filter(
    ({ lineIndex }) =>
      lineIndex <= summaryStartLine || lineIndex >= summaryEndLine,
  );
  if (
    hasTestTableRowWithoutHeader ||
    summaryHeaders.length !== 1 ||
    JSON.stringify(summaryHeaders[0]?.cells) !==
      JSON.stringify(["ID", "Cenário", "Estado"]) ||
    detailedHeaders.length === 0 ||
    detailedHeaders.some(({ cells }) => {
      const acceptedHeaders = [
        ["ID", "Preparação e ação", "Resultado esperado", "Estado"],
        ["ID", "Requisito", "Cenário e critério de aceite candidato", "Estado"],
        ["ID", "Cenário", "Resultado esperado", "Estado"],
      ];
      return !acceptedHeaders.some(
        (header) => JSON.stringify(cells) === JSON.stringify(header),
      );
    })
  ) {
    errors.push(
      "As tabelas de teste devem ter cabeçalhos correspondentes às colunas esperadas.",
    );
  }
  if (
    [...testRowColumnCounts].some(([lineIndex, columnCount]) => {
      const isEssentialSummaryRow =
        lineIndex > summaryStartLine && lineIndex < summaryEndLine;
      return columnCount !== (isEssentialSummaryRow ? 3 : 4);
    })
  ) {
    errors.push(
      "Cada linha de teste deve ter 3 colunas no índice e 4 no detalhamento.",
    );
  }
  if (
    [...testRowCellsByLine].some(([lineIndex, cells]) => {
      const isEssentialSummaryRow =
        lineIndex > summaryStartLine && lineIndex < summaryEndLine;
      const requiredCells = isEssentialSummaryRow
        ? [cells[1]]
        : [cells[1], cells[2]];
      return requiredCells.some((cell) => !cell?.trim());
    })
  ) {
    errors.push("Cada caso de teste deve ter cenário e passos preenchidos.");
  }
  const essentialSummaryIds = new Set(
    Array.from(summarySection.matchAll(/^\| (TC\d{3}) \|/gm), (match) => {
      return match[1];
    }),
  );
  const expectedEssentialSummaryIds = makeIds("TC", ESSENTIAL_SUMMARY_COUNT);
  if (
    summaryStart < 0 ||
    essentialSummaryIds.size !== ESSENTIAL_SUMMARY_COUNT ||
    expectedEssentialSummaryIds.some((id) => !essentialSummaryIds.has(id))
  ) {
    errors.push(
      "O índice essencial deve conter TC001–TC045 exatamente uma vez.",
    );
  }
  if (
    expectedTestIds.some((id) => {
      if (!essentialSummaryIds.has(id)) return false;
      const occurrences = statusesByOccurrence.get(id) ?? [];
      return (
        occurrences.length !== 2 ||
        occurrences[0] === undefined ||
        occurrences.some((status) => status !== occurrences[0])
      );
    })
  ) {
    errors.push(
      "O status dos casos essenciais deve coincidir com o detalhamento.",
    );
  }
  if (
    expectedTestIds.some((id) => {
      const expectedOccurrences = 1 + Number(essentialSummaryIds.has(id));
      return testRowOccurrences.get(id) !== expectedOccurrences;
    })
  ) {
    errors.push(
      "Cada teste detalhado deve aparecer uma vez; somente o índice essencial pode repetir IDs.",
    );
  }

  const statuses = { TODO: 0, PASS: 0, BLOQUEADO: 0 };
  for (const status of detailedStatuses.values()) statuses[status] += 1;

  if (governanceDocuments) {
    const decisionRows = governanceDocuments.decisionRegister
      .split(/\r?\n/)
      .filter((line) => line.startsWith("| D00-18 |"));
    const decisionSummary = decisionRows[0]
      ? parseMarkdownTableRow(decisionRows[0])[1]
      : undefined;
    const decisionTotal = decisionSummary?.match(
      /\b(\d+) IDs de caso únicos\b/,
    );
    if (
      decisionRows.length !== 1 ||
      Number(decisionTotal?.[1]) !== detailedStatuses.size
    ) {
      errors.push("O total de casos em D00-18 não corresponde ao catálogo.");
    }

    const stageRows = governanceDocuments.stageZero
      .split(/\r?\n/)
      .filter((line) => line.startsWith("| Testes/aceite/DoD |"));
    const stageSummary = stageRows[0]
      ? parseMarkdownTableRow(stageRows[0])[2]
      : undefined;
    const stageTotals = stageSummary?.match(
      /^(\d+) IDs únicos \((\d+) canônicos \+ (\d+) candidatos TC-Q\); (\d+) TODO e (\d+) PASS\b/,
    );
    if (
      stageRows.length !== 1 ||
      Number(stageTotals?.[1]) !== detailedStatuses.size ||
      Number(stageTotals?.[2]) !== canonicalTestIds.length ||
      Number(stageTotals?.[3]) !== candidateTestIds.length ||
      Number(stageTotals?.[4]) !== statuses.TODO ||
      Number(stageTotals?.[5]) !== statuses.PASS
    ) {
      errors.push(
        "O resumo de testes da Etapa 00 não corresponde ao catálogo.",
      );
    }
  }

  const stateSummaries = testPlan
    .split(/\r?\n/)
    .filter((line) => line.startsWith("**Estado:**"));
  const summary = stateSummaries[0];
  const declaredRanges = [
    ...(summary?.matchAll(/(\d+) IDs canônicos TC001–TC(\d+)/g) ?? []),
  ];
  const declaredTotals = [...(summary?.matchAll(/(\d+) IDs ao todo/g) ?? [])];
  const declaredCandidates = [
    ...(summary?.matchAll(/(\d+) casos candidatos TC-Q/g) ?? []),
  ];
  const declaredTodos = [...(summary?.matchAll(/(\d+) TODO\b/g) ?? [])];
  const declaredPasses = [...(summary?.matchAll(/(\d+) PASS\b/g) ?? [])];
  const declaredBlocked = [
    ...(summary?.matchAll(/(\d+) bloqueados?\b/gi) ?? []),
  ];
  const summarySaysNoBlocked =
    summary?.includes("sem bloqueios") === true ||
    /nenhum caso usa o rótulo `BLOCKED`/i.test(summary ?? "");
  const blockedSummaryMatches =
    statuses.BLOQUEADO === 0
      ? summarySaysNoBlocked &&
        (declaredBlocked.length === 0 ||
          (declaredBlocked.length === 1 && Number(declaredBlocked[0][1]) === 0))
      : !summarySaysNoBlocked &&
        declaredBlocked.length === 1 &&
        Number(declaredBlocked[0][1]) === statuses.BLOQUEADO;

  if (
    stateSummaries.length !== 1 ||
    !summary ||
    declaredRanges.length !== 1 ||
    declaredTodos.length !== 1 ||
    declaredPasses.length !== 1 ||
    !declaredRanges[0] ||
    Number(declaredRanges[0]?.[1]) !== TEST_CASE_COUNT ||
    Number(declaredRanges[0][2]) !== TEST_CASE_COUNT ||
    declaredTotals.length !== 1 ||
    Number(declaredTotals[0]?.[1]) !== detailedStatuses.size ||
    declaredCandidates.length !== 1 ||
    Number(declaredCandidates[0]?.[1]) !== candidateTestIds.length ||
    Number(declaredTodos[0]?.[1]) !== statuses.TODO ||
    Number(declaredPasses[0]?.[1]) !== statuses.PASS ||
    !blockedSummaryMatches
  ) {
    errors.push("O resumo de status não corresponde aos casos detalhados.");
  }

  return {
    errors,
    questionCount: questionIds.length,
    testCount: detailedStatuses.size,
    statuses,
  };
}
