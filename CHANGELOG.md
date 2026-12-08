# Changelog

All notable changes. Format based on [Keep a Changelog](https://keepachangelog.com/);
versions follow [SemVer](https://semver.org/).

## [Unreleased]
### Fixed
- Live Supabase rejected every request with "permission denied" because new
  projects don't grant table access automatically. Added migration
  `20261208000200_grant_table_access.sql`, and made the database tests stop
  granting access implicitly so this is caught in CI.

## [0.1.0] — 2026-12-08 — Foundation
### Added
- Project scaffold: Vite, React 19, TypeScript, Tailwind CSS v4, React Router, Vitest.
- Design system: forest/sage/cream/gold tokens with light, dark and system themes;
  UI components (Button, Card, Field, Input, Select, Textarea, Badge, Alert, Stat,
  EmptyState, PageHeader, Spinner).
- Responsive app shell with grouped, collapsible sidebar and mobile drawer.
- Authentication architecture: Supabase email/password (sign up, sign in, reset,
  change password, sign out) with a clearly labelled local mode when no keys exist.
- Repository data layer with Supabase and browser-storage implementations.
- Settings: profile, exam date, target score, weekly hours goal, time zone,
  appearance, integrations status, JSON data export.
- Dashboard with customizable widgets driven only by real data; honest
  placeholders for modules that do not exist yet.
- Study Planner (study tasks) and Study Log (sessions with timer).
- Placeholder pages for all planned modules, with roadmap phase.
- Database migration `20261208000100_foundation.sql`: profiles, study_tasks,
  study_sessions, RLS policies, triggers; RLS test suite and `scripts/test-db.sh`.
- Documentation: PROJECT, AGENTS, CLAUDE, ROADMAP, STATUS, ARCHITECTURE,
  DATABASE, INTEGRATIONS, CHANGELOG, README.
