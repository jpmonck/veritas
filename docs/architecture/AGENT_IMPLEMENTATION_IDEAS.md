# Implementation Ideas for Veritas Ex Omnia Agents

## Quick Wins (Start Here)

### 1. Hero Search → Orchestrator + Basic Research
**User Type**: "What does John 1:14 mean?"

**Simple Agent Flow**:
\`\`\`
Hero Search Input
  ↓
Orchestrator Agent
  ↓
  ├─→ Parse query (verse detection, topic extraction)
  └─→ Dispatch to Exegetical Agent
       ↓
  Return: Verse text + basic lexical data + 2-3 cross-references
\`\`\`

**UI Update**: Search results replace hero section with Interactive Results Panel

---

### 2. Word Click Interaction
**User Type**: Click "Word" in John 1:14

**Simple Agent Flow**:
\`\`\`
Word Click Event
  ↓
Lexical Analysis Agent
  ↓
  └─→ Lookup word (λόγος) → Strong's → Definition
       ↓
  Update Right Panel with:
    - Greek word + transliteration
    - Definition
    - 3-5 key cross-references (from static list)
    - 1-2 brief commentary quotes (from curated set)
\`\`\`

**Progress**: Makes the existing UI fully functional without complex backend

---

## Medium Complexity

### 3. Historical Harmony Visualization
**User Type**: Viewing a verse, wants historical context

**Agent Flow**:
\`\`\`
Historical Harmony Agent
  ↓
Query: "How has [verse/theme] been understood across history?"
  ↓
Returns timeline data:
  [
    {era: "Early Church", voices: [...], events: [...]},
    {era: "Medieval", voices: [...], events: [...]},
    {era: "Reformation", voices: [...], events: [...]}
  ]
  ↓
UI: Beautiful timeline visualization in Connections Panel
\`\`\`

**UI Design Idea**: 
- Horizontal timeline with eras
- Hover for theologian quotes
- Click to expand full commentary

---

### 4. Research Journey Builder
**User Type**: "Show me how grace connects through Scripture"

**Agent Flow**:
\`\`\`
Systematic Connection Agent
  ↓
Theme: "grace"
  ↓
Finds verses: Ephesians 2:8, Titus 2:11, Romans 3:24, John 1:14, etc.
Historical Agent: Traces grace in theology
  ↓
Research Journey Constructor
  ↓
Builds logical pathway:
  Start → Theme Exploration → Historical Development → Systematic Categories
\`\`\`

**UI**: Replace static "Featured Research Journey" with dynamic, user-generated journey

---

## Advanced Features

### 5. Multi-Source Synthesis
**User Type**: Complex query like "Compare how Augustine and Calvin understood predestination in Romans 9"

**Agent Orchestration**:
\`\`\`
Orchestrator
  ↓
  ├─→ Exegetical: Romans 9 analysis
  ├─→ Historical: Augustine on predestination
  ├─→ Historical: Calvin on predestination  
  └─→ Systematic: Predestination in systematic theology
       ↓
Synthesis Agent (NEW)
  ├─→ Compare perspectives
  ├─→ Highlight agreements/disagreements
  ├─→ Show historical development
  └─→ Present respectfully (not combative)
\`\`\`

---

### 6. Personal Research Library
**User Agent**: Remembers user's research

**Capabilities**:
- Saves research sessions
- Learns favorite theologians
- Remembers topics of interest
- Suggests related research ("Based on your interest in John 1:14, you might explore...")

**Implementation**:
- Agent with persistent memory
- User research history database
- Recommendation engine

---

### 7. Parallel Passage Explorer
**User Type**: Reading John 1:14, wants to see parallel concepts

**Agent Flow**:
\`\`\`
Exegetical Agent
  ↓
Identifies themes: incarnation, word, flesh, glory
  ↓
Parallel Passage Agent (NEW)
  ↓
Finds conceptually similar passages:
  - Genesis 1:1 (creation through word)
  - Philippians 2:5-11 (kenosis, incarnation)
  - Colossians 1:15-20 (pre-existence)
  ↓
Groups by theme similarity
\`\`\`

**UI**: New tab in Connections Panel: "Parallel Passages"

---

## Data Sources Strategy

### Phase 1: Static/Cached Data
- Use public domain translations (ESV, KJV, ASV)
- Pre-processed Strong's concordance data
- Curated commentary quotes (public domain classics)
- Static cross-reference lists

**Benefit**: Fast, reliable, no external API calls

### Phase 2: API Integration
- Bible API for multiple translations
- Theological database APIs
- Academic paper search (open access)

### Phase 3: RAG System
- Vector embeddings of theological corpus
- Semantic search across large text collections
- Private corpus support (user's own library)

---

## Agent Communication Patterns

### Pattern 1: Request-Response (Simple)
\`\`\`typescript
const result = await exegeticalAgent.run({
  verse: "John 1:14",
  includeLexical: true,
  includeContext: true
});
\`\`\`

### Pattern 2: Streaming (For Large Results)
\`\`\`typescript
const stream = await orchestratorAgent.stream({
  query: "Tell me about grace in the New Testament"
});

for await (const chunk of stream) {
  updateUI(chunk);
}
\`\`\`

### Pattern 3: Event-Driven (Interactive)
\`\`\`typescript
// User clicks word
eventBus.emit('word:clicked', { word: 'Word', verse: 'John 1:14' });

// Lexical agent listens
lexicalAgent.on('word:clicked', async (event) => {
  const analysis = await analyze(event.word);
  eventBus.emit('lexical:complete', analysis);
});
\`\`\`

---

## UI Integration Points

### 1. Hero Search Bar
\`\`\`typescript
// components/hero-section.tsx
const handleSearch = async (query: string) => {
  const results = await orchestratorAgent.run({ query });
  setSearchResults(results);
  // Navigate to results view
};
\`\`\`

### 2. Word Click Handler
\`\`\`typescript
// components/interactive-results-panel.tsx
const handleWordClick = async (word: string, verse: string) => {
  const analysis = await lexicalAgent.run({ word, verse });
  setSelectedWord(analysis);
  // Update Connections Panel
};
\`\`\`

### 3. Source Explorer Filter
\`\`\`typescript
// Filter changes dispatch to appropriate agent
const handleSourceFilter = (source: 'scripture' | 'historical' | 'systematic') => {
  const agent = sourceAgentMap[source];
  const results = await agent.run({ context: currentVerse });
  // Update center panel
};
\`\`\`

---

## Technical Stack Suggestions

### Agent Framework: Mastra (✓ Installed)
- Agent primitives
- Memory management
- Tool calling
- Observability

### Vector Database (for RAG):
- **Option 1**: Pinecone (cloud, easy)
- **Option 2**: Weaviate (self-hostable)
- **Option 3**: Chroma (simple, local)

### Text Processing:
- **LangChain** or **LangGraph** for complex workflows
- **OpenAI Embeddings** or **Cohere** for semantic search

### Bible/Text APIs:
- **API.Bible** (free tier available)
- **Bible Gateway** (scraping - be respectful)
- **ESV API** (limited free tier)

---

## Development Phases

### Phase 1: MVP (1-2 weeks)
- ✅ Orchestrator Agent
- ✅ Exegetical Agent (basic)
- ✅ Lexical Agent
- ✅ Static data sources
- ✅ Word click → Lexical analysis working
- ✅ Basic search → Results displayed

**Success Metric**: User can search a verse and click words to see definitions

### Phase 2: Rich Context (2-3 weeks)
- ✅ Historical Harmony Agent
- ✅ Commentary Retrieval Agent
- ✅ Cross-Reference Discovery
- ✅ API integrations
- ✅ Historical timeline visualization

**Success Metric**: User sees historical development of a doctrine

### Phase 3: Deep Connections (3-4 weeks)
- ✅ Systematic Connection Agent
- ✅ Research Journey Constructor
- ✅ Parallel Passage Explorer
- ✅ Multi-agent synthesis
- ✅ RAG integration

**Success Metric**: User can follow thematic threads across entire canon

---

## User Experience Flow

### Discovery Mode
1. User lands → Sees hero with search
2. Types query → Orchestrator processes
3. Results appear → Interactive panel with verse
4. User explores → Clicks words, sees connections
5. User deepens → Follows cross-references, reads commentaries

### Research Mode
1. User starts with verse (e.g., John 1:14)
2. Exegetical Agent provides analysis
3. User clicks "Historical Harmony" → Timeline appears
4. User clicks "Systematic Connection" → Themes revealed
5. User builds journey → Saves research session

### Exploration Mode
1. User browses Source Explorer
2. Filters by "Church Fathers"
3. Historical Agent shows relevant passages
4. User clicks commentary → Full quote appears
5. User follows journey suggestion → New research path

---

## Trust & Accuracy Principles

1. **Always Attribute**: Every quote shows author + work + era
2. **Show Confidence**: Low-confidence connections marked as "tentative"
3. **Respect Traditions**: Don't favor one theological tradition
4. **Allow Disagreement**: Show where theologians differ respectfully
5. **Source Transparency**: Make data sources clear

---

## Next Immediate Steps

1. **Set up Mastra project structure**
   \`\`\`
   /agents
     /orchestrator
     /exegetical
     /lexical
     /historical
     /systematic
   \`\`\`

2. **Create first agent** (Orchestrator + simple Exegetical)

3. **Connect to UI** (Wire search bar to orchestrator)

4. **Test with real queries** (Start simple: "John 1:14")

5. **Iterate based on UX feedback**
