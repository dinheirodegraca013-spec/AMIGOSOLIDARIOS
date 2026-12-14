export function hasOnlySelfConnectSource(csp) {
  const connectDirectives = csp
    .split(";")
    .map((directive) => directive.trim())
    .filter((directive) => directive.split(/\s+/, 1)[0] === "connect-src");

  return (
    connectDirectives.length === 1 &&
    connectDirectives[0] === "connect-src 'self'"
  );
}
