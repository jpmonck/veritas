alter table if exists user_profiles
  add column if not exists preferred_voice_id text default 'pNInz6obpgDQGcFmaJgB',
  add column if not exists authorial_window text default '7d';

update user_profiles
  set preferred_voice_id = 'pNInz6obpgDQGcFmaJgB'
  where preferred_voice_id is null;

