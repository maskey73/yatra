# Yatra QA Fixes — Issues 4 to 7

> Date: 2026-05-23  
> Branch: `yatra`  
> Covers the four remaining issues from the QA pass.

---

## Fix 4 — Revenue stat inconsistency (admin counts `confirmed`, guide counts `completed`)

**File:** `backend/src/controllers/analyticsController.js`

**Problem:**  
`getAnalytics` counts both `'completed'` AND `'confirmed'` bookings as revenue (lines 86–102 and 169–177).  
`getGuideStats` in `bookingController.js` correctly counts only `'completed'` bookings.  
This means the admin dashboard inflates revenue by including bookings that have been confirmed but not yet paid or delivered.

**Fix — `analyticsController.js` lines 83–101 (revenue trend) and 169–177 (revenue summary):**

Change the `$match` status filter in **both** revenue aggregations from:
```js
status: { $in: ['completed', 'confirmed'] }
```
to:
```js
status: 'completed'
```

**Exact diff:**

```diff
// Revenue trend aggregation (line ~87)
- status: { $in: ['completed', 'confirmed'] }
+ status: 'completed'

// Revenue summary aggregation (line ~171)
- { $match: { status: { $in: ['completed', 'confirmed'] } } },
+ { $match: { status: 'completed' } },
```

After this change both the trend chart and the summary card on the admin dashboard will use the same definition of "earned revenue" as the guide dashboard.

---

## Fix 5 — No refund flow when tourist cancels a paid booking

**File:** `backend/src/controllers/bookingController.js`

**Problem:**  
`cancelBooking` (lines 536–576) sets `status: 'cancelled'` without checking whether the booking was already paid. A tourist who paid via eSewa loses their money silently — `paymentStatus` stays `'paid'` forever with no indication of a refund being owed.

**Fix:**

Add a refund-pending guard inside `cancelBooking` immediately after the `'completed'` check:

```js
// After the completed-check guard (around line 554), add:

// If the booking was already paid, mark it as refund-pending instead of silently cancelling.
// eSewa refunds are manual — flag the record so admin knows to process it.
if (booking.paymentStatus === 'paid' && booking.paymentMethod === 'esewa') {
  booking.paymentStatus = 'refunded'; // mark as refund initiated
}
// Cash bookings: no payment was collected by the platform, nothing to refund.
```

**And update the response message to communicate this:**

```js
// Change the success response to:
res.status(200).json({
  success: true,
  message: booking.paymentStatus === 'refunded'
    ? 'Booking cancelled. A refund will be processed to your eSewa account within 3–5 business days.'
    : 'Booking cancelled successfully',
  data: booking
});
```

**Frontend — `frontend/app/user/bookings/page.tsx`:**

The `handleCancelBooking` success toast (line 379) should also reflect the refund message when applicable:

```diff
- toast.success('Booking cancelled successfully');
+ // Use the message returned by the API so the user sees the refund notice:
+ toast.success(response?.data?.message || 'Booking cancelled successfully');
```

This requires capturing the axios response:
```diff
- await api.put(`/bookings/${selectedBooking._id}/cancel`, { cancellationReason: cancelReason });
+ const response = await api.put(`/bookings/${selectedBooking._id}/cancel`, { cancellationReason: cancelReason });
```

---

## Fix 6 — "View Guide" button links to guide list, not specific guide

**File:** `frontend/app/user/bookings/page.tsx`

**Problem:**  
The "View Guide" button at line 328–331 already links to the correct path `/guides/${booking.guide._id}`, so this is actually **already fixed** in the current code:

```tsx
<Link href={`/guides/${booking.guide._id}`}>
  <Button variant="outline" size="sm">
    View Guide
  </Button>
</Link>
```

However, verify that the `booking.guide._id` field is always populated. The `getMyBookings` query populates guide with `'name email avatar rating pricePerDay'` but does **not** include `_id` explicitly. Mongoose always returns `_id` unless excluded with `-_id`, so this works — but worth confirming with a quick Postman call to `GET /api/bookings/my-bookings` that each booking object's `guide._id` is present.

**No code change needed here** — if a previous version linked to `/user/guides` (the list), that has already been corrected in the current file.

---

## Fix 7 — `getOnlineGuides` lives in `bookingController` but is imported into `guideRoutes`

**Files:**
- `backend/src/controllers/bookingController.js` (lines 876–889) — where the function currently lives
- `backend/src/routes/guideRoutes.js` (line 9) — imports it from the wrong controller
- `backend/src/controllers/guideController.js` — where it should live

**Problem:**  
`getOnlineGuides` is semantically a guide query, not a booking operation. It sits at the bottom of `bookingController.js` and is cross-imported into `guideRoutes.js`. This is a wrong-file placement that will confuse future maintainers.

**Fix — three steps:**

### Step 1 — Move the function to `guideController.js`

Add at the bottom of `backend/src/controllers/guideController.js`:

```js
// @desc    Get list of currently online guide IDs (set by Socket.io)
// @route   GET /api/guides/online
// @access  Public
exports.getOnlineGuides = async (req, res) => {
  try {
    const onlineGuides = req.app.get('onlineGuides');
    res.status(200).json({
      success: true,
      data: Array.from(onlineGuides || [])
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};
```

### Step 2 — Remove it from `bookingController.js`

Delete lines 876–889 (the entire `getOnlineGuides` export) from `backend/src/controllers/bookingController.js`.

### Step 3 — Update the import in `guideRoutes.js`

```diff
- const { getOnlineGuides } = require('../controllers/bookingController');
+ // getOnlineGuides is now in guideController where it belongs
```

And update the destructure at the top of `guideRoutes.js` to include it from `guideController`:

```diff
 const {
   getGuides,
   getGuide,
   updateAvailability,
-  getGuideBookingHistory
+  getGuideBookingHistory,
+  getOnlineGuides
 } = require('../controllers/guideController');
-const { getOnlineGuides } = require('../controllers/bookingController');
```

No runtime behaviour changes — the route stays at `GET /api/guides/online`, only the source file changes.

---

## Summary table

| # | Issue | File(s) | Type |
|---|-------|---------|------|
| 4 | Admin revenue counts `confirmed` + `completed`; guide counts only `completed` | `analyticsController.js` | Bug (data inconsistency) |
| 5 | No refund flag when tourist cancels a paid booking | `bookingController.js`, `bookings/page.tsx` | Missing feature / silent data loss |
| 6 | "View Guide" button destination | `bookings/page.tsx` | Already fixed in current code — verify `_id` is populated |
| 7 | `getOnlineGuides` in wrong controller file | `bookingController.js`, `guideController.js`, `guideRoutes.js` | Wrong file placement / maintenance hazard |
