# Curated Excel imports

This directory contains compressed, structured records derived from the four selected workbooks. Original Excel files are not included.

- `papers.json.gz`: 130 paper records from the detailed-paper sheet; the 15 recommended papers are marked with `priority: 必读推荐` and are not duplicated.
- `threats.json.gz`: 161 additional threat-intelligence records after title/URL deduplication against the existing graph. The source workbook contains 509 rows, including two duplicate-title rows. The 2025 and 2024 sheets contain no records.
- `small.json.gz`: updates to three existing open-source tools and one solution record, including the solution-development timeline category mapping.

The graph merges these records with existing data by ID, normalized title and source URL. Threat records retain both the original source type and AI-type label; secondary filters are rendered in the module drawer.
