export default {
  "slug": "webmaster-affiliate-report-traffic-source-label-drift",
  "categorySlug": "webmaster-affiliate",
  "categoryLabel": "Webmaster / Affiliate",
  "title": "Affiliate Reports: Check Whether Traffic-Source Labels Change Meaning Over Time",
  "description": "A workflow for webmasters to detect traffic-source label changes in affiliate reports, preserve comparable records, and avoid misreading campaign trends.",
  "excerpt": "A report can keep the same column name while the underlying classification changes. Compare definitions and examples across reporting periods before treating a shift in source totals as a change in campaign performance.",
  "publishedAt": "2026-12-29",
  "updatedAt": "2026-12-29",
  "keyTakeaways": [
    "Save the source-label definitions and reporting context that apply to each period you compare.",
    "Distinguish a change in actual traffic from a change in how the program classifies or groups it.",
    "Use stable, documented campaign identifiers where the program permits them, but do not assume they override the program’s classification rules.",
    "Flag reclassified, unknown, and aggregated traffic rather than forcing it into a familiar bucket.",
    "Ask for clarification when a label’s meaning or effective date is not documented, and keep the answer with the relevant report."
  ],
  "sections": [
    {
      "heading": "Why stable-looking labels can mislead",
      "paragraphs": [
        "Affiliate dashboards may organize activity into source categories, placements, or other reporting groups. A label that appears unchanged between two exports can still be affected by a revised definition, a new classification rule, a change in available detail, or an adjustment in how unknown activity is grouped. If a category’s meaning changes, comparing its totals as if nothing else changed can lead to the wrong operational conclusion.",
        "The reverse problem also occurs: a label can change while the underlying traffic remains similar. A new category name, a split of a former group, or a move from detailed to aggregated reporting may create an apparent shift that does not represent a change in visitors. This guide is about semantic continuity in report labels, not about validating whether individual conversions were credited correctly."
      ],
      "bullets": [
        "Keep label interpretation separate from traffic volume analysis.",
        "Record when a label first appears, disappears, or changes description.",
        "Do not treat a dashboard column heading as a complete definition."
      ]
    },
    {
      "heading": "Create a period-by-period definition record",
      "paragraphs": [
        "For each reporting period you rely on, retain the report export or a dated capture of the relevant dashboard definitions. Record the account or campaign scope, date range, time zone if shown, available source categories, and any written explanation of the categories. If a definition is only available in program documentation or a support reply, keep a reference to that source and its date rather than relying on memory.",
        "Compare wording as well as labels. Check whether a definition mentions the same traffic channels, placements, redirect behavior, or qualification boundaries. Do not infer that a label means the same thing merely because it uses the same short name. If the platform provides examples, record them as examples, not as exhaustive rules. A brief definition ledger can prevent later confusion when reports are reviewed by another operator."
      ],
      "table": {
        "caption": "A practical ledger for preserving report-label meaning",
        "headers": [
          "Field",
          "What to record",
          "Why it matters"
        ],
        "rows": [
          [
            "Reporting period",
            "Dates and time basis shown by the report",
            "Keeps periods distinct"
          ],
          [
            "Label",
            "Exact category name and description",
            "Makes wording changes visible"
          ],
          [
            "Scope",
            "Account, campaign, or placement covered",
            "Prevents mixing unlike reporting views"
          ],
          [
            "Definition source",
            "Document, dashboard text, or dated support answer",
            "Shows the evidence behind interpretation"
          ],
          [
            "Known change",
            "New, removed, split, merged, or redefined label",
            "Explains possible breaks in comparability"
          ],
          [
            "Confidence",
            "Clear, partial, or unresolved",
            "Stops assumptions from becoming facts"
          ]
        ]
      }
    },
    {
      "heading": "Test continuity before comparing totals",
      "paragraphs": [
        "Before interpreting a rise or drop in a source category, compare the category’s definition and the report’s available granularity across the periods. Check whether a category was split, merged, renamed, or replaced by a broader group. Then check whether campaign identifiers, placement labels, or other fields remain available and consistently populated. A period with less detail may make a source look smaller or less distinct even when the underlying activity did not change in the same way.",
        "Use a small reconciliation sample where possible. Select a few report rows from each period and compare the source labels with the campaign or placement context you can independently verify. This is not proof that the program’s classification is correct; it is a way to identify obvious definition drift or missing detail. If records cannot be mapped confidently, mark the periods as not directly comparable rather than producing a precise-looking trend."
      ],
      "bullets": [
        "Compare definitions before calculating changes.",
        "Check whether category totals still cover the same scope.",
        "Look for missing, unknown, or newly aggregated classifications.",
        "Keep a break in the comparison series when the mapping cannot be supported."
      ]
    },
    {
      "heading": "Separate reclassification from performance explanation",
      "paragraphs": [
        "Keep this review separate from commission calculations and payment forecasts. Source labels may be useful for operational diagnosis but do not, by themselves, establish conversion eligibility or payout treatment. If a label change could affect program compliance or earning rules, consult the applicable written terms and ask the program owner for clarification. Do not assume a reporting taxonomy change changes the contract, or that unchanged contract wording guarantees unchanged reporting."
      ]
    },
    {
      "heading": "Ask a precise question and preserve the answer",
      "paragraphs": [
        "When documentation is insufficient, ask the program contact a narrow question. Identify the exact label, reporting period, and affected campaign or placement, then ask whether its definition or classification changed and from what effective date. Ask whether historical rows were remapped or whether the change applies only to new activity. Avoid sending visitor-level personal data when aggregate examples or redacted rows will do.",
        "Save the response with the report period it concerns. Record whether it is a formal rule, a reporting explanation, or an informal clarification, and identify any unresolved points. If the answer does not establish a clean mapping, preserve a reporting break in your own analysis. That restraint is more useful than inventing continuity and later treating a classification artifact as a business result."
      ],
      "bullets": [
        "Include the precise label, period, and scope in a clarification request.",
        "Use redacted or aggregate examples where possible.",
        "Record the source and date of the answer.",
        "Maintain an unresolved status until the meaning is documented."
      ]
    }
  ],
  "faqs": [
    {
      "question": "Can I compare two periods when the report label is identical?",
      "answer": "Only after checking whether its definition, scope, and available detail stayed consistent. Identical wording is not enough by itself. If those details cannot be confirmed, mark the comparison as uncertain rather than treating it as a clean like-for-like measure."
    },
    {
      "question": "What if a category was split into multiple newer categories?",
      "answer": "You can show the older category and the combined newer categories as a possible crosswalk, but label the mapping and its limitations. Confirm whether the definitions and reporting rules stayed comparable. If that evidence is missing, the totals should not be presented as an exact continuation."
    },
    {
      "question": "Does a changed traffic-source label change commission eligibility?",
      "answer": "Not necessarily. Reporting categories and commission rules are different things. Check the written terms that define eligibility and ask the program contact if the classification change has an operational effect. Do not infer a payout-rule change from a dashboard label alone."
    },
    {
      "question": "What should I do if support cannot explain a label?",
      "answer": "Keep the question, report period, and response in your records, mark the label’s meaning as unresolved, and avoid forcing it into an older category. If the uncertainty affects a business decision, treat the reports as non-comparable until clearer documentation is available."
    }
  ]
};
