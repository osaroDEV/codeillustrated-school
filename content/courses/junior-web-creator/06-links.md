---
title: Links
duration_min: 60
---
Links are what turn separate pages into a "web." Today you'll connect your pages to each other — and to the rest of the internet.

### 🎯 Learning Objectives

- Create links using the \<a> tag and href attribute
- Explain the difference between absolute and relative links
- Open links safely in a new browser tab
- Build jump links that scroll to a section within the same page

<!-- block -->

## 1. The Anchor Tag

Links are created with the **anchor tag**, `<a>`. The destination goes in the `href` attribute (short for "hypertext reference"), and the clickable text goes between the opening and closing tags.

**links.html**

```html
<a href="https://www.wikipedia.org">Visit Wikipedia</a>
```

![What links.html looks like in the browser](/lessons/junior-web-creator/lesson-06-preview-1.png)

<!-- block -->

## 2. Absolute vs. Relative Links

There are two kinds of link destinations:

- **Absolute links** — the full web address, including `https://`, used for linking to *other* websites.
- **Relative links** — just the file name or path, used for linking between pages *within your own project*. These are shorter and keep working even if your whole site moves to a new address.

**nav-example.html**

```html
<!-- Absolute: points to an entirely different site -->
<a href="https://www.nasa.gov">NASA</a>

<!-- Relative: points to a file in the same project -->
<a href="about-me.html">About Me</a>
<a href="hobby.html">My Hobby</a>
```

<!-- block -->

## 3. Opening Links in a New Tab

Add `target="_blank"` to open a link in a new tab instead of navigating away from your page — useful for external links so visitors don't lose their place. When you do this, it's good practice to also add `rel="noopener"`, which is a small security measure that stops the new tab from being able to control your original page.

**new-tab.html**

```html
<a href="https://www.nasa.gov" target="_blank" rel="noopener">NASA (opens in new tab)</a>
```

<!-- block -->

## 4. Jump Links Within a Page

You can also link to a specific spot on the *same* page. Give the target element an `id`, then link to it using a `#` followed by that id.

**jump-link.html**

```html
<a href="#hobbies-section">Jump to Hobbies</a>

<!-- further down the page -->
<h2 id="hobbies-section">My Hobbies</h2>
```

This is exactly how the "back to top" links and table-of-contents links you see on long web pages and Wikipedia articles work.

<!-- block -->

## 📚 Key Vocabulary

| Word | What it means |
|---|---|
| **Hyperlink** | Clickable text or content that navigates to another location |
| **href** | The attribute on \<a> that sets the link's destination |
| **Absolute URL** | A full web address including https://, for external sites |
| **Relative URL** | A short path to a file within your own project |
| `target="_blank"` | Opens the linked page in a new browser tab |

<!-- block -->

## 🚀 Challenge

Add a small navigation menu of links to the top of `about-me.html`, `hobby.html`, and `my-week.html` so you can click between all three pages you've built so far. On one page, add an id to a heading further down and create a jump link to it.

<!-- block -->

> **✅ Recap**
>
> The \<a href> tag creates links — absolute URLs for other sites, relative URLs for your own pages. target="\_blank" opens links in a new tab, and id + # creates jump links within a page. Next lesson: adding images.

```quiz
title: Quick check
pass: 70
? Which attribute sets where a link goes?
- src
+ href
- alt
- link

? Which link points to another page in your own project?
- <a href="https://www.nasa.gov">NASA</a>
+ <a href="about-me.html">About Me</a>
- <a target="_blank">About Me</a>
- <a>about-me.html</a>

? What does target="_blank" do?
- Makes the link text disappear
- Turns the link blue
+ Opens the link in a new browser tab
- Stops the link from working

? To jump to <h2 id="hobbies">, what goes in href?
- hobbies
+ #hobbies
- id=hobbies
- @hobbies
```
