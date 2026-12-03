---
title: Images
duration_min: 60
---
Pictures make pages come alive. Today you'll learn how to add images correctly — including a step every beginner forgets.

### 🎯 Learning Objectives

- Insert images using the \<img> tag
- Explain why alt text is required, not optional
- Size images properly using width and height
- Add captions with \<figure> and \<figcaption>

<!-- block -->

## 1. The \<img> Tag

Images use the self-closing `<img>` tag. It needs a `src` (source) attribute pointing to the image file — either a file in your own project or a full web address.

**image.html**

```html
<img src="images/mountain.jpg" alt="Snow-capped mountain at sunrise">
```

<!-- block -->

## 2. Alt Text: Not Optional

The `alt` attribute describes the image in words. It does two important jobs:

- Screen readers read it aloud, so blind or low-vision visitors know what the image shows
- If the image fails to load (a typo in the file name, a slow connection), the browser shows the alt text instead — so nobody sees a broken, meaningless icon

> **⚠️ Write Real Descriptions**
>
> Avoid vague alt text like `alt="image"` or `alt="pic1"`. Describe what's actually shown: `alt="A golden retriever catching a frisbee in a park"`. If an image is purely decorative and adds no information, use an empty `alt=""` — never omit the attribute entirely.

<!-- block -->

## 3. Sizing Images

You can control the display size with `width` and `height` attributes (in pixels). Always set both, and keep them in the same ratio as the original image, or your picture will look stretched or squashed.

**sized-image.html**

```html
<img src="images/mountain.jpg" alt="Snow-capped mountain at sunrise" width="400" height="267">
```

![What sized-image.html looks like in the browser](/lessons/junior-web-creator/lesson-07-preview-1.png)

> **💡 Why Set a Size at All?**
>
> Setting width and height reserves the correct space for the image before it fully loads, so the rest of the page doesn't "jump around" while images are downloading. This is a real technique professional sites use.

<!-- block -->

## 4. Captions with \<figure> and \<figcaption>

When an image needs a visible caption, wrap it in a `<figure>` element with a `<figcaption>` inside. This groups the image and its caption together as one meaningful unit.

**figure.html**

```html
<figure>
  <img src="images/mountain.jpg" alt="Snow-capped mountain at sunrise" width="400" height="267">
  <figcaption>Mount Kenya at sunrise, taken during our summer trip.</figcaption>
</figure>
```

<!-- block -->

## 📚 Key Vocabulary

| Word | What it means |
|---|---|
| **src** | The attribute pointing to an image file's location |
| **alt text** | A written description of an image for accessibility and fallback |
| **Aspect ratio** | The proportion between an image's width and height |
| **figure / figcaption** | Elements that group an image with its visible caption |

<!-- block -->

## 🚀 Challenge

Add an image to `about-me.html` — a photo of yourself, a pet, or something you like — wrapped in a \<figure> with a \<figcaption>. Write thoughtful alt text, and set a sensible width and height.

<!-- block -->

> **✅ Recap**
>
> The \<img> tag needs src and a meaningful alt attribute. Set width/height in the correct ratio to prevent page jumping. Use \<figure> and \<figcaption> when an image needs a visible caption. Next lesson: displaying data in tables.

```quiz
title: Quick check
pass: 70
? Which attribute tells the <img> tag which picture to show?
+ src
- href
- alt
- pic

? Why is alt text important?
- It makes the picture bigger
+ Screen readers read it aloud, and it shows if the picture doesn't load
- It changes the picture's colours
- It is only needed for photos of people

? A picture is only decoration and adds no information. What alt should it have?
- alt="image"
- No alt attribute at all
+ An empty alt=""
- alt="decoration decoration"

? Which tags group a picture with a visible caption?
- <div> and <span>
+ <figure> and <figcaption>
- <img> and <caption>
- <header> and <footer>
```
