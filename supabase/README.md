# PCM 2083 Supabase foundation

## Migration

`migrations/20261201140000_create_secure_profiles.sql` creates the initial
profile and role foundation. It does not create users or insert student data.
It is a Supabase-specific migration and must be applied with a database
administrator connection because it adds a trigger to `auth.users` and assigns
the narrowly scoped trigger/helper functions to `postgres`.

The Supabase CLI and project configuration are not currently present in this
repository. Do not apply this migration to a live project until the project
owner has reviewed the SQL and confirmed the target project.

### Apply through the Supabase Dashboard

1. Back up or create the intended Supabase project and confirm its project
   reference before applying any SQL.
2. Open **SQL Editor** in that project and create a new query.
3. Ensure the query runs with the `postgres` database role.
4. Paste the complete contents of
   `migrations/20261201140000_create_secure_profiles.sql` and run it once.
5. Confirm the query completed successfully. Do not manually insert profile
   rows or re-run a partially failed migration without first checking which
   objects were created.
6. In **Project Settings > API**, keep the `private` schema out of the exposed
   API schemas. The migration grants authenticated users only the schema usage
   required for RLS helper calls.
7. Verify the migration objects in SQL Editor:

   ```sql
   SELECT
     to_regclass('public.profiles') AS profiles_table,
     to_regprocedure('private.current_user_role()') AS role_helper,
     to_regprocedure('private.current_account_status()') AS status_helper,
     to_regprocedure('private.has_role(public.app_role)') AS has_role_helper;

   SELECT tgname, tgenabled
   FROM pg_catalog.pg_trigger
   WHERE tgrelid = 'auth.users'::regclass
     AND tgname = 'pcm_create_pending_student_profile'
     AND NOT tgisinternal;

   SELECT policyname, cmd
   FROM pg_catalog.pg_policies
   WHERE schemaname = 'public'
     AND tablename = 'profiles'
   ORDER BY policyname;
   ```

The SQL Editor is an administrative context and bypasses ordinary client RLS
checks. These queries confirm objects exist; they do **not** prove the policies
work for real authenticated users. Do not treat this as an RLS test.

If applying through the Supabase CLI later, use the migration workflow and
migration history rather than applying the same SQL a second time. When a
migration has already been run manually, reconcile its version with the CLI's
migration history before running `db push`.

## Approving pending student accounts

After the identity migration and first Super Admin bootstrap are complete,
apply `migrations/20261202114900_approve_pending_students.sql` as a separate,
reviewed migration. It adds a narrowly scoped RPC for approving a profile only
when the caller is an active Super Admin and the target is a pending student.
The function changes only `account_status`; it cannot assign roles or approve
teachers or other Super Admins.

Run this migration once in the intended Supabase project's SQL Editor as the
`postgres` database role. Confirm that it completes before deploying the
frontend that calls the RPC. Do not execute it against production without
review and approval.

The application shows the approval queue only to an active Super Admin. RLS
continues to control profile reads, and the RPC checks the caller's role again
inside PostgreSQL. Do not grant clients direct update access to
`account_status`. Students who are already signed in can use **Check approval
status** after an administrator approves them.

This migration has not been applied or tested against a live Supabase project.

## One-time first Super Admin provisioning

The Auth trigger intentionally creates every new Auth user as a pending
student, regardless of role metadata. Provision the first Super Admin manually
from the trusted Supabase Dashboard; do not add a bootstrap secret or service
role key to the application.

1. In **Authentication → Users**, create/invite the designated administrator
   using the approved institutional email. Complete email verification.
2. Copy that user's Auth UUID from the Dashboard. Confirm the email and UUID
   before continuing.
3. In **SQL Editor**, run the following once, replacing the placeholder with
   that UUID:

   ```sql
   BEGIN;
   SET TRANSACTION ISOLATION LEVEL READ COMMITTED;

   DO $bootstrap$
   DECLARE
     target_user_id uuid := 'REPLACE_WITH_AUTH_USER_UUID'::uuid;
   BEGIN
     PERFORM pg_catalog.pg_advisory_xact_lock(20832083, 1);

     IF EXISTS (
       SELECT 1
       FROM public.profiles
       WHERE role = 'super_admin'::public.app_role
     ) THEN
       RAISE EXCEPTION 'A Super Admin profile already exists; bootstrap stopped.';
     END IF;

     IF NOT EXISTS (
       SELECT 1
       FROM auth.users
       WHERE id = target_user_id
     ) THEN
       RAISE EXCEPTION 'The specified Auth user does not exist; bootstrap stopped.';
     END IF;

     UPDATE public.profiles
     SET
       role = 'super_admin'::public.app_role,
       account_status = 'active'::public.account_status,
       updated_at = pg_catalog.now()
     WHERE id = target_user_id
       AND role = 'student'::public.app_role
       AND account_status = 'pending'::public.account_status;

     IF NOT FOUND THEN
       RAISE EXCEPTION
         'The profile is missing or is not a pending student; bootstrap stopped.';
     END IF;
   END;
   $bootstrap$;

   COMMIT;
   ```

The transaction-level advisory lock serializes this bootstrap. The explicit
`READ COMMITTED` isolation ensures a waiting attempt checks for the first
Super Admin using a fresh snapshot after the earlier transaction commits.

4. Verify the intended profile in SQL Editor:

   ```sql
   SELECT id, role, account_status
   FROM public.profiles
   WHERE id = 'REPLACE_WITH_AUTH_USER_UUID'::uuid;
   ```

Keep the UUID and the administrative procedure in an approved operations
record, not in application source. Do not run this bootstrap block again or
grant administrator access to another account through client-side profile
updates. Role and status administration beyond this first bootstrap is outside
this migration and requires a separately reviewed privileged workflow.

## Security boundaries and limitations

- Client grants allow profile reads subject to RLS and updates to `full_name`
  only. There are no client insert/delete grants or policies.
- The role/status columns have no client update grant, including for
  Super Admin users. The separate pending-student approval RPC can only change
  a pending student's account status to active; role changes remain restricted
  to trusted database administration or a separately reviewed workflow.
- `private.current_user_role()` and
  `private.current_account_status()` are `SECURITY DEFINER` only to read the
  current caller's profile without recursively invoking its RLS policy. They
  have no user-id argument, use a fixed empty `search_path`, are owned by
  `postgres`, and have execute access restricted to `authenticated`.
- `private.create_pending_student_profile()` is `SECURITY DEFINER` only because
  Supabase Auth must create a profile despite client-facing table restrictions.
  It uses a fixed empty `search_path`, inserts constant `student` and `pending`
  values, and is executable by `supabase_auth_admin` for the Auth trigger.
- The trigger copies only the optional `full_name` metadata field. It ignores
  client-supplied role and status metadata.
- No live Supabase project was connected to or tested during this change.
