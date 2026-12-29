---
title: 'Select can be cleared'
type: fix
components: [select, controlled-select, filter-input]
---

Choosing the selected option again clears it and reports `''`, as in Combo Box, and setting `value` back to `undefined` empties the field. Pass `clearable={false}` where a value must always stay selected.
