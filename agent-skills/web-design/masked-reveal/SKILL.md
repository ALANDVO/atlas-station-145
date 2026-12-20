# masked-reveal

A skill that reveals words one by one using GSAP animation, with a mask that hides content until revealed.

## How it works

1. Words are split (using `Intl.Segmenter` for CJK support, or whitespace splitting as fallback)
2. Each word starts off-screen below the mask (`yPercent: 110`)
3. GSAP animates each word from `yPercent: 110` to `yPercent: 0`
4. The mask reveals content as words move into position

## Bug Fix: CSS transform conflict

**Issue**: `.word { transform: translateY(110%); }` in CSS conflicts with the GSAP tween. GSAP parses the existing CSS transform into a pixel `y` value, so after the tween the words still sit at `translateY(70.4px)` below the mask and the heading stays invisible.

**Fix**: Remove the CSS `transform` and set the start state only in JS using `gsap.set()`.

## Implementation

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>masked-reveal</title>
  <style>
    .mask { 
      position: relative; 
      width: 100%; 
      height: 300px; 
      overflow: hidden; 
      background: #fff; 
    }
    .content {
      position: relative;
      height: 100%;
    }
    .word {
      position: absolute;
      white-space: nowrap;
    }
    /* REMOVED: .word { transform: translateY(110%); } - set in JS instead */
  </style>
</head>
<body>
  <h1>masked-reveal demo</h1>
  
  <div class="mask">
    <div class="content" id="reveal-content">
      <!-- Words will be injected by JS -->
    </div>
  </div>

  <!-- GSAP from CDN -->
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/gsap.min.js"></script>
  <script src="main.js"></script>
</body>
</html>
```

## JS

```javascript
// main.js - masked reveal with bug fix applied

document.addEventListener('DOMContentLoaded', () => {
  const content = document.getElementById('reveal-content');
  
  // Sample text - in production would use SKILL.md content
  const text = 'The quick brown fox jumps over the lazy dog';
  
  // Split into words using Intl.Segmenter for CJK, fallback to whitespace
  let words;
  if (typeof Intl !== 'undefined' && Intl.Segmenter) {
    const segmenter = new Intl.Segmenter('en-US', { granularity: 'word' });
    words = [...segmenter.segment(text)].map(s => s.term);
  } else {
    words = text.split(/\s+/).filter(w => w.length > 0);
  }
  
  // Inject words
  words.forEach(word => {
    const span = document.createElement('span');
    span.className = 'word';
    span.textContent = word;
    content.appendChild(span);
  });
  
  // Bug fix: set start state in JS, NOT in CSS
  // OLD: .word { transform: translateY(110%); } in CSS
  // NEW: gsap.set(words, { yPercent: 110 }) below
  
  const wordElements = document.querySelectorAll('.word');
  
  // Set initial position in JS (the fix!)
  gsap.set(wordElements, {
    yPercent: 110,
    opacity: 0
  });
  
  // Animate words from yPercent 110 to 0
  gsap.fromTo(
    wordElements,
    { yPercent: 110, opacity: 0 },
    {
      yPercent: 0,
      opacity: 1,
      duration: 1,
      stagger: 0.1,
      ease: 'power3.out'
    }
  );
});
```

## Known Issues & Notes

- **CJK text**: Splitting on whitespace treats a whole Chinese or Japanese heading as one word; `Intl.Segmenter` fixes that (requires browser support)
- **GSAP 3.15.1+**: Same bug exists with newer GSAP versions - the CSS transform conflict persists
- **Reduced motion**: Respect `prefers-reduced-motion` media query if needed for accessibility
