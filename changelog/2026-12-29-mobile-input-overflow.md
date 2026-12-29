---
title: 'Overflow handling in Mobile Input'
type: feature
components: [mobile-input, controlled-mobile-input]
---

`overflowBehavior` decides what happens to digits past a full number: `truncate` (the default, as before), `reject` to ignore the edit, or `error` to keep the digits, mark the field invalid and show `overflowMessage`. `onOverflow` reports the extra digits in every mode.
