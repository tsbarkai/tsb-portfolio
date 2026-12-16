# tsb · Talia Sirelle Barkai — portfolio

A static site (plain HTML, CSS and JavaScript, no build step), deployed on Vercel.

```
site/
  index.html            homepage
  about.html            /about
  resume.html           /resume
  work/*.html           /work/<brand>  (8 brand pages)
  css/responsive.css    theme icon + phone layout, shared by every page
  js/site.js            work menu, dark / light toggle, open-at-top (every page)
  js/trail.js           hero cursor trail + name hover
  js/home.js            homepage statement, brands carousel, "view project." label
  js/about.js, js/resume.js
  js/float.js           phone and desktop mockups on the brand pages
  js/morework.js        "more work." row + scroll fade-ins on the brand pages
  assets/img/           every image the pages use
  assets/Talia-Barkai-Resume.pdf
```

Each page keeps the design's own CSS in its `<style>` block; `css/responsive.css` adds the phone layout on top.

## Run it locally

```bash
npx serve site
```

Then open http://localhost:3000 (`serve` handles the clean URLs such as `/about`, like Vercel does).

## Deploy

`vercel.json` serves the `site/` folder with clean URLs, so there is nothing to build. Every branch pushed to GitHub gets its own Vercel preview link; `main` is production.
