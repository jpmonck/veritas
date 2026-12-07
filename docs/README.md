# Documentation Hub

Veritas ex omnia is open source under the [MIT license](../LICENSE), so that anyone can use it to glorify God and serve his kingdom. These notes are the working history of the build. [README](../README.md) and [CONTRIBUTING](../CONTRIBUTING.md) say how the project may be used and changed.

Everything you need to operate **Veritas ex omnia** lives here. Use this index whenever you are looking for a specific runbook, architecture note, or data import guide.

---

## 1. Getting Started
- [`setup/GETTING_STARTED.md`](./setup/GETTING_STARTED.md) – project overview and prerequisites.
- [`setup/LOCAL_DEVELOPMENT_SETUP.md`](./setup/LOCAL_DEVELOPMENT_SETUP.md) – spin up the stack locally.
- [`setup/QUICK_START_PHASE1.md`](./setup/QUICK_START_PHASE1.md) – first-time data seeding checklist.

## 2. Architecture & Systems
- [`architecture/ARCHITECTURE_IDEAS.md`](./architecture/ARCHITECTURE_IDEAS.md) – high-level system design.
- [`architecture/AGENT_ARCHITECTURE.md`](./architecture/AGENT_ARCHITECTURE.md) – Mastra topology.
- [`commentary-pipeline.md`](./commentary-pipeline.md) – end-to-end commentary workflow.

## 3. Agents & Workflows
- [`agents.md`](./agents.md) – directory structure, starter example, and Mastra guidance.
- [`guides/EXEGETICAL_IMPLEMENTATION.md`](./guides/EXEGETICAL_IMPLEMENTATION.md) – extending the research stack.

## 4. Data & Original Languages
- [`data/original-language/hebrew-lexicon.md`](./data/original-language/hebrew-lexicon.md) – automated lexicon population.
- [`data/original-language/hebrew-simple-import.md`](./data/original-language/hebrew-simple-import.md) – lightweight import path.
- [`data/original-language/hebrew-working-import.md`](./data/original-language/hebrew-working-import.md) – advanced phased import.
- [`data/original-language/hebrew-lexicon-quickstart.md`](./data/original-language/hebrew-lexicon-quickstart.md) – command cheat sheet.
- [`resources/i18n-strings-report.txt`](./resources/i18n-strings-report.txt) – current translation key coverage.

## 5. Runbooks & Operations
- [`guides/TRANSLATION_GUIDE.md`](./guides/TRANSLATION_GUIDE.md) – AI translation & caching.
- [`guides/HOT_PASSAGE_SEEDING.md`](./guides/HOT_PASSAGE_SEEDING.md) – hot passage tooling.
- [`setup/SUPABASE_CLI_SETUP.md`](./setup/SUPABASE_CLI_SETUP.md) – infra access.
- [`docs/resources/RESOURCES_SUMMARY.md`](./resources/RESOURCES_SUMMARY.md) – vendor + dataset references.

## 6. Planning & Status
- [`status/CURRENT_STATUS.md`](./status/CURRENT_STATUS.md) – latest heartbeat.
- [`planning/IMPLEMENTATION_ROADMAP.md`](./planning/IMPLEMENTATION_ROADMAP.md) – near-term roadmap.
- [`planning/AMBITIOUS_FEATURES.md`](./planning/AMBITIOUS_FEATURES.md) – long-term vision.

## 7. Archive & Historical Notes
- `status/` and `planning/` contain historical updates. Most were written on 2025-11-07 and are superseded; where a claim is still checkable it was re-measured on 2026-12-07 and the document now says so. Read them as history, not as a description of the current build. See [`audits/2026-12-07-status-document-audit.md`](./audits/2026-12-07-status-document-audit.md).
- Legacy guides, experiment logs, and older SQL references now live under [`docs/archive/`](./archive/) (create new files there as you deprecate content).

---

### Related Directories
- `scripts/` – automation and migration utilities (see `scripts/README.md` for categories).
- `supabase/migrations/` – schema history.
- `agents/` – actual Mastra code; refer back to [`docs/agents.md`](./agents.md) when editing.

**Tip:** When adding new documentation, update this index so the next engineer can find it in seconds.***
# Documentation Index

This directory contains all project documentation organized by category.

## 📚 Documentation Structure

### 🚀 [Setup Guides](./setup/)
Getting started and configuration documentation:
- **GETTING_STARTED.md** - Quick start guide
- **LOCAL_DEVELOPMENT_SETUP.md** - Local development environment setup
- **QUICK_START_PHASE1.md** - Phase 1 quick start guide
- **DEEPSEEK_SETUP.md** - DeepSeek AI setup
- **SUPABASE_CLI_SETUP.md** - Supabase CLI configuration
- **supabase-setup.md** - Supabase setup guide
- **VERIFY_SUPABASE_SETUP.md** - Supabase verification steps
- **SEMANTIC_SEARCH_SETUP.md** - Semantic search configuration
- **THEMATIC_ENGINE_SETUP.md** - Thematic engine setup

### 📊 [Status & Progress](./status/)
Project status and progress tracking:
- **CURRENT_STATUS.md** - Current project status
- **BUILD_PROGRESS.md** - Build progress tracking
- **MIGRATION_STATUS.md** - Migration status
- **PHASE1_COMPLETE_SUMMARY.md** - Phase 1 completion summary
- **QUICK_WINS_COMPLETE.md** - Completed quick wins
- **ALL_ENHANCEMENTS_COMPLETE.md** - Completed enhancements
- **TEST_RESULTS.md** - Test results and outcomes

### 🏗️ [Architecture](./architecture/)
System architecture and design documentation:
- **ARCHITECTURE_IDEAS.md** - Architecture ideas and concepts
- **AGENT_ARCHITECTURE.md** - Agent architecture design
- **AGENT_IMPLEMENTATION_IDEAS.md** - Agent implementation ideas
- **CREATIVE_ARCHITECTURE_IDEAS.md** - Creative architecture concepts
- **COMPLETE_VISION.md** - Complete project vision

### 📖 [Implementation Guides](./guides/)
Step-by-step implementation guides:
- **EXEGETICAL_IMPLEMENTATION.md** - Exegetical analysis implementation
- **REACT_INTEGRATION_GUIDE.md** - React integration guide
- **DEPLOYMENT_GUIDE.md** - Deployment instructions
- **HOT_PASSAGE_SEEDING.md** - Hot passage cache warming & scheduling

### 📋 [Planning](./planning/)
Feature planning and roadmaps:
- **README_AMBITIOUS.md** - Ambitious features implementation guide
- **IMPLEMENTATION_ROADMAP.md** - Implementation roadmap
- **AMBITIOUS_FEATURES.md** - Ambitious feature list
- **NEXT_ATOMIC_FEATURES.md** - Next atomic features
- **NEXT_ENHANCEMENTS.md** - Planned enhancements

### 📦 [Resources](./resources/)
Data, resources, and requirements:
- **RESOURCES_SUMMARY.md** - Resources summary
- **FREE_RESOURCES_GUIDE.md** - Free resources guide
- **DATA_REQUIREMENTS_FOR_DEEPSEEK.md** - Data requirements for DeepSeek
- **DEEPSEEK_EXEGESIS_GUIDE.md** - DeepSeek exegesis guide
- **ORIGINAL_LANGUAGE_ENHANCEMENTS.md** - Original language enhancements

### 📄 [Miscellaneous](./)
Other documentation:
- **PROJECT_AUDIT.md** - Project audit
- **QUICK_TEST.md** - Quick test documentation
- **PHASE1_DATA_SETUP.md** - Phase 1 data setup
- **LATEST_IMPROVEMENTS.md** - Latest improvements log

---

## 🔍 Quick Navigation

- **New to the project?** Start with [GETTING_STARTED.md](./setup/GETTING_STARTED.md)
- **Setting up locally?** See [LOCAL_DEVELOPMENT_SETUP.md](./setup/LOCAL_DEVELOPMENT_SETUP.md)
- **Want to understand the architecture?** Check [ARCHITECTURE_IDEAS.md](./architecture/ARCHITECTURE_IDEAS.md)
- **Looking for the roadmap?** Read [IMPLEMENTATION_ROADMAP.md](./planning/IMPLEMENTATION_ROADMAP.md)
- **Checking project status?** View [CURRENT_STATUS.md](./status/CURRENT_STATUS.md)

