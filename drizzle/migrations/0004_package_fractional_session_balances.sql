ALTER TABLE public.client_packages ADD COLUMN fractional_sessions_used numeric NOT NULL DEFAULT 0 CHECK (fractional_sessions_used >= 0 AND fractional_sessions_used < 1);
ALTER TABLE public.client_packages ADD CONSTRAINT client_packages_fractional_within_total CHECK (sessions_used_at_start + fractional_sessions_used <= sessions_total);
CREATE OR REPLACE FUNCTION public.check_package_session_limit()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
DECLARE _total integer; _start numeric; _logged integer;
BEGIN
 SELECT sessions_total, sessions_used_at_start + fractional_sessions_used INTO _total, _start FROM public.client_packages WHERE id = new.package_id FOR UPDATE;
 IF _total IS NULL THEN RAISE EXCEPTION 'package not found'; END IF;
 SELECT count(*) INTO _logged FROM public.package_sessions WHERE package_id = new.package_id;
 IF _start + _logged + 1 > _total THEN RAISE EXCEPTION 'not enough sessions remaining for a full session'; END IF;
 RETURN new;
END $$;
CREATE OR REPLACE FUNCTION public.check_package_total()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
DECLARE _logged integer;
BEGIN
 SELECT count(*) INTO _logged FROM public.package_sessions WHERE package_id = new.id;
 IF new.sessions_used_at_start + new.fractional_sessions_used + _logged > new.sessions_total THEN RAISE EXCEPTION 'sessions used cannot exceed the sessions in the package'; END IF;
 RETURN new;
END $$;