CREATE VIEW public.admin_package_book WITH (security_invoker = true) AS
SELECT p.*, p.sessions_used_at_start + p.fractional_sessions_used + coalesce(s.logged,0) AS sessions_used,
greatest(0, p.sessions_total - p.sessions_used_at_start - p.fractional_sessions_used - coalesce(s.logged,0)) AS sessions_remaining,
CASE WHEN p.status='cancelled' THEN 'cancelled' WHEN p.sessions_used_at_start+p.fractional_sessions_used+coalesce(s.logged,0)>=p.sessions_total THEN 'completed' WHEN p.expires_on < current_date THEN 'expired' ELSE p.status END AS effective_status
FROM public.client_packages p LEFT JOIN (SELECT package_id, count(*) AS logged FROM public.package_sessions GROUP BY package_id) s ON s.package_id=p.id;
CREATE VIEW public.admin_package_summary WITH (security_invoker = true) AS
SELECT count(*) AS packages, count(DISTINCT lower(client_email)) AS clients, coalesce(sum(amount_cents),0) AS amount_cents,
count(*) FILTER (WHERE effective_status='active') AS active_packages,
coalesce(sum(sessions_remaining) FILTER (WHERE effective_status='active'),0) AS active_sessions_remaining FROM public.admin_package_book;
GRANT SELECT ON public.admin_package_book, public.admin_package_summary TO authenticated;
GRANT ALL ON public.admin_package_book, public.admin_package_summary TO service_role;