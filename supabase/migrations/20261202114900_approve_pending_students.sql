BEGIN;

CREATE OR REPLACE FUNCTION public.approve_pending_student(target_profile_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  IF auth.uid() IS NULL
     OR private.has_role('super_admin'::public.app_role) IS DISTINCT FROM TRUE THEN
    RAISE EXCEPTION 'Insufficient privilege'
      USING ERRCODE = '42501';
  END IF;

  UPDATE public.profiles
  SET account_status = 'active'
  WHERE id = target_profile_id
    AND role = 'student'::public.app_role
    AND account_status = 'pending'::public.account_status;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'No pending student profile found'
      USING ERRCODE = 'P0002';
  END IF;
END;
$function$;

ALTER FUNCTION public.approve_pending_student(uuid) OWNER TO postgres;

REVOKE ALL ON FUNCTION public.approve_pending_student(uuid)
  FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.approve_pending_student(uuid)
  TO authenticated;

COMMIT;
