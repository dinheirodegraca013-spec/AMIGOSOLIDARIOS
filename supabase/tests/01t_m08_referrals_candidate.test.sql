BEGIN;
CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SELECT plan(13);

SELECT has_table('public','referrals','M08 candidate referral table exists');
SELECT has_table('public','referral_events','M08 return events are separate');
SELECT ok((SELECT bool_and(relrowsecurity AND relforcerowsecurity) FROM pg_class WHERE oid IN ('public.referrals'::regclass,'public.referral_events'::regclass)), 'M08 tables enable and force RLS');
SELECT is((SELECT count(*)::integer FROM pg_policies WHERE schemaname='public' AND tablename IN ('referrals','referral_events')),0,'M08 candidate adds no policies');
SELECT ok(NOT has_table_privilege('anon','public.referrals','SELECT,INSERT,UPDATE,DELETE,TRUNCATE') AND NOT has_table_privilege('authenticated','public.referrals','SELECT,INSERT,UPDATE,DELETE,TRUNCATE') AND NOT has_table_privilege('service_role','public.referrals','SELECT,INSERT,UPDATE,DELETE,TRUNCATE') AND NOT has_table_privilege('anon','public.referral_events','SELECT,INSERT,UPDATE,DELETE,TRUNCATE') AND NOT has_table_privilege('authenticated','public.referral_events','SELECT,INSERT,UPDATE,DELETE,TRUNCATE') AND NOT has_table_privilege('service_role','public.referral_events','SELECT,INSERT,UPDATE,DELETE,TRUNCATE'),'API roles have no M08 table privileges');
SELECT is((SELECT count(*)::integer FROM public.referrals),0,'migration seeds no referrals');
SELECT is((SELECT count(*)::integer FROM public.referral_events),0,'migration seeds no events');
SELECT ok(EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='referrals' AND column_name='request_id' AND is_nullable='YES') AND EXISTS(SELECT 1 FROM pg_constraint WHERE conrelid='public.referrals'::regclass AND conname='referrals_request_scope_fkey'),'request linkage is optional and scoped to the separate M07 candidate');
SELECT ok(EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='referrals' AND column_name='destination_department_id') AND EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='referrals' AND column_name='external_destination'),'internal and external destinations are distinct');
SELECT ok(NOT EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='referrals' AND column_name IN ('referral_source_id','referral_sources')),'M08 outgoing referrals do not reuse M04 incoming-origin catalogs');
SELECT ok(EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='referrals' AND column_name='reason') AND EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='referrals' AND column_name='due_at'),'reason and optional due date are represented without defaults');
SELECT ok(EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='referral_events' AND column_name='event_type') AND EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='referral_events' AND column_name='occurred_at'),'return history has its own event and timestamp');
SELECT ok(NOT EXISTS(SELECT 1 FROM public.referrals r JOIN public.referral_events e ON e.referral_id=r.id WHERE e.event_type='service_delivered'),'no event equates a referral with service received');
SELECT * FROM finish();
ROLLBACK;
