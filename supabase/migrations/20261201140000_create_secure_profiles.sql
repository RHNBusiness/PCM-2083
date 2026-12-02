BEGIN;

CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA private TO authenticated, supabase_auth_admin;

CREATE TYPE public.app_role AS ENUM (
  'super_admin',
  'teacher',
  'student'
);

CREATE TYPE public.account_status AS ENUM (
  'pending',
  'active',
  'suspended'
);

REVOKE ALL ON TYPE public.app_role FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TYPE public.account_status FROM PUBLIC, anon, authenticated;
GRANT USAGE ON TYPE public.app_role, public.account_status TO authenticated;

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  role public.app_role NOT NULL DEFAULT 'student',
  account_status public.account_status NOT NULL DEFAULT 'pending',
  full_name text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT pg_catalog.now(),
  updated_at timestamptz NOT NULL DEFAULT pg_catalog.now(),
  CONSTRAINT profiles_full_name_length CHECK (char_length(full_name) <= 120)
);

COMMENT ON TABLE public.profiles IS
  'Application profile for an Auth user. Role and account status are not client-writable.';
COMMENT ON COLUMN public.profiles.role IS
  'Assigned only by trusted database administration or a future privileged workflow.';
COMMENT ON COLUMN public.profiles.account_status IS
  'Account activation is controlled by trusted database administration or a future privileged workflow.';

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles FORCE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.profiles FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.profiles TO authenticated;
GRANT UPDATE (full_name) ON TABLE public.profiles TO authenticated;

CREATE FUNCTION private.current_user_role()
RETURNS public.app_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT profile.role
  FROM public.profiles AS profile
  WHERE profile.id = (SELECT auth.uid());
$function$;

CREATE FUNCTION private.current_account_status()
RETURNS public.account_status
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT profile.account_status
  FROM public.profiles AS profile
  WHERE profile.id = (SELECT auth.uid());
$function$;

CREATE FUNCTION private.has_role(requested_role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SET search_path = ''
AS $function$
  SELECT private.current_account_status() = 'active'::public.account_status
     AND private.current_user_role() = requested_role;
$function$;

ALTER FUNCTION private.current_user_role() OWNER TO postgres;
ALTER FUNCTION private.current_account_status() OWNER TO postgres;

REVOKE ALL ON FUNCTION private.current_user_role() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION private.current_account_status() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION private.has_role(public.app_role) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION private.current_user_role() TO authenticated;
GRANT EXECUTE ON FUNCTION private.current_account_status() TO authenticated;
GRANT EXECUTE ON FUNCTION private.has_role(public.app_role) TO authenticated;

CREATE FUNCTION private.set_profile_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $function$
BEGIN
  NEW.updated_at := pg_catalog.now();
  RETURN NEW;
END;
$function$;

CREATE FUNCTION private.create_pending_student_profile()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  INSERT INTO public.profiles (
    id,
    role,
    account_status,
    full_name
  )
  VALUES (
    NEW.id,
    'student'::public.app_role,
    'pending'::public.account_status,
    pg_catalog.left(
      pg_catalog.btrim(COALESCE(NEW.raw_user_meta_data ->> 'full_name', '')),
      120
    )
  );

  RETURN NEW;
END;
$function$;

ALTER FUNCTION private.create_pending_student_profile() OWNER TO postgres;

REVOKE ALL ON FUNCTION private.set_profile_updated_at() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION private.create_pending_student_profile()
  FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION private.create_pending_student_profile()
  TO supabase_auth_admin;

CREATE TRIGGER profiles_set_updated_at
BEFORE UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION private.set_profile_updated_at();

CREATE TRIGGER pcm_create_pending_student_profile
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION private.create_pending_student_profile();

CREATE POLICY profiles_select_own_or_active_super_admin
ON public.profiles
FOR SELECT
TO authenticated
USING (
  id = (SELECT auth.uid())
  OR private.has_role('super_admin'::public.app_role)
);

CREATE POLICY profiles_update_own_personal_fields
ON public.profiles
FOR UPDATE
TO authenticated
USING (id = (SELECT auth.uid()))
WITH CHECK (id = (SELECT auth.uid()));

COMMIT;
