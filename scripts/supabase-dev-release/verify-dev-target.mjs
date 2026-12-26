import { pathToFileURL } from "node:url";

const knownProductionProjectRef = "ephujmowttoqckmlizpm";
const projectRefPattern = /^[a-z0-9]{20}$/;

export function verifyDevProjectTarget(projectRef, approvedDevProjectRef) {
  if (typeof projectRef !== "string" || !projectRefPattern.test(projectRef))
    throw new Error("A valid Supabase project ref is required.");
  if (
    typeof approvedDevProjectRef !== "string" ||
    !projectRefPattern.test(approvedDevProjectRef)
  )
    throw new Error(
      "SIGS_APPROVED_DEV_PROJECT_REF must identify an approved DEV project.",
    );
  if (projectRef === knownProductionProjectRef)
    throw new Error(
      "The known Production project is blocked from the DEV bundle.",
    );
  if (projectRef !== approvedDevProjectRef)
    throw new Error(
      "The requested project ref does not match the approved DEV project.",
    );
  return projectRef;
}

function main(args, env) {
  if (args.length !== 2 || args[0] !== "--project-ref")
    throw new Error(
      "Usage: node verify-dev-target.mjs --project-ref <approved-dev-project-ref>",
    );
  const projectRef = verifyDevProjectTarget(
    args[1],
    env.SIGS_APPROVED_DEV_PROJECT_REF,
  );
  process.stdout.write(`Approved DEV project ref: ${projectRef}\n`);
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  try {
    main(process.argv.slice(2), process.env);
  } catch (error) {
    process.stderr.write(`${error.message}\n`);
    process.exitCode = 1;
  }
}
