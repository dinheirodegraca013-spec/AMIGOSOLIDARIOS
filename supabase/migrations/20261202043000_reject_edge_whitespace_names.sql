-- Keep names and optional codes canonical at the database boundary.
-- btrim(text) removes ASCII spaces only; reject all POSIX whitespace at either edge.
ALTER TABLE public.organizations
  DROP CONSTRAINT organizations_name_nonblank_check,
  ADD CONSTRAINT organizations_name_nonblank_check
    CHECK (
      name = btrim(name)
      AND name ~ '[^[:space:]]'
      AND name !~ '^[[:space:]]|[[:space:]]$'
    );

ALTER TABLE public.units
  DROP CONSTRAINT units_name_nonblank_check,
  ADD CONSTRAINT units_name_nonblank_check
    CHECK (
      name = btrim(name)
      AND name ~ '[^[:space:]]'
      AND name !~ '^[[:space:]]|[[:space:]]$'
    );

ALTER TABLE public.units
  DROP CONSTRAINT units_code_nonblank_check,
  ADD CONSTRAINT units_code_nonblank_check
    CHECK (
      code IS NULL
      OR (
        code = btrim(code)
        AND code ~ '[^[:space:]]'
        AND code !~ '^[[:space:]]|[[:space:]]$'
      )
    );
