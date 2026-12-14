-- M03 permission-code candidates only. This adds no role mappings, user roles,
-- policies, grants, or operational capability. Institutional approval and
-- field/scope allowlists remain required before any code can authorize access.

INSERT INTO public.permissions (code, description) VALUES
  (
    'beneficiary.identity.create',
    'Unhomologated M03 candidate: create only the draft identity fields full_name and social_name; field, purpose, and scope allowlists remain pending.'
  ),
  (
    'beneficiary.identity.read',
    'Unhomologated M03 candidate: read only the draft identity fields full_name and social_name; field, purpose, and scope allowlists remain pending.'
  ),
  (
    'beneficiary.identity.update',
    'Unhomologated M03 candidate: update only the draft identity fields full_name and social_name; field, purpose, and scope allowlists remain pending.'
  )
ON CONFLICT (code) DO NOTHING;

COMMENT ON TABLE public.permissions IS
  'Candidate permission-code catalog only. Entries do not grant roles or API access; role mapping, fields, purposes, RLS policies, and privileges remain subject to institutional homologation.';
