-- Check if historical texts are actually full texts or just excerpts/table of contents

SELECT 
  id,
  author,
  work_title,
  LENGTH(full_text) as text_length,
  LENGTH(excerpt) as excerpt_length,
  LEFT(full_text, 200) as text_preview,
  LEFT(excerpt, 200) as excerpt_preview,
  created_at,
  updated_at,
  source_url
FROM historical_texts
ORDER BY author, work_title;

-- Check if any are suspiciously short (likely TOC or partial content)
SELECT 
  id,
  author,
  work_title,
  LENGTH(full_text) as text_length,
  CASE 
    WHEN LENGTH(full_text) < 1000 THEN '⚠️ VERY SHORT (likely incomplete)'
    WHEN LENGTH(full_text) < 5000 THEN '⚠️ SHORT (might be partial)'
    WHEN LENGTH(full_text) < 20000 THEN '✅ MEDIUM (probably complete)'
    ELSE '✅✅ LONG (full text)'
  END as content_status
FROM historical_texts
ORDER BY text_length DESC;

-- Average text length by author/work
SELECT 
  author,
  work_title,
  COUNT(*) as sections,
  AVG(LENGTH(full_text))::INTEGER as avg_length,
  MIN(LENGTH(full_text)) as min_length,
  MAX(LENGTH(full_text)) as max_length,
  SUM(LENGTH(full_text)) as total_length
FROM historical_texts
GROUP BY author, work_title
ORDER BY author, work_title;

