---
title: Publishing & Next Steps
duration_min: 60
---
The final lesson! Let's check your project is solid, put it online for others to see, and map out where your coding journey goes from here.

### 🎯 Learning Objectives

- Explain why validating HTML matters
- Recognize and fix the most common validation errors
- Understand the basic steps to publish a page online
- Identify what to learn next after HTML

<!-- block -->

## 1. Why Validate Your HTML?

Browsers are surprisingly forgiving — they'll often still display a page even with mistakes in the code, silently guessing what you meant. That's convenient, but risky: your page might look fine in one browser and break in another. **Validating** means running your code through a checker that strictly confirms it follows the official HTML rules.

The W3C (the organization that maintains the HTML standard) provides a free validator online. You paste in your code or a page URL, and it lists every error and warning with an explanation.

<!-- block -->

## 2. Common Errors \& How to Fix Them

| Error | Fix |
|---|---|
| "Element img is missing required attribute alt" | Add a real alt attribute to every image |
| "Stray end tag" | You have a closing tag with no matching opening tag — remove it or add the opening tag |
| "Unclosed element" | You forgot a closing tag — find and add it |
| "Duplicate ID" | Two elements share the same id — ids must be unique on a page |
| "Bad value for attribute" | Usually a typo in an attribute value, like a misspelled type |

> **💡 Validate Early and Often**
>
> Don't wait until a project is "finished" to validate — check it after each major section. Small, frequent fixes are far easier than untangling a page full of accumulated errors at the end.

<!-- block -->

## 3. Publishing Your Page

A finished HTML file only needs a place to live online to become a real website. At a beginner level, there are simple, often free ways to do this — for example, free static hosting services (like GitHub Pages) let you upload your HTML files and instantly get a shareable web address. The general steps are always similar:

1. Make sure all your file names and folder links are correct and lowercase
2. Choose a hosting service and create an account (with a parent or teacher's help if needed)
3. Upload your project folder (index.html, images, etc.)
4. Visit the web address it gives you to see your page live!

> **⚠️ Ask Before You Publish**
>
> Before putting any page online publicly, check with a parent, guardian, or teacher — especially if it includes your photo or personal details. It's smart to avoid posting your full address, school name, or other identifying details on a public page.

<!-- block -->

## 4. What's Next After HTML

You now have a real, transferable skill: you can read and write the language every website on Earth is built with. Here's where most learners go next:

**🎨 CSS**

Cascading Style Sheets — controls color, fonts, spacing, and layout. This is how you'll make your pages look genuinely beautiful.

**⚡ JavaScript**

Adds interactivity and logic — button clicks, animations, games, and dynamic behavior.

Everything you built in this course — the structure, the semantics, the accessibility habits — becomes the strong foundation that CSS and JavaScript build on top of.

<!-- block -->

## 📚 Key Vocabulary

| Word | What it means |
|---|---|
| **Validator** | A tool that checks HTML for errors against the official standard |
| **Hosting** | A service that stores your files and makes them accessible online |
| **Publish / deploy** | Making your finished page available on the internet |
| **CSS** | The language that styles and lays out HTML content |
| **JavaScript** | The language that adds interactivity and logic to pages |

<!-- block -->

## 🚀 Final Challenges

Three challenges, each a little tougher than the last. Challenge 1 is the must-do; Challenges 2 and 3 are where you level up.

### Challenge 1 · Core: Validate \& Publish

Run your finished profile page through an HTML validator and fix every error it reports. With a parent or teacher's help, publish your page online using a free hosting option. Share the link with a classmate, friend, or family member — you built a real website!

### Challenge 2 · Level Up: Validator Detective

Learn to read error messages by causing them on purpose. Make a copy of your page called `broken-test.html` and break it in three ways:

- Delete one image's `alt` attribute
- Give two different elements the same id
- Delete one closing `</section>` tag

Paste the code into the W3C validator (`validator.w3.org` → "Validate by Direct Input"). Match each error message to a row in the Common Errors table above. Then delete `broken-test.html` — never publish the broken copy!

### Challenge 3 · Boss Level: My Coding Journey Page

Build `journey.html` — a portfolio page showing everything you made in this course:

- An \<h1> and a short intro paragraph
- An ordered list of at least five pages you built (like `signup.html`, `feedback.html`, `news.html`) — each one a working link, plus one sentence about what it taught you
- A table with two columns, **Skill** and **How confident I feel** (⭐ to ⭐⭐⭐), with at least five skills
- A link back to your profile page — and a link to `journey.html` in your profile page's nav
- A \<footer> finishing the sentence: "Next, I want to learn CSS or JavaScript because…"

Copy your practice files into your `my-profile-page` folder so the links still work once it's online. Validate `journey.html` until it has zero errors, then publish it alongside your profile page.

<!-- block -->

> **✅ Course Recap**
>
> Across 16 lessons, you learned document structure, text and formatting, lists, links, images, tables, forms, semantic layout, media embeds, attributes, accessibility, and how to plan, build, validate, and publish a complete web page. That's the real, professional HTML workflow — congratulations on completing the course!

```quiz
title: Quick check
pass: 70
? What does an HTML validator do?
- Makes your page look nicer
+ Checks your code for mistakes against the official HTML rules
- Puts your page online
- Counts your visitors

? The validator says "Duplicate ID". What's wrong?
- An image is missing its alt
+ Two elements share the same id
- A closing tag is missing
- The page has two links

? What should you do before publishing a page with your photo online?
- Nothing, just publish it
+ Ask a parent, guardian or teacher first
- Add your home address
- Delete the alt text

? Which language styles your pages with colours, fonts and layout?
- HTML
+ CSS
- JavaScript
- HTTP
```
