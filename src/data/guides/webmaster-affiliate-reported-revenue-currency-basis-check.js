export default {
  "slug": "webmaster-affiliate-reported-revenue-currency-basis-check",
  "categorySlug": "webmaster-affiliate",
  "categoryLabel": "Webmaster / Affiliate",
  "title": "Affiliate Reports: Check the Currency Basis Behind Reported Revenue",
  "description": "Learn how to compare affiliate dashboard figures with settlement records by identifying the currency, conversion basis, and reporting stage attached to each amount.",
  "excerpt": "An amount in an affiliate report is difficult to interpret if its currency and conversion basis are unclear. This guide provides a practical way to label figures before using them in analysis or bookkeeping.",
  "publishedAt": "2026-12-20",
  "updatedAt": "2026-12-20",
  "keyTakeaways": [
    "Do not compare amounts until you know whether they share a currency and reporting basis.",
    "Distinguish the currency used to display a report from the currency used for settlement.",
    "Record which stage a figure represents, such as estimated activity, approved commission, or a payment record.",
    "Ask how conversion dates, fees, and rounding are documented instead of assuming they are handled in a particular way.",
    "Keep source reports and settlement records traceable without treating an unexplained difference as proof of an error."
  ],
  "sections": [
    {
      "heading": "Start with the amount’s identity",
      "paragraphs": [
        "A number in a dashboard is not self-explanatory. Before comparing it with another report or a bank record, identify what the amount represents, which currency it uses, and which reporting period it covers. A figure might be displayed in a dashboard currency while a later statement or payment uses another currency. The interface may also show an estimate or an intermediate commission status rather than a settled amount.",
        "Create a short definition for every figure you intend to use. Include the report name, date range, currency symbol or code as shown, status label, and whether the amount is gross, adjusted, or otherwise described by the program. If one of those details is not stated, mark it as unknown and seek clarification from program documentation or support before relying on the figure."
      ],
      "bullets": [
        "Copy the currency exactly as presented, including a code where available.",
        "Record the report period and the time you downloaded or viewed it.",
        "Keep status labels with the amount rather than stripping them out of exports.",
        "Do not infer the settlement currency from a dashboard display setting."
      ]
    },
    {
      "heading": "Separate display currency from settlement currency",
      "paragraphs": [
        "A reporting interface can display a chosen currency for convenience without establishing what currency will be used for payment. Conversely, a statement may use a settlement currency that differs from the currency in your own bookkeeping. These are different fields, and they should stay different in your ledger. Check the written program terms or payment documentation for the applicable currency rather than relying on a symbol, account preference, or prior experience with another program.",
        "When the documentation is unclear, ask a narrowly framed question: which currency applies to the reported commission, which currency applies to settlement, and whether the display can be changed independently. Keep the reply with the version of the terms that was in force at the time. That record helps distinguish a policy question from a later bookkeeping conversion."
      ],
      "table": {
        "caption": "Keep these currency concepts in separate columns.",
        "headers": [
          "Field",
          "Question to resolve",
          "Evidence to retain"
        ],
        "rows": [
          [
            "Report currency",
            "What currency labels the dashboard figure?",
            "Report export or dated screenshot"
          ],
          [
            "Commission basis",
            "What amount and status does the report describe?",
            "Program definition or statement legend"
          ],
          [
            "Settlement currency",
            "What currency is specified for payment?",
            "Payment terms or account documentation"
          ],
          [
            "Bookkeeping currency",
            "What currency do your records use?",
            "Your accounting policy and conversion record"
          ]
        ]
      }
    },
    {
      "heading": "Understand conversion timing without guessing",
      "paragraphs": [
        "If amounts are converted, the timing and method can affect how two records compare. A program may describe a conversion date or rate source in its terms, statement, or payment documentation; do not assume the date is the click date, the approval date, the invoice date, or the date funds arrive. Likewise, do not assume that a market rate you find independently is the rate used by the program.",
        "For each converted figure, record the original amount and currency, the converted amount and currency, the stated conversion date or method, and any disclosed adjustment or fee. If the source does not explain a conversion, retain the original figure and mark the converted value as an internal estimate. This avoids presenting a bookkeeping calculation as a program-reported fact."
      ],
      "paragraphs2": "Rounding can create small differences when totals are converted or aggregated at different stages. Preserve the source precision where available, and avoid reverse-calculating a supposed rate from rounded totals unless you label that calculation as an approximation. If a difference is material to your records, request a line-item explanation instead of assuming either report is wrong."
    },
    {
      "heading": "Reconcile reports in like-for-like groups",
      "paragraphs": [
        "A useful reconciliation compares records that share the same period, status, and currency basis. Start with one report period and one commission status. Compare the reported amount to the corresponding statement or payment record only after confirming that the records describe the same stage. Pending figures should not be treated as equivalent to approved or settled figures simply because the displayed currencies match.",
        "Maintain separate columns for source amount, source currency, reported status, settlement amount, settlement currency, and any internal conversion. If the program combines multiple periods or applies an adjustment, note that as a separate item rather than forcing the totals to match. The purpose is to explain the relationship between records, not to make every total identical."
      ],
      "bullets": [
        "Match dates and status before comparing totals.",
        "Keep source currencies visible in exports and spreadsheets.",
        "Document adjustments as separate line items where the source supports them.",
        "Escalate unexplained differences with the period, report, and line-item references."
      ]
    },
    {
      "heading": "Build a currency evidence file",
      "paragraphs": [
        "A compact evidence file makes future reviews easier. Store dated copies of relevant terms, report exports, payment statements, and any written explanation of currency handling. Keep access restricted to people who need the records, and follow applicable retention and data-protection requirements. A dated note describing your own calculation can be useful, but it should not be mixed with official program records.",
        "Review the file when a program changes its documentation, reporting interface, or payment setup. A change in displayed currency may be cosmetic, operational, or consequential; verify rather than guess. Update your ledger definitions and any bookkeeping workflow only after confirming what changed and when it took effect. This is particularly important when recurring reports are used for forecasting or tax preparation."
      ],
      "bullets": [
        "Use a consistent file name that includes program, period, and document type.",
        "Preserve original exports rather than overwriting them with converted values.",
        "Record the source and date for every conversion assumption.",
        "Ask a qualified accounting professional about tax treatment when needed; a platform report is not tax advice."
      ]
    }
  ],
  "faqs": [
    {
      "question": "Is the currency shown in an affiliate dashboard always the payout currency?",
      "answer": "Not necessarily. A display setting and a settlement term can describe different things. Check the applicable written documentation and keep the two fields separate until confirmed."
    },
    {
      "question": "Can I use a public exchange-rate result to reconcile a payment?",
      "answer": "It can support an internal estimate if clearly labeled, but it does not establish which rate or date a program used. Retain the original amounts and consult the program’s documentation for its stated method."
    },
    {
      "question": "Why might a dashboard total differ from a payment statement?",
      "answer": "The figures may cover different periods, statuses, currencies, conversion dates, or adjustments. Identify those fields first. If the difference remains unexplained, ask for a line-item reconciliation."
    },
    {
      "question": "Should I overwrite report amounts with converted bookkeeping amounts?",
      "answer": "Keep the original report values intact and put internal conversions in separate fields. This preserves the source evidence and makes later review more reliable."
    }
  ]
};
