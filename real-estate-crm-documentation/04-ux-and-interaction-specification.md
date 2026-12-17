# 04 — UX and Interaction Specification

## 1. Interaction principles

1. A visible control must do what its label promises.
2. Actions should provide immediate, understandable feedback.
3. Destructive actions require confirmation.
4. Forms preserve user input when validation fails.
5. Avoid surprising navigation or silent data changes.
6. Make frequent actions easier than rare administrative actions.
7. Use progressive disclosure for advanced fields.

## 2. Standard page states

Every major page must define:
- Initial loading
- Populated state
- Empty state
- Search with no results
- Filtered no-results state
- Error state
- Permission-restricted state
- Success feedback after mutation

Skeletons should reflect the final content layout. Do not use a spinner as the only loading treatment for a full page.

## 3. Search and filters

- Search should be debounced where it filters a large local dataset.
- Filters should be visible and removable.
- Provide “Clear filters”.
- Show active filter count when relevant.
- Preserve filters when navigating to a record and returning where feasible.
- Sorting must visibly indicate direction.
- Pagination must display the current range and total record count.

## 4. Forms

- Group fields by business topic.
- Use sensible defaults only when safe.
- Validate required fields and formats.
- Show field-level errors and a concise form-level summary for larger forms.
- Prevent accidental duplicate submissions.
- Disable submit only while saving or when required conditions are unmet.
- On success, show confirmation and navigate or close the form predictably.

## 5. Modals and drawers

Use a modal for short focused tasks such as confirmation or quick creation. Use a drawer for contextual editing or detail inspection where the user should retain the list behind it. Use a full page for complex multi-section forms.

## 6. CRUD behavior

Create:
- Open a dedicated form or focused modal.
- Validate input.
- Add the record to the relevant list and related views.
- Update derived dashboard values.

Read:
- Open a detail view with related records and actions.

Update:
- Prepopulate current values.
- Save changes to the shared data store.
- Reflect changes in all relevant screens.

Delete:
- Confirm the entity and consequences.
- Handle dependent records safely in the demo.
- Prefer archive/deactivate for business records where deletion would break history.

## 7. Kanban behavior

- Cards can move between valid stages.
- Drop targets are visible.
- Update the record's stage and updated timestamp.
- Recalculate pipeline summaries.
- Show feedback on successful movement.
- Prevent invalid transitions where the workflow requires them.
- Provide an accessible alternative to drag-and-drop, such as a stage menu.

## 8. Calendar behavior

- Day, week, month and agenda/list views.
- Previous/next navigation.
- Today shortcut.
- Event detail popover or drawer.
- Create and reschedule site visits.
- Distinguish visit status using text and color.
- Avoid placing overlapping events in a way that makes them impossible to select.

## 9. Notifications and activities

Notifications should identify:
- What happened
- Related record
- When it happened
- Whether action is required

Activity timeline entries should use specific verbs and actor names. Avoid vague entries such as “Something updated”.

## 10. Responsive behavior

### Desktop
- Full sidebar.
- Multi-column dashboards.
- Full data tables.
- Detail pages with contextual side panels.

### Tablet
- Collapsible sidebar.
- Two-column layout where appropriate.
- Table overflow handled intentionally.
- Forms may become single-column.

### Mobile
- Drawer navigation.
- Single-column content.
- Large enough touch targets.
- Cards or intentionally prioritized table columns.
- Forms use full-width controls.
- Primary action remains easy to reach.
- No horizontal page overflow.

## 11. Keyboard and accessibility

- All navigation and actions keyboard accessible.
- Logical tab order.
- Escape closes dismissible overlays.
- Enter/Space activates appropriate controls.
- Focus returns to the invoking control after a modal closes.
- Inputs have labels, not placeholder-only naming.
- Provide visible focus rings.
- Respect reduced motion.

## 12. Feedback language

Use concise, specific messages:
- “Lead created”
- “Property details saved”
- “Site visit scheduled”
- “Deal moved to Negotiation”
- “Payment marked as received in this demo”

Do not claim an external message, payment, signature or legal verification occurred unless an actual integration confirms it.
