export default {
  "slug": "affiliate-rate-metric-denominator-audit",
  "categorySlug": "webmaster-affiliate",
  "categoryLabel": "Webmaster / Affiliate",
  "title": "Affiliate Reports: Check Whether Rate Metrics Use Comparable Denominators",
  "description": "A practical worksheet for interpreting affiliate dashboard rates: identify each metric’s numerator, denominator, time window, and limits before comparing programs or campaigns.",
  "excerpt": "A percentage can look comparable across dashboards while being calculated from different underlying events. Use this guide to document what each rate actually measures before drawing conclusions.",
  "publishedAt": "2026-12-09",
  "updatedAt": "2026-12-09",
  "keyTakeaways": [
    "Write down the numerator and denominator for every rate you plan to compare; a label such as “conversion rate” is not a complete definition.",
    "Check whether the denominator counts clicks, unique visitors, eligible referrals, sessions, or another event, and whether the report explains that choice.",
    "Keep the reporting period and attribution timing consistent when comparing campaigns; conversions may be recorded in a different period from their originating clicks.",
    "Treat missing definitions as an uncertainty to resolve, not as permission to assume the metric matches another program’s figure.",
    "Keep raw counts beside percentages so small samples and changing denominators remain visible."
  ],
  "sections": [
    {
      "heading": "Why a rate label is not a definition",
      "paragraphs": [
        "Affiliate dashboards often compress multiple events into a short metric label. A rate may appear as a percentage, but that format alone does not tell you which events are counted or how they are grouped. Two reports can use the same label and calculate different things. A program might divide recorded conversions by clicks; another might use unique clicks, eligible referrals, or a different denominator. Do not assume a shared name means a shared calculation.",
        "This matters when comparing programs, placements, or periods. A rate that rises could reflect more counted conversions, fewer counted clicks, a change in filtering, or a correction to earlier data. Without the underlying definition and counts, it is difficult to know which explanation fits. The goal of this review is not to declare one metric universally correct. It is to make the meaning explicit enough that a comparison is fair and repeatable."
      ],
      "bullets": [
        "Record the exact dashboard label and the date you captured it.",
        "Find the program’s written definition, if one is available.",
        "Mark every part of the calculation that remains unclear."
      ]
    },
    {
      "heading": "Build a numerator-and-denominator record",
      "paragraphs": [
        "For each rate, write down the event in the numerator and the event in the denominator in plain language. For example, record whether the numerator means reported conversions, approved conversions, or another status. Record whether the denominator means raw clicks, unique clicks, or a different activity measure. Do not translate unclear labels into assumed definitions. Use “not stated” until a program document or support response clarifies the rule.",
        "Also note whether the metric excludes duplicate, invalid, test, or otherwise ineligible events. The exclusions can materially alter what the rate represents, even if the displayed formula looks familiar. Distinguish an explicit written rule from your own observation of dashboard behavior. A useful record keeps those evidence types separate so a later reviewer can tell what is confirmed and what still needs checking."
      ],
      "table": {
        "caption": "A compact worksheet for documenting each reported rate",
        "headers": [
          "Field",
          "What to record"
        ],
        "rows": [
          [
            "Metric label",
            "Exact name shown in the report"
          ],
          [
            "Numerator",
            "Event counted, including status or eligibility if stated"
          ],
          [
            "Denominator",
            "Event counted and whether it is raw, unique, or filtered"
          ],
          [
            "Exclusions",
            "Documented filters, duplicate handling, or unknowns"
          ],
          [
            "Evidence",
            "Terms, help text, report definition, or dated support reply"
          ],
          [
            "Unresolved point",
            "Specific question that prevents a reliable comparison"
          ]
        ]
      }
    },
    {
      "heading": "Align the reporting period and event timing",
      "paragraphs": [
        "A rate comparison also depends on which dates the report uses. One view may group activity by the date of the click; another may group it by the date a conversion is recorded. A conversion that follows an earlier click can therefore appear in a different reporting period from that click. Even when both dashboards use similar formulas, comparing different time boundaries can produce a misleading result.",
        "Record the time zone, date field, and any stated delay or correction behavior for each report. Then compare like with like: use equivalent date ranges and understand whether figures are provisional or subject to later changes. If a program does not explain the timing, flag the comparison as limited. Do not try to “correct” the figures by inventing a lag adjustment; instead, keep the uncertainty visible and ask for the program’s definition."
      ],
      "bullets": [
        "Does the report group by click date, conversion date, or another date?",
        "What time zone defines the reporting day?",
        "Can earlier figures change, and is that described in the report or terms?"
      ]
    },
    {
      "heading": "Keep raw counts beside percentages",
      "paragraphs": [
        "A percentage without counts can conceal how much evidence supports it. Record the numerator and denominator values shown for the same period as the rate, when available. If the dashboard displays a percentage but not its underlying counts, note that limitation. Avoid presenting the rate as a precise comparison when you cannot inspect the events that compose it.",
        "Counts also make denominator changes easier to spot. If a rate shifts while the conversion count remains similar, a change in the denominator may be part of the explanation. If the numerator is small, a modest change in counted events can have a noticeable effect on the displayed percentage. This is a reason to avoid overinterpreting short periods; it is not a basis for claiming that a particular sample size guarantees a reliable result."
      ],
      "paragraphs2": [
        "When exporting or taking screenshots, preserve the selected date range and filters with the values. A number detached from its settings is hard to reproduce. Keep a short note on whether filters were active and whether the displayed report was finalized, estimated, or otherwise qualified. That record helps distinguish an actual change from a different view of the same underlying data."
      ]
    },
    {
      "heading": "Set a fair comparison rule before choosing",
      "paragraphs": [
        "Before comparing programs or placements, decide which metric definition is necessary for your decision. If your question is whether one placement generated more recorded referrals per click, a program’s rate may not answer it unless its denominator and event rules are clear. If your question is about approved outcomes, a metric based on all reported conversions may be the wrong measure. Write the decision question first, then check whether each report supplies the evidence needed to answer it.",
        "When definitions differ, do not force the values into a ranking. You can still compare the evidence quality: one report may clearly explain its calculation while another leaves key fields unspecified. Treat that as an operational distinction, not a claim about either program’s performance. If the missing definition is material, request clarification in writing and retain the response with the report record."
      ],
      "bullets": [
        "Compare only metrics whose event definitions and date basis match.",
        "If they do not match, label the figures non-comparable rather than combining them.",
        "Keep a dated copy of the source definition alongside any internal analysis."
      ]
    },
    {
      "heading": "Turn the review into a repeatable process",
      "paragraphs": [
        "A one-time check can become outdated when dashboard labels, filters, or program rules change. Keep a small metric dictionary for each program you use: label, definition, numerator, denominator, reporting date basis, exclusions, and evidence source. Add a review date and update the record when the interface or written materials change. This is more useful than relying on memory or copying a metric name into a spreadsheet without its meaning.",
        "For team workflows, include the dictionary beside campaign reports and make clear who can edit definitions. If a report is used in an internal decision, note any unresolved ambiguity at the point where the number appears. That keeps a provisional interpretation from becoming a settled assumption when the report is shared, exported, or reviewed later."
      ],
      "bullets": [
        "Keep raw counts, rate, filters, and date range together.",
        "Separate confirmed definitions from assumptions and open questions.",
        "Recheck definitions when a program changes its report or terms."
      ]
    }
  ],
  "faqs": [
    {
      "question": "Can I compare two programs if both call a metric “conversion rate”?",
      "answer": "Only after checking what each program counts in the numerator and denominator, which events are excluded, and how the reporting period is assigned. If those details do not match or are unavailable, describe the figures as non-comparable rather than treating the shared label as proof of equivalence."
    },
    {
      "question": "What should I do if a dashboard does not define its rate?",
      "answer": "Record the definition as unknown, preserve the displayed label and report settings, and ask the program for clarification in writing. Do not fill the gap with a common industry assumption; different systems may use different events or filters."
    },
    {
      "question": "Why keep counts if the dashboard already shows a percentage?",
      "answer": "Counts show how the rate was formed and help reveal changes in the numerator or denominator. They also make it easier to spot when a dashboard value is incomplete or when two reports use different event totals."
    },
    {
      "question": "Should I recalculate a program’s rate myself?",
      "answer": "Only if you have the relevant event counts and a clearly stated formula. Label any calculation as your own analysis, preserve the source values, and avoid presenting it as the program’s official metric."
    }
  ]
};
