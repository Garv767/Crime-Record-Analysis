-- Shifts stored CRPA timestamps forward so the most recent incident lands on
-- CURRENT_DATE while preserving all relative intervals between records.
-- Safe and idempotent: when the latest record is already today (or newer),
-- shift_days is 0 and no rows are modified.

BEGIN;

DO $$
DECLARE
  latest_date date;
  shift_days  integer;
BEGIN
  SELECT MAX(occurrence_timestamp)::date INTO latest_date FROM public.CRPA_crimes;

  IF latest_date IS NULL THEN
    RAISE NOTICE 'CRPA_crimes is empty; skipping date refresh.';
    RETURN;
  END IF;

  shift_days := GREATEST(0, CURRENT_DATE - latest_date);

  IF shift_days = 0 THEN
    RAISE NOTICE 'CRPA dates are already up to date (latest: %).', latest_date;
    RETURN;
  END IF;

  UPDATE public.CRPA_crimes
  SET occurrence_timestamp = occurrence_timestamp + make_interval(days => shift_days);

  IF to_regclass('public.CRPA_evidence') IS NOT NULL THEN
    UPDATE public.CRPA_evidence
    SET collection_date = collection_date + shift_days
    WHERE collection_date IS NOT NULL;
  END IF;

  IF to_regclass('public.CRPA_fir_records') IS NOT NULL THEN
    UPDATE public.CRPA_fir_records
    SET fir_date = fir_date + shift_days
    WHERE fir_date IS NOT NULL;
  END IF;

  IF to_regclass('public.CRPA_audit_logs') IS NOT NULL THEN
    UPDATE public.CRPA_audit_logs
    SET timestamp = timestamp + make_interval(days => shift_days)
    WHERE timestamp IS NOT NULL;
  END IF;

  RAISE NOTICE 'Shifted CRPA database dates forward by % days (new latest: %).', shift_days, latest_date + shift_days;
END $$;

COMMIT;
