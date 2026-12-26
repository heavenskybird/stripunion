export default {
  "slug": "webmaster-affiliate-report-anomaly-investigation-protocol",
  "categorySlug": "webmaster-affiliate",
  "categoryLabel": "Webmaster / Affiliate",
  "title": "Affiliate Report Anomaly? A Webmaster Triage and Evidence Workflow",
  "description": "A step-by-step workflow for investigating unexpected affiliate report changes, separating timing or filter effects from possible tracking issues, and documenting questions for program support.",
  "excerpt": "A sudden change in clicks, conversions, or commission totals can have several explanations. Preserve the report context, check definitions and date boundaries, and investigate in a repeatable order before changing campaign links.",
  "publishedAt": "2026-12-26",
  "updatedAt": "2026-12-26",
  "keyTakeaways": [
    "Capture the report’s date range, time zone, filters, currency, and status definitions before comparing totals.",
    "Compare like with like: identical campaign identifiers, traffic sources, reporting periods, and conversion states.",
    "Check for documented event, attribution, or reporting changes before treating a difference as a tracking failure.",
    "Use a small evidence log with timestamps and redacted examples rather than repeatedly changing live links.",
    "Ask program support a specific, answerable question and retain the reply with the relevant report context."
  ],
  "sections": [
    {
      "heading": "Define the anomaly before troubleshooting",
      "paragraphs": [
        "Start by describing exactly what changed. “The report looks wrong” is difficult to investigate; “the conversion count for campaign A differs between two saved views for the same date range” is more useful. Name the metric, the campaign or sub-ID, the comparison periods, and when you first noticed the difference. Avoid jumping straight to a suspected cause, because an early assumption can steer the investigation toward the wrong system.",
        "Decide whether the issue is a missing event, a changed total, a delayed update, an unexpected status, or a discrepancy between the dashboard and an export. Those are different problems. Write down what you expected and why, but label that expectation as a hypothesis rather than a verified program rule. This first distinction helps prevent a normal reporting delay or a changed filter from being mistaken for lost attribution."
      ],
      "bullets": [
        "Specify the affected metric, identifier, and report view.",
        "Separate an observed difference from your explanation for it.",
        "Note whether the issue is ongoing or appears limited to a particular period."
      ]
    },
    {
      "heading": "Freeze the comparison context",
      "paragraphs": [
        "Before changing a link or campaign setting, save the information needed to recreate the comparison. Record the report’s date range and time zone, selected filters, currency, status options, grouping, and export time. A dashboard total can change meaning when a filter hides pending or reversed events, when a time boundary shifts, or when a view groups several sources together. The exact available settings vary by program, so record what you can actually see instead of assuming a standard dashboard.",
        "Use the same report definition for both sides of a comparison. Match campaign identifiers and sub-IDs exactly, and check whether one view reports click date while another groups by conversion date. If you compare a current dashboard to an older saved export, note that the export may represent a snapshot rather than a live total. Preserve the original files securely and avoid sharing visitor-level data unless it is necessary and permitted."
      ],
      "table": {
        "caption": "Context fields to capture before comparing affiliate report views",
        "headers": [
          "Field",
          "What to record",
          "Why it matters"
        ],
        "rows": [
          [
            "Date range and time zone",
            "Start/end dates and displayed time zone",
            "Different boundaries can place the same event in different periods."
          ],
          [
            "Filters and status",
            "Campaign, source, event, and status selections",
            "A hidden filter or status can change the total being compared."
          ],
          [
            "Identifier and grouping",
            "Campaign ID, sub-ID, and report grouping",
            "Grouped data may not line up with a more detailed view."
          ],
          [
            "Capture time",
            "When the report or export was saved",
            "A later view may include updates not present in an earlier snapshot."
          ]
        ]
      }
    },
    {
      "heading": "Check definitions and recent changes",
      "paragraphs": [
        "Look for the written definition of the metric before interpreting its movement. A click, lead, paid event, approved conversion, and payable commission are not interchangeable labels. A report might separate recorded activity from final eligibility, or it might show adjustments in another section. Consult the current program documentation and any effective-date notices relevant to the period. Do not substitute a support message about one case for a general rule unless the reply says it applies broadly.",
        "Next, check for changes that could affect the comparison: event definitions, tracking parameters, campaign configuration, attribution rules, report filters, or site releases that alter outbound links. Use dated records, not memory. If a change occurred, identify its scope and timing. That does not prove it caused the anomaly, but it gives you a testable boundary. Avoid making several changes at once; that can make the original condition impossible to reproduce."
      ],
      "bullets": [
        "Locate the metric’s current written definition.",
        "Review effective-date notices and your own change log.",
        "Mark a suspected change as a lead to test, not a confirmed cause."
      ]
    },
    {
      "heading": "Run a bounded, non-disruptive investigation",
      "paragraphs": [
        "Check your own site and link inventory first. Confirm that the relevant link still points to the intended destination, that the expected tracking parameters are present, and that a recent redesign, cache, redirect, or content update did not alter them. Review a representative sample rather than every page at once, and do not generate artificial conversions or send test traffic that violates program rules. If testing is permitted, follow the program’s written process and keep test activity separate from real referrals.",
        "Then compare adjacent periods or unaffected campaigns using the same definitions. A change limited to one identifier suggests a narrower line of inquiry than a change across all campaigns, but neither pattern proves a cause. Keep a log of what you checked, when, and what evidence you observed. Stop if further testing would create real customer activity, compromise visitor privacy, or breach a program restriction."
      ],
      "bullets": [
        "Inspect a small sample of affected links without altering them first.",
        "Compare affected and unaffected views under identical report settings.",
        "Do not use self-referrals or simulated conversions unless explicitly permitted."
      ]
    },
    {
      "heading": "Escalate with a precise evidence packet",
      "paragraphs": [
        "If the discrepancy remains, contact the program through its documented support route. Include the exact report period, time zone, identifiers, metric names, and capture times. Describe the expected and observed results without presenting your theory as fact. Ask one or two focused questions, such as whether the metric includes pending events or whether a documented change affected a specific period. A concise request is easier to answer than a broad demand to “fix the dashboard.”",
        "Provide only the evidence needed to investigate. Redact personal information, customer details, private account credentials, and unrelated traffic data. Keep a copy of your request and reply, and record whether the response is a general explanation or a case-specific finding. Until you have reliable evidence, avoid publishing a claim that a program’s tracking is broken or changing production links in a way that could make the comparison less clear."
      ],
      "bullets": [
        "Attach a minimal, redacted comparison with matching report contexts.",
        "Ask for the applicable metric definition or change date.",
        "Keep the support answer and your own conclusion clearly distinguished."
      ]
    }
  ],
  "faqs": [
    {
      "question": "Should I immediately replace affiliate links when a report total changes?",
      "answer": "Not without checking the context. First preserve the affected report settings, inspect the links and identifiers, and look for relevant documented changes. Replacing links too soon can introduce a second variable and make it harder to understand what happened. If a change is necessary, record its scope and timing."
    },
    {
      "question": "Can a report difference prove that conversions were lost?",
      "answer": "A difference alone does not establish that. It may reflect filters, date boundaries, status definitions, delayed updates, grouping, or a genuine tracking issue. Compare equivalent views and seek a specific explanation before concluding that attribution failed."
    },
    {
      "question": "What should I send to program support?",
      "answer": "Send the smallest useful evidence set: metric names, matching date range and time zone, relevant campaign identifiers, report capture times, and a concise description of the discrepancy. Redact personal and customer information, and follow the program’s rules about what data may be shared."
    }
  ]
};
