---
title: Lists
duration_min: 60
---
Lists are everywhere on the web — menus, steps, ingredients, rankings. Today you'll learn all three list types HTML offers.

### 🎯 Learning Objectives

- Build unordered (bulleted) lists with \<ul> and \<li>
- Build ordered (numbered) lists with \<ol> and \<li>
- Nest lists inside other lists
- Choose the right list type for the content

<!-- block -->

## 1. Unordered Lists (Bullets)

Use `<ul>` (unordered list) when the order of items doesn't matter — like a list of favorite foods. Each item inside goes in its own `<li>` (list item) tag.

**bullets.html**

```html
<ul>
  <li>Pizza</li>
  <li>Tacos</li>
  <li>Sushi</li>
</ul>
```

![What bullets.html looks like in the browser](/lessons/junior-web-creator/lesson-05-preview-1.png)

<!-- block -->

## 2. Ordered Lists (Numbers)

Use `<ol>` (ordered list) when order matters — like steps in a recipe. The browser numbers items automatically, so you never type the numbers yourself.

**steps.html**

```html
<ol>
  <li>Preheat the oven to 200°C</li>
  <li>Mix the dry ingredients</li>
  <li>Bake for 25 minutes</li>
</ol>
```

![What steps.html looks like in the browser](/lessons/junior-web-creator/lesson-05-preview-2.png)

You can change where numbering starts with the `start` attribute (e.g. `<ol start="4">`), or switch the numbering style with `type` (e.g. `type="A"` for A, B, C or `type="i"` for i, ii, iii).

<!-- block -->

## 3. Nesting Lists

You can put a whole list inside a single \<li> to create sub-items — this is called **nesting**. It's perfect for things like packing lists with categories.

**packing.html**

```html
<ul>
  <li>Clothes
    <ul>
      <li>T-shirts</li>
      <li>Jacket</li>
    </ul>
  </li>
  <li>Toiletries</li>
</ul>
```

![What packing.html looks like in the browser](/lessons/junior-web-creator/lesson-05-preview-3.png)

> **⚠️ Watch the Nesting**
>
> The nested \<ul> must go *inside* the \<li> of its parent item, not after it closes. Getting this indentation right in your editor makes mistakes much easier to spot.

<!-- block -->

## 4. Bonus: Description Lists

A third, less common list type is the **description list**, used for term/definition pairs like a glossary: `<dl>` wraps it, `<dt>` holds the term, and `<dd>` holds its description.

**glossary.html**

```html
<dl>
  <dt>HTML</dt>
  <dd>The language used to structure web pages</dd>
</dl>
```

<!-- block -->

## 📚 Key Vocabulary

| Word | What it means |
|---|---|
| **Unordered list** | A bulleted list where order doesn't matter — \<ul> |
| **Ordered list** | A numbered list where order matters — \<ol> |
| **List item** | A single entry in a list — \<li> |
| **Nesting** | Placing one list (or element) inside another |
| **Description list** | A term/definition list using \<dl>, \<dt>, \<dd> |

<!-- block -->

## 🚀 Challenge

Create `my-week.html`. Include an \<ol> listing the steps of your morning routine (at least 4 steps), and a \<ul> of your favorite subjects at school, with at least one item containing a nested \<ul> of reasons why you like it.

<!-- block -->

> **✅ Recap**
>
> Use \<ul> for unordered content, \<ol> for ordered/step-based content, and nest lists by placing a new list inside an \<li>. Description lists (\<dl>) handle term/definition pairs. Next lesson: connecting pages with links.

```quiz
title: Quick check
pass: 70
? Which list should you use for the steps of a recipe, where order matters?
- <ul>
+ <ol>
- <dl>
- <li>

? Which tag holds each item in a list?
- <item>
- <ol>
+ <li>
- <dt>

? Where must a nested list go?
- After the parent </li> closes
+ Inside the <li> of its parent item
- Inside the <ol> start attribute
- At the very end of the page

? Which tags make a description list, like a glossary?
- <ul> and <li>
- <ol> and <li>
+ <dl>, <dt> and <dd>
- <table> and <td>
```
