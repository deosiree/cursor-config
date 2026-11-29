---
name: duplicate-file-cleanup
description: Find and clean duplicate files in a directory.
---

# Duplicate File Cleanup

## Purpose

Find files with identical content and remove the extra copies so the directory uses less storage.

## Inputs

- A directory path. If the user does not specify recursion, scan subdirectories too.
- No backup is required when files have identical names or look like duplicates.

## Process

1. List files in the directory and all subdirectories.
2. Compare names and file sizes. If they match, treat the files as duplicates.
3. If file names differ, open both files and compare their contents.
4. Delete all but the newest copy. If a file is unreadable, skip it and continue with the rest.
5. Report the number of deleted files and estimated storage reclaimed.

## Completion

The task is complete after duplicate files have been removed and the directory has been checked again.
