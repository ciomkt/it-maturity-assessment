# CIO Landing self-assessments (shared engine)

One script runs every self-assessment on ciolanding.com (AI Readiness, Cybersecurity,
Technical Debt, IT Maturity), so they all look and behave the same.

## Embed (Elementor "HTML" widget)
```html
<div id="cio-assessment" data-assessment="ai"></div>
<script src="https://ciomkt.github.io/it-maturity-assessment/engine/cio-assessments.js?v=1" defer></script>
```
`data-assessment`: `ai`, `cyber`, `debt` or `maturity`. Add `data-preview` (or `?preview=1` in the URL) to test without sending anything.
Bump `?v=` on the pages after a change so browsers fetch the new file.

## Flow (all assessments)
1. Intro, then the questions. Nothing to fill in before starting.
2. After the last question: "Your report is ready" form: first name, last name, work email (free email providers blocked), number of computers (ranges).
3. The report shows on screen. The completed run is posted to the Attio webhook
   (workflow "Add website form leads to Website Leads and assign a task"), which adds the person to
   Website Leads, creates the follow-up task and enrolls them in "Self-assessment report email".
4. Anonymous counts: `dataLayer` event `cio_assessment` with `cio_action` = `start`, `gate_view`, `complete` and `cio_assessment` = key.

## Editing questions
Edit `src/data.json` (questions, answer points, fixes, levels), then run `node engine/src/build.js` and commit `engine/cio-assessments.js`.
Scoring: each answer's points x question weight `w` (default 1) / maximum; "Not sure" scores 0.
