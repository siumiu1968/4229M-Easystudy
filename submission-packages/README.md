# EasyStudy Submission Packages

This folder stores the current GitHub-tracked code-only submission zip after packaging.

Run `./scripts/package-code-only.sh` from a clean commit to regenerate the current code-only package. The package script runs `./scripts/verify-demo.sh` first and validates that no PowerPoint, Word, PDF, local env, Firebase config, dependency, build, or Expo cache files are included.
