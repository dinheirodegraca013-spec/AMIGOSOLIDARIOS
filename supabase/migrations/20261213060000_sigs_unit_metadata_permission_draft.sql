-- M01 local RBAC draft. This capability is a candidate derived from the
-- proposed matrix; it does not assign any role or grant Data API access.
-- Institutional approval of M01 remains required before this is usable.

INSERT INTO public.permissions (code, description)
VALUES (
  'institution.units.metadata.read',
  'Unhomologated M01 candidate: read only unit metadata (id, name, code, status) at institutional scope; no user, role, beneficiary, or operational records; assignment and field allowlists remain pending.'
);
