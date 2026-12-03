---
title: Mini Project: Build
duration_min: 60
---
Your skeleton is ready. Today you'll fill it with real content using everything you've learned, then proofread it like a professional.

### 🎯 Learning Objectives

- Fill each section of the skeleton with real content
- Correctly combine every tag category learned this course
- Identify and fix common HTML mistakes
- Review a finished page against a quality checklist

<!-- block -->

## 1. Filling In Your Content

Open your skeleton from last lesson and replace each comment with real, finished HTML. Work section by section — don't try to do it all at once. After each section, save and refresh your browser to check your progress.

**index.html (about section, filled in)**

```html
<section id="about">
  <h2>About Me</h2>
  <figure>
    <img src="images/my-photo.jpg" alt="Portrait of me smiling outdoors" width="220" height="220">
    <figcaption>That's me!</figcaption>
  </figure>
  <p>Hi, I'm Amara! I'm 13 years old and I love robotics and drawing.</p>
  <p>I'm learning to code because I want to <em>build my own apps</em> one day.</p>
</section>
```

<!-- block -->

## 2. Bringing In Everything You've Learned

Use this checklist to make sure your finished page genuinely covers the whole course:

| ✔ | Requirement |
|---|---|
| ☐ | One \<h1>, with a logical heading hierarchy below it |
| ☐ | At least one properly captioned \<figure> + \<img> with real alt text |
| ☐ | An unordered or nested list of interests |
| ☐ | A table with \<thead>/\<tbody> showing fun facts |
| ☐ | A working nav with jump links to each section (id + #) |
| ☐ | A form with correctly labeled inputs and a required field |
| ☐ | Semantic layout: header, main, section(s), footer |
| ☐ | A footer with a \&copy; entity and the current year |

<!-- block -->

## 3. Proofreading Your Code

Before calling it finished, check for these classic beginner mistakes:

- **Unclosed tags** — every opening tag needs its matching closing tag (except self-closing ones like \<img>, \<br>, \<input>)
- **Mismatched tags** — closing tags must close in the reverse order they opened, like nested parentheses
- **Missing quotes** — attribute values always need quotes: `alt="a dog"`, not `alt=a dog`
- **Broken for/id pairs** — double-check every label's for attribute exactly matches its input's id

> **⚠️ One Small Typo Can Break a Page**
>
> A missing closing tag or quote mark can make your entire layout collapse unexpectedly. If something looks wrong in the browser, the fix is almost always a small typo — read your code carefully, tag by tag, rather than assuming something complicated went wrong.

<!-- block -->

## 4. Self (or Peer) Review

Read your finished page out loud from top to bottom, as if you were a visitor seeing it for the first time. Does it make sense? Is anything confusing or missing? If you're taking this course with classmates, swap pages and give each other one thing you liked and one suggestion.

<!-- block -->

## 📚 Key Vocabulary

| Word | What it means |
|---|---|
| **Debugging** | Finding and fixing mistakes in code |
| **Proofreading** | Carefully reviewing finished work for errors |
| **Checklist** | A list used to confirm all requirements are met |

<!-- block -->

## 🚀 Challenges

Three challenges, each a little tougher than the last. Challenge 1 is the must-do; Challenges 2 and 3 are where you level up.

### Challenge 1 · Core: Finish Your Profile Page

Complete every section of your profile page. Go through the requirements checklist above and check off each box honestly. Fix any proofreading issues you find before moving to the final lesson.

### Challenge 2 · Level Up: Bug Hunt

This piece of a profile page has **5 classic mistakes** — the same ones from the proofreading list above. Copy it into `bug-hunt.html` and fix them all.

**bug-hunt.html**

```html
<section id="interests">
  <h2>My Interests</h3>
  <ul>
    <li>Football</li>
    <li>Drawing <em>comics</li>
    <li><strong>Coding</li></strong>
  </ul>
  <img src="images/football.jpg" alt=Me playing football>
</section>

<section id="contact">
  <label for="your-name">Name</label>
  <input type="text" id="yourname" name="yourname" required>
</section>
```

Found all five? Now run the same bug hunt on your own profile page, tag by tag.

### Challenge 3 · Boss Level: Bonus Section + Two Stars and a Wish

Add a sixth section to your profile page — `<section id="favourites">` — that shows off something from Lessons 12–13 your page doesn't use yet:

- An embedded video or \<iframe> (with a descriptive title), **or** an \<audio> player with controls
- At least one `data-*` attribute or a class shared by two elements
- A new link in your nav that jumps to this section — test it!

Then ask a classmate or family member to give you **two stars and a wish**: two things they like, and one thing to improve. Write their feedback as a comment at the bottom of your file — then make the improvement.

<!-- block -->

> **✅ Recap**
>
> You filled in your skeleton section by section, checked it against a full-course requirements list, and proofread for classic mistakes like unclosed tags and broken for/id pairs. Your final project is nearly done. Last lesson: validating and publishing it for the world to see.

::: assignment Final project: your profile page
Hand in your finished personal profile page so a tutor can review it. This is the project you planned in Lesson 14 and built in this lesson.

**Your page must have:**

- A `<header>` with your name as the only `<h1>`, and a nav with jump links to every section
- An **About Me** section with a photo in a `<figure>` (real alt text and a `<figcaption>`) and 2–3 paragraphs
- An **Interests** section with a list (a nested list is a bonus)
- A **Fun Facts** table with `<thead>` and `<tbody>`
- A **Contact** form with labelled name, email and message fields, and at least one `required` field
- A `<footer>` with `&copy;` and the year
- Semantic layout: `<header>`, `<main>`, `<section>`s and `<footer>`

**How to hand it in:** upload your `index.html` file, or a .zip of your whole `my-profile-page` folder so your pictures come too. If you've already published your page, you can paste its link in the answer box as well.

Your tutor checks it against the list above and either passes it or sends it back with tips. If it comes back, fix it and hand it in again.

**Safety:** don't include your home address, phone number or school name.
:::

```quiz
title: Quick check
pass: 70
? A layout suddenly breaks. What's the most likely cause?
- The browser is too old
+ A small typo, like a missing closing tag or quote mark
- The page has too many headings
- The file is too long

? Which attribute is written correctly?
- alt=a dog
- alt='a dog
+ alt="a dog"
- alt=(a dog)

? Which of these tags has no closing tag?
- <p>
- <section>
+ <img>
- <table>

? A label doesn't jump to its input when clicked. What should you check?
+ That the label's for exactly matches the input's id
- That the input has a placeholder
- That the label is bold
- That the form has a submit button
```
