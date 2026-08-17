# Feature Specification: Product List and Create Pages

**Feature Branch**: `001-product-list-create`

**Created**: 2026-08-15

**Status**: Draft

**Input**: User description: "agrega una pagina a web que sea una lista de los productos ... utiliza mejores practicas. y otra page para actualizar el producto ... save con las mejores practicas. Utiliza las mejores practicas de next, para decidir si crear hooks, si o no dividir en varios files, si o no usar server action, si o no usar hooks." (Clarified: the second page creates a new product via the existing save/POST capability, not an edit-in-place of an existing product.)

## Clarifications

### Session 2026-08-15

- Q: On the single combined page, should the add-product form always be visible next to the table, or hidden behind an "Add product" toggle/button until the visitor asks for it? → A: Form is always visible on the page, alongside the table.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Browse the product catalog (Priority: P1)

A visitor opens the products page on the public site and sees every product
currently available, with its name and price, without needing to search or
filter first.

**Why this priority**: This is the entry point for the whole feature — there
is nothing to add to a catalog whose current contents you can't see. It is
also useful on its own: it lets anyone see the current catalog even if
adding a product is never used.

**Independent Test**: Can be fully tested by opening the products page with
an empty catalog, then with several products, and confirming every product's
name and price is visible and accurate — no add-product capability required.

**Acceptance Scenarios**:

1. **Given** the catalog has one or more products, **When** a visitor opens
   the products page, **Then** they see every product's name and price
   listed.
2. **Given** the catalog has no products, **When** a visitor opens the
   products page, **Then** they see a message indicating the catalog is
   empty rather than a blank or broken page.
3. **Given** the products page is loading data, **When** a visitor opens the
   page, **Then** they see a clear loading indication rather than a blank
   page.

---

### User Story 2 - Add a new product (Priority: P2)

A visitor uses the add-product form, always visible alongside the product
table on the same page, to enter a name and price, save it, and see the new
product appear in the table immediately, without navigating to another page
or reloading.

**Why this priority**: Builds directly on the list (the new product's result
is seen there, in place) and is the second half of the requested feature, but
the catalog is still useful read-only without it.

**Independent Test**: Can be fully tested by using the always-visible
add-product form on the products page, entering a valid name and price,
submitting, and confirming the new product appears in the table immediately
— independent of Story 1's initial page load.

**Acceptance Scenarios**:

1. **Given** the add-product form on the products page, **When** a visitor
   enters a valid name and price and submits, **Then** a new product is
   created and appears in the table immediately, without navigating away or
   reloading the page.
2. **Given** the add-product form with an invalid value (e.g., empty name,
   negative or non-numeric price), **When** the visitor attempts to submit,
   **Then** the system rejects the submission and shows a clear, field-level
   error without losing the visitor's other entered values.
3. **Given** a valid submission that fails on the backend (e.g., a network
   error mid-submit), **When** the visitor submits, **Then** they see a
   clear, recoverable error and their entered values remain in the form.

---

### Edge Cases

- What happens when the product data source is temporarily unavailable when
  loading the list or the add-product form? Visitor sees an error state with
  the option to retry, not a blank or crashed page.
- What happens with a price entered with more precision than currency
  normally allows (e.g., three decimal places)? The system MUST reject it
  with a validation error rather than silently rounding.
- What happens if a visitor submits the add-product form twice in quick
  succession (e.g., double-click)? The system MUST NOT create two duplicate
  products from a single submission.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST display a page listing every product in the
  catalog, showing at minimum each product's name and price.
- **FR-002**: System MUST show a clear empty-state message when the catalog
  contains no products.
- **FR-003**: System MUST show a clear loading state while catalog data is
  being retrieved, and a clear error state (with a way to retry) if
  retrieval fails.
- **FR-004**: System MUST present the add-product form on the same page as
  the product list — not a separate page — always visible alongside the
  table, letting a visitor add a new product by entering its name and
  price.
- **FR-005**: System MUST validate that a new product's name is non-empty
  and its price is a positive number before allowing it to be saved.
- **FR-006**: System MUST show field-level validation errors on invalid
  input without discarding the visitor's other entered values.
- **FR-007**: System MUST persist a successfully submitted new product and
  reflect it in the visible table immediately, without requiring page
  navigation or a manual reload.
- **FR-008**: System MUST show a clear, recoverable error state if saving a
  new product fails, without discarding the visitor's entered values.
- **FR-009**: System MUST NOT create duplicate products from a single
  add-product submission (e.g., due to a repeated click or resubmission).

### Key Entities

- **Product**: An item in the catalog. Has a name (text) and a price
  (positive numeric value). Each product added through this feature is
  uniquely identifiable and independent of every other product.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A visitor can view the full current product catalog within 2
  seconds of opening the products page under normal conditions.
- **SC-002**: A visitor can add a new product in under 30 seconds, without
  needing help.
- **SC-003**: 100% of invalid add-product submissions (empty name,
  non-positive or malformed price) are rejected with a clear, understandable
  reason, with zero invalid product data ever reaching the catalog.
- **SC-004**: A newly added product is visible in the table immediately
  after it is saved, with no page navigation or manual reload required and
  no stale data shown.

## Assumptions

- The products page — a single page containing both the catalog table and
  the always-visible add-product form — is a public page within the
  existing `web` application (no additional authentication/authorization is
  introduced by this feature); access control is out of scope.
- The catalog size is small enough that the list page shows all products at
  once; pagination, search, and filtering are out of scope for this feature.
- This feature covers viewing the catalog and adding new products only; it
  does not include editing an existing product's details or deleting
  products.
- Currency/price formatting follows standard two-decimal-place conventions;
  no multi-currency support is required.
