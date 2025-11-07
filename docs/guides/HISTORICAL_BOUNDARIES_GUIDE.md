# Historical Boundaries Guide

## Overview

The biblical geography map can display **period-specific historical boundaries** that change completely between different biblical periods. Each period shows only the political boundaries that existed during that time.

## Current Implementation

The map infrastructure is **ready** - we just need to import historical boundary polygon data into the `historical_boundaries` table.

### Database Schema

```sql
historical_boundaries (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL,                    -- e.g., "Babylonian Empire", "Kingdom of Judah"
  description TEXT,
  coordinates POLYGON,                   -- PostGIS polygon defining the boundary
  biblical_period TEXT,                  -- 'patriarchal', 'exodus', 'judges', 'united_kingdom', 'divided_kingdom', 'exile', 'post_exilic', 'intertestamental', 'nt'
  empire TEXT,                          -- 'Babylonian', 'Roman', 'Persian', etc.
  kingdom TEXT,                         -- 'Israel', 'Judah', etc.
  period_start INTEGER,                 -- Approximate start year (BCE, negative)
  period_end INTEGER,                   -- Approximate end year (BCE, negative)
  color TEXT,                           -- Optional hex color for display
  created_at TIMESTAMP,
  updated_at TIMESTAMP
)
```

## How It Works

1. **User selects a time period** (e.g., "Exile" or "NT")
2. **Map filters boundaries** by `biblical_period`
3. **Only boundaries for that period are displayed** as colored polygons
4. **Each period shows completely different boundaries**

## Example Period Differences

### Patriarchal Period (2000-1800 BC)
- Small city-states and tribal areas
- Canaanite city-states
- Early Egyptian control in some areas

### United Kingdom (1000-930 BC)
- Unified Kingdom of Israel under David/Solomon
- Boundaries from "Dan to Beersheba"
- Philistine territories

### Divided Kingdom (930-586 BC)
- **Northern Kingdom of Israel** (10 tribes)
- **Southern Kingdom of Judah** (2 tribes)
- Assyrian Empire expanding
- Aramean kingdoms

### Exile Period (586-538 BC)
- **Babylonian Empire** dominant
- No independent Israel/Judah
- Persian territories

### Post-Exilic (538-332 BC)
- **Persian Empire** (Achaemenid)
- Small Jewish province of Yehud
- Greek city-states beginning

### Intertestamental (332-63 BC)
- **Hellenistic Empires** (Seleucid, Ptolemaic)
- Hasmonean Kingdom (brief independence)
- Roman Republic expanding

### New Testament Period (1-100 AD)
- **Roman Empire** across entire region
- Judea as Roman province
- Decapolis (Greek cities)
- Parthian Empire (east)

## Data Sources

Historical boundary data can come from:

1. **Historical Atlases**
   - Barrington Atlas of the Greek and Roman World
   - Atlas of the Bible and Christianity
   - Historical Atlas of Ancient Mesopotamia

2. **Digital Datasets**
   - Pleiades (ancient world geographic data)
   - World History Encyclopedia
   - OpenHistoricalMap

3. **Manual Creation**
   - Trace boundaries from historical maps
   - Convert to GeoJSON polygons
   - Import into database

## Import Format

Boundaries need to be imported as PostGIS POLYGON geometries. Example:

```sql
INSERT INTO historical_boundaries (
  name,
  biblical_period,
  empire,
  coordinates,
  period_start,
  period_end
) VALUES (
  'Babylonian Empire',
  'exile',
  'Babylonian',
  ST_SetSRID(
    ST_GeomFromText(
      'POLYGON((44 32, 45 32, 45 33, 44 33, 44 32))'  -- Example coordinates
    ),
    4326
  )::POLYGON,
  -586,
  -538
);
```

Or via GeoJSON:

```sql
ST_SetSRID(
  ST_GeomFromGeoJSON('{
    "type": "Polygon",
    "coordinates": [[[lng1, lat1], [lng2, lat2], ...]]
  }'),
  4326
)::POLYGON
```

## Next Steps

1. **Source historical boundary data** for each biblical period
2. **Convert to PostGIS POLYGON format**
3. **Import into `historical_boundaries` table**
4. **Map will automatically display them** based on selected period!

## Color Coding

The map automatically colors boundaries by empire/kingdom:
- Roman = Red
- Greek = Blue  
- Persian = Green
- Babylonian = Purple
- Assyrian = Orange
- Israel = Cyan
- Judah = Yellow

## Current Status

✅ Infrastructure ready (table, API, map rendering)
✅ Period filtering works
✅ Color coding implemented
⏳ **Awaiting boundary data import**

