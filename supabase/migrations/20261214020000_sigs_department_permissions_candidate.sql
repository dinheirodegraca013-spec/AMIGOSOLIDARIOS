-- Candidate department capability codes only. Catalog presence grants no access.
INSERT INTO public.permissions (code, description) VALUES
  ('institution.departments.read',
   'M01 local candidate: read department labels within an explicitly authorized unit; catalog presence grants no access.'),
  ('institution.departments.create',
   'M01 local candidate: create a department within an explicitly authorized unit; catalog presence grants no access.'),
  ('institution.departments.metadata.update',
   'M01 local candidate: update department metadata within an explicitly authorized unit; catalog presence grants no access.'),
  ('institution.departments.status.update',
   'M01 local candidate: update department status within an explicitly authorized unit; catalog presence grants no access.');
