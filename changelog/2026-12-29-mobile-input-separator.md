---
title: 'Mobile Input follows `separator` changes'
type: fix
components: [mobile-input]
---

Changing the `separator` prop regroups the number right away instead of on the next blur. Text being typed is left alone until blur.
