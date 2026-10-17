-- One Greek row per token. The previous key kept a single Strong's number
-- per verse, so a repeated article or conjunction was discarded.

alter table greek_occurrences
  drop constraint if exists greek_occurrences_strongs_book_chapter_verse_key;

do $$
begin
  if not exists (
    select 1
    from greek_occurrences
    where position is not null
    group by book, chapter, verse, position
    having count(*) > 1
  ) then
    create unique index if not exists greek_occurrences_verse_position_key
      on greek_occurrences (book, chapter, verse, position);
  end if;
end $$;
