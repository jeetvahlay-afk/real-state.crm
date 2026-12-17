# 10 — Analytics and Reporting

## 1. Reporting principles

- Every metric must have a definition.
- Every chart must answer a business question.
- All reports must use the same underlying records as operational pages.
- Date filters must clearly state which date field they filter.
- Show units, currency and denominator.
- Do not invent growth percentages or comparisons.
- If comparison data is unavailable, omit the comparison rather than fabricate it.

## 2. Dashboard KPI definitions

| KPI | Definition |
|---|---|
| Active properties | Listings in active operational statuses |
| Available inventory | Units/properties explicitly marked Available |
| New leads | Leads created in selected date range |
| Qualified leads | Leads meeting the configured qualified-stage definition |
| Open deals | Deals not Closed Won or Closed Lost |
| Closed won value | Sum of Closed Won deal values in selected period |
| Collections | Received payment amount in selected period |
| Outstanding | Remaining expected installment amount |
| Site visits | Visits scheduled or completed in selected period |
| Conversion rate | Converted leads divided by eligible leads in the same cohort/period |

Do not combine property count and unit count into one unlabeled “inventory” number.

## 3. Sales reports

### Revenue over time
- Monthly or weekly grouping.
- Sum closed-won deal values or booking values; label the chosen basis.
- Compare periods only when both periods are available.

### Deals by stage
- Count and value per stage.
- Separate closed stages from active pipeline.
- Show weighted pipeline only if probability values are configured.

### Agent performance
- Assigned leads
- Qualified leads
- Site visits
- Open deals
- Closed won deals
- Closed won value

Avoid ranking agents solely by revenue without showing the period and data basis.

## 4. Lead reports

- Leads by source
- Leads by status
- Leads by location
- Lead response time
- Lead-to-visit conversion
- Lead-to-deal conversion
- Lost reasons

For response time, define whether it is time from creation to first logged contact. Do not calculate it if timestamps are missing.

## 5. Property reports

- Inventory by category
- Inventory by status
- Properties by locality
- Average listed price by category
- Unit availability by project
- Bookings by project
- Time on market, if listing and closure dates exist

Use median price where outliers make averages misleading, and label the statistic.

## 6. Financial reports

- Booking value
- Amount collected
- Outstanding amount
- Overdue installments
- Collection by month
- Commission estimated/approved/paid

Separate expected, received and overdue values. Never present a mock “received” amount as a real bank collection.

## 7. Marketing reports

- Spend by campaign
- Leads by campaign
- Qualified leads by campaign
- Cost per lead
- Conversions
- Illustrative return on spend where attribution and revenue are available

Define attribution rules. If one lead has multiple sources, use a consistent first-touch or last-touch rule and document it.

## 8. Chart standards

- Use line charts for time trends.
- Use horizontal bars for category comparisons with long labels.
- Use stacked bars only when composition matters.
- Use donut charts sparingly and only for a small number of categories.
- Avoid 3D charts.
- Keep legends concise.
- Provide tooltips with exact values.
- Ensure labels remain readable.
- Use a restrained palette from the design system.

## 9. Export

CSV exports should:
- Respect active filters.
- Include clear column names.
- Use consistent date and currency formats.
- Avoid exporting fields the active demo role cannot view.
- Include an export timestamp or report period where useful.

## 10. Report validation

For every report, compare totals against the underlying records and relevant list page. Add tests for date boundaries, status filters, empty datasets and currency calculations.
