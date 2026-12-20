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
  // OLD: .word { transform: translateY(110%); } in CSS - causes conflict with GSAP
  // NEW: gsap.set(words, { yPercent: 110 }) sets initial state in JS only
  
  const wordElements = document.querySelectorAll('.word');
  
  // Set initial position in JS (THE FIX!)
  // This sets the words at yPercent: 110 via GSAP, not via CSS transform
  gsap.set(wordElements, {
    yPercent: 110,
    opacity: 0
  });
  
  // Animate words from yPercent 110 to 0
  // The fromTo tween will animate from the JS-set yPercent: 110 to yPercent: 0
  gsap.fromTo(
    wordElements,
    { yPercent: 110, opacity: 0 },
    {
      yPercent: 0,
      opacity: 1,
      duration: 1.5,
      stagger: 0.1,
      ease: 'power3.out'
    }
  );
});
