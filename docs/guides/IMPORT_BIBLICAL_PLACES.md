# Importing Biblical Places

This guide explains how to import biblical places into your database.

## Quick Start

1. **Run the migration** (if not already done):
   ```bash
   # Apply the migration to create tables
   supabase migration up
   # Or if using Supabase CLI:
   supabase db push
   ```

2. **Import places**:
   ```bash
   npm run import:biblical-places
   ```

## What Gets Imported

The script imports **15 major biblical places** including:

- **Jerusalem** - Capital of Israel/Judah, site of the Temple
- **Bethlehem** - Birthplace of David and Jesus
- **Nazareth** - Hometown of Jesus
- **Capernaum** - Base of Jesus' ministry
- **Jericho** - First city conquered in the Promised Land
- **Sea of Galilee** - Center of Jesus' ministry
- **Mount Sinai** - Where God gave the Ten Commandments
- **Babylon** - Capital of Babylonian Empire
- **Nineveh** - Capital of Assyrian Empire
- **Rome** - Capital of Roman Empire
- **Corinth** - Important Greek city
- **Ephesus** - Major city in Asia Minor
- **Damascus** - Where Paul was converted
- **Samaria** - Capital of Northern Kingdom
- **Mount of Olives** - Where Jesus prayed before arrest

## Data Included

For each place:
- **Coordinates** (latitude/longitude)
- **Alternate names** (e.g., "City of David" for Jerusalem)
- **Place type** (city, mountain, sea, etc.)
- **Historical periods** (when it was significant)
- **Book references** (which books/chapters mention it)
- **OT/NT mention counts**
- **Significance** (why it's important)
- **Kingdom/Empire** (political context)
- **Timeline periods** (historical boundaries)

## Adding More Places

To add more places, edit `scripts/import-biblical-places.ts` and add entries to the `BIBLICAL_PLACES` array:

```typescript
{
  name: 'Place Name',
  alternate_names: ['Alt Name 1', 'Alt Name 2'],
  coordinates: { lat: 31.7683, lng: 35.2137 },
  place_type: 'city',
  country: 'Israel',
  historical_periods: ['nt'],
  first_mentioned: 'Matthew 1:1',
  ot_mentions: 0,
  nt_mentions: 5,
  significance: 'Description of why this place matters',
  kingdom: 'Judah',
  empire: 'Roman',
  book_references: [
    { book: 'matthew', chapters: [1, 2, 3] },
  ],
}
```

## Data Sources

For comprehensive place data, consider:

1. **OpenBible.info** - Google Earth KMZ files with biblical locations
2. **TIPNR Dataset** - Comprehensive biblical names with geolocation
3. **Project Gutenberg** - "Names and Places in the Old and New Testament"
4. **Logos Bible Software** - Biblical Places Dataset (commercial)

## Next Steps

After importing places, you can:
- View them on the Geography map (`/search?tab=geography`)
- Filter by time period or book
- See historical boundaries and events
- Explore connections between places

## Troubleshooting

**Error: "Function insert_biblical_place does not exist"**
- Make sure you've run the migration that creates the helper functions

**Error: "PostGIS extension not enabled"**
- The migration should enable PostGIS automatically
- If not, run: `CREATE EXTENSION IF NOT EXISTS postgis;` in Supabase SQL editor

**Coordinates not showing on map**
- Check that coordinates are in correct format (lat, lng)
- Verify PostGIS POINT is being created correctly
- Check browser console for API errors

