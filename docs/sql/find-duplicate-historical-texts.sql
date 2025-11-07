-- Find duplicate historical texts
-- This query shows duplicates grouped by author, work_title, and section numbers

SELECT 
  author,
  work_title,
  book_number,
  chapter_number,
  section_number,
  COUNT(*) as duplicate_count,
  STRING_AGG(id::text, ', ') as ids,
  STRING_AGG(created_at::text, ', ') as created_dates
FROM historical_texts
GROUP BY author, work_title, book_number, chapter_number, section_number
HAVING COUNT(*) > 1
ORDER BY duplicate_count DESC, author, work_title;

-- To see the actual duplicate records:
SELECT 
  id,
  author,
  work_title,
  book_number,
  chapter_number,
  section_number,
  LENGTH(full_text) as text_length,
  created_at,
  updated_at,
  source_url
FROM historical_texts
WHERE (author, work_title, book_number, chapter_number, section_number) IN (
  SELECT author, work_title, book_number, chapter_number, section_number
  FROM historical_texts
  GROUP BY author, work_title, book_number, chapter_number, section_number
  HAVING COUNT(*) > 1
)
ORDER BY author, work_title, book_number, chapter_number, section_number, created_at;

