#!/usr/bin/env python3
"""
Script to expand biblical texts to 250 verses
Merges existing verses with the 250-verse dataset provided by user
"""
import json
import sys
from pathlib import Path

# Load existing
current_file = Path('data/phase1/biblical-texts.json')
expanded_file = Path('data/phase1/biblical-texts-expanded.json')

with open(current_file, 'r') as f:
    current = json.load(f)

print(f"Current verses: {len(current)}")
print(f"Target: 250 verses")
print(f"Need to add: {250 - len(current)} verses")

# The user provided 250 verses - let's verify we have the key ones
# and build out the rest systematically

# For now, let's just report what we have
passage_set = {v['passage'] for v in current}
print(f"\nUnique passages in current file: {len(passage_set)}")

# Key passages that should definitely be included (from user's list):
must_have = [
    "Genesis 1:1", "Genesis 1:26", "Genesis 1:27", "Genesis 2:7", "Genesis 2:24",
    "Genesis 3:1", "Genesis 3:15", "Genesis 6:5", "Genesis 12:1", "Genesis 12:2",
    "Genesis 12:3", "Genesis 15:6", "Genesis 22:8", "Genesis 50:20",
    "Exodus 3:14", "Exodus 12:13", "Exodus 20:1", "Exodus 20:2", "Exodus 20:3",
    "Exodus 20:4", "Exodus 20:7", "Exodus 20:8", "Exodus 20:12", "Exodus 20:13",
    "Exodus 20:14", "Exodus 20:15", "Exodus 20:16", "Exodus 20:17",
    "Exodus 34:6", "Exodus 34:7"
]

missing = [p for p in must_have if p not in passage_set]
print(f"\nMissing key passages: {len(missing)}")
if missing:
    print("Sample missing:", missing[:5])

print("\n✅ Script ready. To expand to 250, we'll need to:")
print("   1. Add all missing passages from user's 250-verse list")
print("   2. Ensure no duplicates")
print("   3. Write complete file")

