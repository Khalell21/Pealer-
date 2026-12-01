-- Durcissement (conseiller sécurité Supabase) :
-- 1. handle_new_user ne sert qu'au trigger d'inscription : personne ne doit pouvoir l'appeler via l'API.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
-- 2. search_path figé sur la fonction du trigger « mineur permanent ».
alter function public.minor_is_permanent() set search_path = '';
-- Note : record_message() reste appelable par les comptes connectés (voulu : compteur de l'appelant uniquement).
-- rate_windows n'a volontairement aucune policy : accès uniquement via record_message().
