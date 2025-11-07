-- Identify duplicates where some have NULL and others have 0
-- This helps decide which records to keep

-- Show all records grouped by author/work with NULL vs 0 differences
SELECT 
  author,
  work_title,
  book_number,
  chapter_number,
  section_number,
  COUNT(*) as count,
  STRING_AGG(
    CASE 
      WHEN chapter_number IS NULL AND section_number IS NULL THEN 'NULL'
      WHEN chapter_number = 0 AND section_number = 0 THEN 'ZERO'
      ELSE 'MIXED'
    END || ' (id: ' || id::text || ', len: ' || LENGTH(full_text)::text || ')',
    ' | '
  ) as record_details
FROM historical_texts
GROUP BY author, work_title, book_number, chapter_number, section_number
ORDER BY author, work_title;

-- More detailed view: Show side-by-side comparison
WITH grouped AS (
  SELECT 
    author,
    work_title,
    book_number,
    chapter_number,
    section_number,
    COUNT(*) as count
  FROM historical_texts
  GROUP BY author, work_title, book_number, chapter_number, section_number
)
SELECT 
  g1.author,
  g1.work_title,
  g1.book_number,
  g1.chapter_number as chapter_1,
  g1.section_number as section_1,
  g1.count as count_1,
  g2.chapter_number as chapter_2,
  g2.section_number as section_2,
  g2.count as count_2
FROM grouped g1
JOIN grouped g2 ON 
  g1.author = g2.author 
  AND g1.work_title = g2.work_title
  AND COALESCE(g1.book_number, 0) = COALESCE(g2.book_number, 0)
WHERE 
  (g1.chapter_number IS NULL AND g2.chapter_number = 0)
  OR (g1.chapter_number = 0 AND g2.chapter_number IS NULL)
  OR (g1.section_number IS NULL AND g2.section_number = 0)
  OR (g1.section_number = 0 AND g2.section_number IS NULL)
ORDER BY g1.author, g1.work_title;

-- Records with NULL (delete these - old format)
SELECT 
  id,
  author,
  work_title,
  book_number,
  chapter_number,
  section_number,
  LENGTH(full_text) as text_length,
  created_at,
  updated_at
FROM historical_texts
WHERE chapter_number IS NULL OR section_number IS NULL
ORDER BY author, work_title, created_at;

-- Records with 0 (keep these - correct format)
SELECT 
  id,
  author,
  work_title,
  book_number,
  chapter_number,
  section_number,
  LENGTH(full_text) as text_length,
  created_at,
  updated_at
FROM historical_texts
WHERE chapter_number = 0 AND section_number = 0
ORDER BY author, work_title, created_at;

