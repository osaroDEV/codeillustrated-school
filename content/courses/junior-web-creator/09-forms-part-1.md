---
title: Forms Part 1
duration_min: 60
---
Forms are how websites collect information from visitors — sign-ups, searches, quizzes, and more. Let's build your first one.

### 🎯 Learning Objectives

- Create a form using the \<form> element
- Add text-based inputs using \<input> and its type attribute
- Correctly connect a \<label> to its input
- Use placeholder text appropriately

<!-- block -->

## 1. The \<form> Element

Everything a visitor fills in belongs inside a `<form>` element. For now, we'll focus on building forms visually — later courses cover sending form data to a server using the `action` and `method` attributes.

**form-shell.html**

```html
<form>
  <!-- inputs go here -->
</form>
```

<!-- block -->

## 2. Text Inputs \& Input Types

The `<input>` tag is self-closing and creates most form fields. Its `type` attribute decides what kind of field it becomes — and modern browsers even validate some types automatically.

| type value | Creates |
|---|---|
| `text` | A single-line text field |
| `email` | A field that checks for a valid email pattern |
| `password` | A field that hides typed characters |
| `number` | A field that only accepts numbers, often with up/down arrows |
| `date` | A field with a built-in date picker |

**inputs.html**

```html
<form>
  <label for="fullname">Full Name</label>
  <input type="text" id="fullname" name="fullname" placeholder="e.g. Amara Obi">
</form>
```

![What inputs.html looks like in the browser](/lessons/junior-web-creator/lesson-09-preview-1.png)

<!-- block -->

## 3. Labels: Why for/id Matters

The `<label>` tag gives an input a visible, readable name — and connecting it correctly matters more than it looks. The label's `for` attribute must exactly match the input's `id`. When connected properly, clicking the label text also focuses (or checks) the input, and screen readers announce the label whenever the input is focused.

> **💡 Test It Yourself**
>
> Once you build a labeled input, click directly on the label text (not the box). If it's connected correctly, your cursor will jump into the input automatically. If nothing happens, double-check that `for` and `id` match exactly, including capitalization.

<!-- block -->

## 4. Placeholder vs. Label — Don't Confuse Them

> **⚠️ A Common Mistake**
>
> New developers sometimes skip the \<label> and rely only on `placeholder` text to explain a field. Don't — placeholder text disappears the moment someone starts typing, and screen readers may not announce it reliably. Placeholder text should only show an *example* of expected input (like "e.g. Amara Obi"), never replace a real label.

<!-- block -->

## 📚 Key Vocabulary

| Word | What it means |
|---|---|
| `<form>` | Container element for all input fields |
| `<input>` | A self-closing tag that creates a form field, styled by its type |
| `<label>` | Readable text describing a field, linked via for/id |
| **placeholder** | Faint example text shown inside an empty field |
| **name attribute** | Identifies the field's data when a form is submitted |

<!-- block -->

## 🚀 Challenges

Three challenges, each a little tougher than the last. Challenge 1 is the must-do; Challenges 2 and 3 are where you level up.

### Challenge 1 · Core: The Sign-Up Form

Build `signup.html` with a \<form> containing three properly labeled fields: full name (text), email (email), and age (number). Every \<label> must be correctly linked to its \<input> using matching for/id pairs. Test that clicking each label focuses its field.

### Challenge 2 · Level Up: Label Detective

This form has **5 bugs** hiding in it. Copy it into a new file called `detective.html`, find every bug, and fix it.

**detective.html**

```html
<form>
  <label for="username">Username</label>
  <input type="text" id="user-name" name="username">

  <label for="Email">Email</label>
  <input type="email" id="email" name="email">

  <input type="password" id="password" placeholder="Password">

  <label for="birthday">Birthday</label>
  <input type="date" id="birthday">
</form>
```

**Clues:** two labels don't connect to their inputs, one field uses a placeholder pretending to be a label, and two fields are missing their `name` attribute. When you're done, click every label to prove it jumps into the right box.

### Challenge 3 · Boss Level: Library Card Designer

Your school library wants an online library card form. Build `library-card.html` with these six fields — but this time **you** choose the best `type` for each one:

- Full name
- Email address
- Date of birth
- A secret 4-digit PIN that nobody looking over your shoulder should see
- How many books you read last month
- Your favourite author

**Rules:** every field needs a connected label and a `name` attribute. Add a placeholder example to at least two fields (as an example only — never instead of a label). Above each input, write an HTML comment explaining your choice, like `<!-- date: gives a built-in date picker -->`.

<!-- block -->

> **✅ Recap**
>
> Forms collect input inside \<form>, using \<input> fields whose type attribute determines behavior. Always pair a \<label> with its input using matching for/id — never rely on placeholder text alone. Next lesson: checkboxes, dropdowns, and buttons.

```quiz
title: Quick check
pass: 70
? Which tag holds all the fields of a form?
- <input>
+ <form>
- <label>
- <fieldset>

? A label is connected to its input when…
- the label comes after the input
+ the label's for matches the input's id exactly
- the label and input have the same type
- the input has a placeholder

? Which input type hides the characters you type?
- type="text"
- type="hidden"
+ type="password"
- type="secret"

? Why shouldn't placeholder text replace a label?
- Placeholders are too big
- Placeholders only work in Chrome
+ It disappears when you start typing, and screen readers may not read it
- Labels are only for passwords
```
