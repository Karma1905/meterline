# Metrics

## North Star

Track **reviewed workload reports that reach a useful next step per month**. Count a report when a visitor completes the workload review and sees calculated results, then record whether they save/share it or submit a high-savings call request. This measures delivered value for a tool used occasionally and connects the free analysis to Meterline's lead-generation goal without relying on daily activity.

## Input metrics

1. **Start-to-review rate:** visitors who open the analyzer and submit valid workload lines divided by analyzer starters.
2. **Review-to-result rate:** valid workload reviews that render a result divided by valid review submissions.
3. **Result-to-next-step rate:** results followed by a saved report, share-link open, or capacity-call request divided by rendered results.

## Instrument first

The current repository has no analytics instrumentation, so first add privacy-conscious server or product events for analyzer start, successful extraction, manual review, result render, save success/failure, share link open, and call CTA activation. Record event time, anonymous session ID, route, and outcome; avoid collecting workload text or lead details in analytics. Define retention and consent before production deployment. The current CTA buttons for price alerts and capacity calls are not connected, so their activation events must wait for the feature implementation to be verified.

## Direction-change threshold

Set an initial decision threshold after a real baseline exists: if fewer than 10% of result viewers save/share or request a call after at least 100 completed result views, interview users and revise the value proposition before adding acquisition volume. This is a proposed threshold, not an observed metric. [FILL IN: replace with the threshold you would actually use]
