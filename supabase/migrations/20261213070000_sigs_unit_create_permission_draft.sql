-- M01 local RBAC draft. This catalog entry is only a proposed capability;
-- it does not assign a role or grant Data API access.
-- Institutional approval of M01 remains required before this is usable.

INSERT INTO public.permissions (code, description)
VALUES (
  'institution.units.metadata.create',
  'Unhomologated M01 candidate: create only unit metadata (required name and optional code; status defaults to active) under the singleton institution; unit assignments, accounts, roles, permissions, and operational records are excluded; authority and field allowlists remain pending.'
);
