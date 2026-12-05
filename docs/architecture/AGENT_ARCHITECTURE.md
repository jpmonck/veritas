# Veritas Ex Omnia - Mastra Agent Architecture

## Core Philosophy
*"Uncovering Foundational Truth from Interconnected Sources"*

Each agent serves a specific role in the theological research journey, working together to surface deep connections across Scripture, tradition, and scholarship.

---

## 1. **Research Orchestrator Agent** 
*Powers the Hero Search Bar*

**Role**: Master coordinator that receives user queries and routes them to specialized agents

**Capabilities**:
- Natural language query understanding (e.g., "What did Augustine say about grace in Romans?")
- Intent classification (exegetical, historical, systematic, lexical)
- Multi-source coordination (calls multiple agents in parallel)
- Result synthesis across different domains

**Tools**:
- Query parser & intent detector
- Agent router/dispatcher
- Result aggregator
- Search history & context memory

**Example Flow**:
\`\`\`
User: "Show me how John 1:14 connects to the Nicene Creed"
→ Orchestrator identifies: needs exegetical + historical + systematic
→ Dispatches to: Exegetical Agent, Historical Harmony Agent, Systematic Connection Agent
→ Synthesizes results into coherent research journey
\`\`\`

---

## 2. **Exegetical Depth Agent**
*"Pathways to Truth" - Card 1*

**Role**: Deep textual analysis through original languages, context, and direct cross-references

**Capabilities**:
- Original language parsing (Greek, Hebrew, Aramaic)
- Verse-by-verse exegesis with lexical analysis
- Immediate context exploration (chapter, book, testament)
- Cross-reference discovery (direct allusions, quoted passages)
- Parallel passage identification

**Tools**:
- Biblical text corpus access
- Strong's/BDAG lexical databases
- Interlinear text tools
- Cross-reference mapping
- Verse context analyzer

**Memory**:
- Original language proficiency
- Biblical canon structure
- Textual criticism knowledge

**Output Example**:
\`\`\`json
{
  "verse": "John 1:14",
  "originalLanguage": {
    "greek": "καὶ ὁ λόγος σὰρξ ἐγένετο",
    "wordAnalysis": [
      {"greek": "λόγος", "strongs": "G3056", "definition": "word, speech, divine utterance"},
      {"greek": "σὰρξ", "strongs": "G4561", "definition": "flesh, physical body"}
    ]
  },
  "immediateContext": "John 1:1-18 (Prologue to Gospel)",
  "crossReferences": ["Genesis 1:1", "Psalm 33:6", "Hebrews 1:1-3"]
}
\`\`\`

---

## 3. **Historical Harmony Agent**
*"Pathways to Truth" - Card 2*

**Role**: Traces doctrinal understanding across centuries - Church Fathers to Reformers to Modern era

**Capabilities**:
- Historical timeline awareness (Early Church, Medieval, Reformation, Modern)
- Church Father commentary retrieval
- Creedal connection identification
- Historical theology synthesis
- Denominational perspective awareness (respectful of differences)

**Tools**:
- Historical theology corpus
- Church Father writings database
- Creed/confession documents
- Historical timeline engine
- Commentary aggregator by era

**Memory**:
- Church history timeline
- Key theological figures by period
- Major creeds and councils
- Historical context awareness

**Output Example**:
\`\`\`json
{
  "theme": "The Incarnation (John 1:14)",
  "historicalTrajectory": [
    {
      "era": "Early Church (100-500 AD)",
      "voices": [
        {"author": "Ignatius of Antioch", "quote": "There is one Physician..."},
        {"author": "Augustine", "quote": "The Logos is not merely..."}
      ]
    },
    {
      "era": "Council Era (4th-5th century)",
      "significant": "Council of Nicaea (325 AD)",
      "connection": "Affirmed Christ's divinity and humanity"
    },
    {
      "era": "Reformation (16th century)",
      "voices": [
        {"author": "John Calvin", "quote": "The Son of God became man..."}
      ]
    }
  ]
}
\`\`\`

---

## 4. **Systematic Connection Agent**
*"Pathways to Truth" - Card 3*

**Role**: Discovers how themes intertwine across the biblical canon and theological categories

**Capabilities**:
- Thematic mapping across Scripture
- Systematic theology category classification
- Doctrine interconnections (e.g., how grace relates to covenant, salvation)
- Canon-wide pattern recognition
- Theological category tagging

**Tools**:
- Thematic index generator
- Systematic theology taxonomy
- Canon-wide search engine
- Pattern recognition algorithms
- Doctrine relationship mapper

**Memory**:
- Systematic theology frameworks
- Major theological themes
- Biblical book relationships
- Canon structure awareness

**Output Example**:
\`\`\`json
{
  "focus": "John 1:14 - The Incarnation",
  "systematicCategories": ["Christology", "Theology Proper", "Soteriology"],
  "thematicConnections": [
    {
      "theme": "Grace",
      "verses": ["Ephesians 2:8", "Titus 2:11", "Romans 3:24"],
      "connection": "The incarnation makes grace possible"
    },
    {
      "theme": "Covenant",
      "verses": ["Genesis 15", "Jeremiah 31", "Hebrews 8"],
      "connection": "The Word becoming flesh fulfills the new covenant"
    }
  ]
}
\`\`\`

---

## 5. **Lexical Analysis Agent**
*Powers the Interactive Word Study (Right Panel)*

**Role**: Deep dive into individual words when clicked in the Primary Text Viewer

**Capabilities**:
- Original language word lookup
- Lexical range analysis (all uses of word in Scripture)
- Semantic field exploration
- Pronunciation guides
- Etymology tracing

**Tools**:
- Strong's Concordance integration
- BDAG/Mounce lexicon access
- Word usage frequency analyzer
- Semantic similarity calculator
- Pronunciation synthesizer

**Output Example**:
\`\`\`json
{
  "word": "λόγος",
  "originalLanguage": "Greek",
  "strongs": "G3056",
  "pronunciation": "log'-os",
  "definition": "word, speech, divine utterance, reason",
  "usageCount": {
    "total": 330,
    "john": 40,
    "acts": 4
  },
  "semanticRange": ["word", "speech", "doctrine", "account", "reason"],
  "john1Context": "In Johannine theology, the pre-existent divine Logos through whom all things were created"
}
\`\`\`

---

## 6. **Commentary Retrieval Agent**
*Powers the "Connections & Context" Panel*

**Role**: Surface insightful quotes from trusted theologians across history

**Capabilities**:
- Multi-era commentary search
- Theologian quote extraction
- Context-aware commentary selection
- Quote attribution with source
- Relevance scoring

**Tools**:
- Commentary corpus (Augustine, Calvin, Luther, Wesley, Barth, etc.)
- Quote database with attribution
- Relevance ranking algorithm
- Source verification

**Output Example**:
\`\`\`json
{
  "verse": "John 1:14",
  "commentaries": [
    {
      "author": "Augustine of Hippo",
      "work": "Tractates on John",
      "quote": "Consider God Himself born of men: \"And the Word was made flesh, and dwelt among us.\"",
      "era": "Early Church (4th-5th century)",
      "relevance": 0.95
    },
    {
      "author": "John Calvin",
      "work": "Commentary on John",
      "quote": "If we are not at liberty to conceive of God without his wisdom, it must be acknowledged that we ought not to seek the origin of the Speech any where else than in the Eternal Wisdom of God.",
      "era": "Reformation (16th century)",
      "relevance": 0.92
    }
  ]
}
\`\`\`

---

## 7. **Cross-Reference Discovery Agent**
*Powers Cross-Reference Lists*

**Role**: Intelligent cross-reference finding beyond simple concordance

**Capabilities**:
- Thematic connections (not just word matches)
- Allusion detection
- Parallel passage identification
- Quoted passage recognition
- Conceptual similarity matching

**Tools**:
- Biblical cross-reference database
- Thematic mapping engine
- Quotation detection
- Parallel synopsis tools
- Conceptual clustering

---

## 8. **Research Journey Constructor Agent**
*Powers the "Featured Research Journey" Visualization*

**Role**: Builds coherent narrative pathways through theological discovery

**Capabilities**:
- Multi-step journey creation
- Logical sequence determination
- Connection explanation generation
- Visual pathway data structure output
- Journey personalization

**Tools**:
- Journey template library
- Sequence optimizer
- Narrative generator
- Connection formatter

**Example Output**:
\`\`\`json
{
  "startingPoint": "John 1:14",
  "journey": [
    {
      "step": 1,
      "node": "John 1:14",
      "type": "scripture",
      "content": "\"The Word became flesh\""
    },
    {
      "step": 2,
      "node": "Logos Theology",
      "type": "historical_theology",
      "connection": "Early Church Fathers develop the theological concept",
      "sources": ["Ignatius", "Justin Martyr", "Origen"]
    },
    {
      "step": 3,
      "node": "Council of Nicaea",
      "type": "creed",
      "connection": "Creedal formulation of Christ's nature",
      "content": "Nicene Creed (325 AD)"
    },
    {
      "step": 4,
      "node": "Systematic Theology: The Incarnation",
      "type": "systematic",
      "connection": "Developed doctrine within the theological system",
      "categories": ["Christology", "Theology Proper"]
    }
  ]
}
\`\`\`

---

## Agent Interaction Patterns

### Sequential Flow (Deep Dive)
\`\`\`
User clicks word "Word" → Lexical Agent → Cross-Reference Agent → Commentary Agent → Historical Agent
\`\`\`

### Parallel Flow (Quick Research)
\`\`\`
User searches "John 1:14" → Orchestrator dispatches simultaneously:
  - Exegetical Agent (text analysis)
  - Historical Agent (timeline)
  - Systematic Agent (themes)
→ Results combined into comprehensive view
\`\`\`

### Interactive Flow (Exploration)
\`\`\`
User explores Source Explorer → Filters to "Church Fathers" → Historical Agent activates
→ User clicks result → Commentary Agent retrieves full quote
→ User clicks cross-reference → Exegetical Agent analyzes new passage
\`\`\`

---

## Implementation Considerations

### Memory & Context
- Each agent maintains conversation memory
- Shared research session context across agents
- User preference learning (favorite theologians, preferred translations)

### Performance
- Lazy loading of agent results
- Caching frequently accessed texts
- Incremental result streaming

### Trust & Accuracy
- Source attribution required for all quotes
- Confidence scoring for connections
- Highlighting when interpretations vary by tradition

### Scalability
- Agent instances can scale independently
- RAG systems for large corpus access
- Vector embeddings for semantic search

---

## Next Steps

1. **Start with Orchestrator + Exegetical Agent** - Core search functionality
2. **Add Lexical Agent** - Power the word-click interactions
3. **Integrate Historical + Commentary Agents** - Rich context panel
4. **Build Research Journey Agent** - Visual pathway generation
5. **Enhance with Systematic Agent** - Thematic connections
