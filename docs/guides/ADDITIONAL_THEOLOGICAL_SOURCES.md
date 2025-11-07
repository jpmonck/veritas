# Additional Theological Sources on Gutenberg and Elsewhere

## Summary

Based on the import results:
- **Gutenberg**: Excellent source - clean, full texts (600k-2M chars)
- **CCEL**: Inconsistent - sometimes works (Table Talk: 59k chars), often returns TOC pages (3-4k chars)
- **Internet Archive**: Needs PDF/EPUB parsing (complex, not yet implemented)

## Major Works Successfully Imported

### From Gutenberg:
- Augustine - Confessions (612k chars)
- Augustine - City of God (1.3M chars)
- Calvin - Institutes (1.9M chars)

### From CCEL (when it worked):
- Luther - Table Talk (59k chars)

## Additional Theologians on Gutenberg

### Puritan Era (17th-18th Century):
1. **Jonathan Edwards** (1703-1758)
   - Sinners in the Hands of an Angry God
   - Religious Affections
   - Freedom of the Will

2. **John Bunyan** (1628-1688)
   - The Pilgrim's Progress
   - Grace Abounding

3. **Charles Spurgeon** (1834-1892)
   - Morning and Evening (devotionals)
   - Sermons collections

### Early Church Fathers:
1. **Tertullian** (c. 155-220)
   - Apology
   - Against Heresies

2. **Clement of Alexandria** (c. 150-215)
   - Stromata
   - Paedagogus

3. **Origen** (c. 185-254)
   - On First Principles
   - Against Celsus

### Reformation & Post-Reformation:
1. **John Owen** (1616-1683)
   - Death of Death in the Death of Christ
   - Communion with God

2. **Richard Baxter** (1615-1691)
   - The Reformed Pastor
   - The Saints' Everlasting Rest

3. **Thomas à Kempis** (1380-1471)
   - The Imitation of Christ

## Other Legitimate Sources

### Internet Archive (archive.org)
- **Pros**: Massive collection, many scanned books
- **Cons**: Requires PDF/EPUB parsing (complex)
- **Best for**: Works not on Gutenberg

### Internet Sacred Text Archive (sacred-texts.com)
- **Pros**: Focused on religious texts
- **Cons**: Some texts may be shorter formats
- **Best for**: Eastern religions, comparative theology

### HathiTrust
- **Pros**: Academic library, high quality
- **Cons**: Access restrictions, may require institution
- **Best for**: Academic research

### Loeb Classical Library (Harvard)
- **Pros**: High-quality translations with original languages
- **Cons**: Some content behind paywall
- **Best for**: Original language + translation side-by-side

## CCEL Strategy

CCEL works inconsistently:
- ✅ **When it works**: Finds chapter links and aggregates content (Table Talk: 59k chars)
- ❌ **When it fails**: Returns TOC/landing pages (3-4k chars)

**Recommendation**: Keep CCEL as fallback but validate text length (>10k chars) before accepting.

## Next Steps

1. **Add more Gutenberg works** to the import list
2. **Search Gutenberg by author** for additional theologians
3. **Implement Internet Archive parsing** for works not on Gutenberg
4. **Manual import** for works only available in PDF/EPUB formats

## Gutenberg Search Tips

Search Gutenberg by:
- Author name: https://www.gutenberg.org/ebooks/search/?query=author:Augustine
- Subject: https://www.gutenberg.org/ebooks/search/?query=subject:theology
- Title keywords: https://www.gutenberg.org/ebooks/search/?query=confessions

## Works Needing Alternative Sources

These major works need Gutenberg IDs or alternative sources:
- Summa Theologica (Aquinas) - extremely large, may need multiple files
- Commentary on Romans (Calvin) - check Gutenberg
- On Christian Doctrine (Augustine) - check Gutenberg
- Enchiridion (Augustine) - check Gutenberg
- On the Trinity (Augustine) - check Gutenberg

