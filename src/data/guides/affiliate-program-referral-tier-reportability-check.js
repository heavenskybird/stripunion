export default {
  "slug": "affiliate-program-referral-tier-reportability-check",
  "categorySlug": "webmaster-affiliate",
  "categoryLabel": "Webmaster / Affiliate",
  "title": "Affiliate Referral Tiers: Check Whether Tier Activity Is Traceable in Reports",
  "description": "A webmaster checklist for assessing whether an affiliate program explains referral tiers clearly and reports tier activity in a way you can review and reconcile.",
  "excerpt": "A referral-tier structure is difficult to operate when you cannot tell which activity belongs to which relationship. Check definitions, report fields, and reconciliation paths before relying on tier reporting.",
  "publishedAt": "2026-12-13",
  "updatedAt": "2026-12-13",
  "keyTakeaways": [
    "Confirm how the program defines each tier and which relationship a reported event represents.",
    "Check whether reports distinguish direct referrals, downstream referrals, and tier adjustments where applicable.",
    "Determine whether records can be reconciled to the program’s written rules without assuming fields have meanings they do not document.",
    "Treat tier labels as evidence only when their definitions, scope, and reporting behavior are clear."
  ],
  "sections": [
    {
      "heading": "Draw the referral structure before reviewing reports",
      "paragraphs": [
        "Start with a simple diagram of the relationships you expect the program to support. Identify the account that sends a visitor, the account that receives any direct credit, and any additional level the program describes. Do not assume that a familiar label such as “sub-affiliate” has the same meaning in every agreement. The program’s own definitions should determine what each relationship represents.",
        "Then compare the diagram with the published terms and onboarding materials. Note which relationships are explicitly allowed, which are conditional, and which are not explained. A reporting dashboard cannot settle a question about whether a tier is permitted; eligibility and reporting are separate issues. Resolve the relationship definitions first so you know what a report is supposed to represent."
      ],
      "bullets": [
        "Write down each tier using the program’s terminology.",
        "Mark who refers whom and which account is expected to receive credit.",
        "Separate permission questions from measurement questions."
      ]
    },
    {
      "heading": "Check whether reporting distinguishes the levels",
      "paragraphs": [
        "Review the available report descriptions and field definitions. Look for whether the system identifies a direct referral, a downstream relationship, or another tier-specific event, and whether the field definition explains the distinction. A report that shows a total without a documented breakdown may not answer operational questions about which tier generated an event.",
        "Do not infer a relationship from a column name, code, or dashboard label alone. If the program does not define a field, ask what it means and whether its interpretation applies across reports. Also check whether the same identifier is used consistently in dashboards, exports, and statements. A useful reporting setup lets you follow the relationship without relying on memory or undocumented assumptions."
      ],
      "table": {
        "caption": "Referral-tier reporting review",
        "headers": [
          "Review area",
          "Question to resolve",
          "Evidence to retain"
        ],
        "rows": [
          [
            "Tier definition",
            "What does each level mean under the program’s rules?",
            "Relevant terms or written program explanation"
          ],
          [
            "Eligibility",
            "Which referral relationships are allowed?",
            "Applicable policy and any written clarification"
          ],
          [
            "Report fields",
            "Which fields distinguish tier activity?",
            "Field definitions or reporting guide"
          ],
          [
            "Aggregation",
            "Are results grouped in a way that hides individual levels?",
            "Sample report and documented grouping rules"
          ],
          [
            "Adjustments",
            "How are reversals or corrections associated with a tier?",
            "Explanation of status and adjustment fields"
          ],
          [
            "Exportability",
            "Can you retain a report that supports later review?",
            "Export options and date or filter settings"
          ]
        ]
      }
    },
    {
      "heading": "Trace a sample event through the records",
      "paragraphs": [
        "If you cannot access a sample before joining, list that as a verification limitation. Ask whether the program can provide a redacted example or documentation explaining report fields. Avoid requesting another publisher’s confidential records or sharing personal information that is not necessary to clarify the reporting model."
      ]
    },
    {
      "heading": "Evaluate whether totals can be reconciled",
      "paragraphs": [
        "A tier report is more useful when its totals can be connected to the program’s stated calculation and status rules. Check whether the report distinguishes pending, adjusted, and finalized activity where relevant, and whether the program explains how those states relate to tier attribution. Do not treat a displayed total as final unless the program defines it that way.",
        "Reconciliation also depends on consistent date ranges, identifiers, and definitions. Compare only records that use the same time period and filters. If a statement groups multiple tiers together, determine whether the underlying report offers a usable breakdown or whether the relationship becomes impossible to inspect after aggregation. Preserve the evidence needed for your own review, while respecting the program’s data-use terms and privacy obligations."
      ],
      "bullets": [
        "Use consistent dates and filters when comparing reports.",
        "Document any status labels that affect interpretation.",
        "Note where aggregation prevents checking tier-level detail."
      ]
    },
    {
      "heading": "Set a decision threshold for operational fit",
      "paragraphs": [
        "Revisit the comparison if the program changes its reporting interface or tier rules. The purpose is not to forecast earnings or promise attribution accuracy. It is to determine whether you can explain, verify, and maintain the referral relationships the program permits."
      ]
    }
  ],
  "faqs": [
    {
      "question": "Does a tier label in a dashboard prove that the referral relationship is allowed?",
      "answer": "No. Reporting labels describe how an interface categorizes activity; program terms determine which relationships and traffic are permitted. Check both independently."
    },
    {
      "question": "Can I test tier attribution by creating a second account or referring myself?",
      "answer": "Do not do that unless the program explicitly authorizes such a test. Self-referrals or unapproved test activity may violate program rules. Ask for an approved verification method instead."
    },
    {
      "question": "What if reports show only combined totals across tiers?",
      "answer": "Ask whether a more detailed view or export is available and how the combined total is defined. If the program cannot explain or separate the data you need, record that limitation when assessing operational fit."
    }
  ]
};
