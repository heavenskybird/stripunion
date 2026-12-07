# Support-guide credential correction

Source base: `396a006d4d50c83b1d5ea7d280ad91423fc54cba`. Two members of the reviewed `shop-prepurchase-support` intent cluster contained contradictory advice: a paragraph allowed passwords alongside other sensitive information when a process appeared verified/secure, while the same guide's bullet said never to send a password in support correspondence.

Affected existing URLs:

- `/guides/adult-shop-customer-support-escalation-prepurchase-check/`
- `/guides/adult-shop-prepurchase-customer-support-evidence-check/`

The correction makes the password prohibition unconditional, separates it from independently verified document-handling procedures, and aligns the escalation guide FAQ with its paragraph and bullet. It does not imply that any named retailer requests these details or that a general support inquiry requires identity documents. Full payment credentials remain excluded from ordinary support messages. Original publication dates and URLs are retained; `updatedAt` records the actual December 7 material correction.

Primary sources read on December 7, 2026:

- [Google Account Help — Make your account more secure](https://support.google.com/accounts/answer/46526?hl=en), “Avoid suspicious requests”: “Do not share your passwords.” This supports removing the purported secure-process exception, not a claim about a retailer's particular verification procedure.
- [FTC — Spotting scammy emails](https://consumer.ftc.gov/consumer-alerts/2021/03/spotting-scammy-emails): describes impersonated company messages asking for passwords/card information and recommends independently looking up the company contact. The correction does not copy its scam scenario or claim all legitimate document checks are scams.

Only the two changed guide hashes in the existing intent registry are refreshed, with member-level review date and reason. Their excerpts, section structure and reader task still cover pre-purchase support; the same-intent classification is deliberately retained after reviewing the actual edit. The registry's global review date is not advanced for unchanged members. No survivor URL, merge, redirect, canonical, noindex, offer or internal-link change is selected.

The other three members of this five-page cluster were checked for the same password exception; none required this correction. This bounded review is not a whole-site factual audit or current Google index validation. Existing historical sample limitations remain unchanged. README, working HTTPS rules, Force HTTPS and the owner-deferred reserved-character HTTP limitation remain untouched.
