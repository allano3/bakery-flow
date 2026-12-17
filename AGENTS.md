# Repository Guidelines

## Project Structure

The `agentsim` workspace currently contains only this guide. The following conventions are starting points for the first contributions. Update this file as the project adopts a language, tools, and a directory layout.

Keep setup instructions in a root-level `README.md`. Unless the chosen language has a standard layout, place application code in `src/`, automated tests in `tests/`, and shared test inputs in `tests/fixtures/`. Create directories when they have content.

## Local Development

No build, run, or test commands are configured yet. When introducing the first runnable code, document the required runtime version, dependency installation, and exact commands for running the project and its tests. Include a small example with expected output so contributors can verify their setup. Try the instructions from a clean checkout before submitting them.

## Coding Style and Naming

Follow the chosen language’s standard indentation and naming conventions. Use descriptive names that reflect each module’s responsibility. When adding a formatter or linter, commit any required configuration and document how to run it from the project root.

## Testing

Name tests after the behavior they verify. For simulations that use randomness, set a fixed seed in regression tests and record the seed when reporting a failure. No test framework or coverage threshold has been established.

## Commits and Pull Requests

This workspace has no Git history. Once version control is initialized, use short imperative commit subjects such as `Add deterministic simulation example`. Keep each commit focused on one change.

In pull requests, describe the change, link related issues, and list the checks you ran. For changes to simulation results, include the inputs and expected output so reviewers can reproduce the behavior.
