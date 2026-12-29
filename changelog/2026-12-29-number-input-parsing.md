---
title: 'Number Input parsing and rejected values'
type: fix
components: [number-input, price-input]
---

- Pasting a localized negative number such as `−۱٬۲۵۰٫۵` keeps its sign; it used to become positive.
- When a controlled parent doesn't accept a number, the field goes back to the current value right away instead of showing the rejected one until blur. Unfinished text (an empty field or a lone `-`) still stays until blur.
- `parseNumber` returns `null` instead of `Infinity` for numbers too large to represent, and the field ignores such an edit.
