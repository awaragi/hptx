# Spec Delta

## ADDED Requirements

### Requirement: Slide and cover scripts are syntax-checked at assemble
Assemble MUST parse each slide's and the cover's combined scripts, as they will run in one shared scope, without executing them. A syntax error MUST fail assemble with an error naming the source file, the line in that file, and the parser message. Data blocks MUST NOT be checked.

#### Scenario: Syntax error names file and line
- **WHEN** `chart.html` has `let b = ;` on line 4 inside a classic script and the deck is built
- **THEN** assemble fails with an error naming `chart.html`, line 4, and the syntax error, and no `output` is written

#### Scenario: Duplicate declarations across script blocks
- **WHEN** one slide declares `let x` in a head script and again in a body script
- **THEN** assemble fails with a syntax error naming that slide file

#### Scenario: Valid scripts are not executed
- **WHEN** a slide script would throw at runtime but parses correctly
- **THEN** assemble succeeds and the script is not run during assemble

#### Scenario: JSON data block not checked
- **WHEN** a slide contains `<script type="application/json">` whose body is not valid JavaScript
- **THEN** assemble does not report a syntax error for that block
