# Multilingual Translation Web Application

A clean, responsive translation app built to match the assignment requirements in `assignment.pdf`.

## Assignment Requirements Covered

- Translation-style interface matching the provided design direction
- Default translation on page load: **"Hello, how are you"** from **English to French**
- User text input with a **500 character** maximum
- **Translate** button
- Source language selection including:
  - Detect Language
  - English
  - French
- Target language selection
- **Swap language** button
- **Text-to-Speech** for input and output
- **Copy** input and translated text
- API integration with **MyMemory Translation API**

## Bonus Features Included

- Debounced real-time translation
- Loading state while translating
- Error handling
- Responsive mobile layout
- Dark mode toggle

## Files

- `index.html` – page structure
- `style.css` – styling and responsive layout
- `script.js` – translation logic, speech, copy, theme, debounce

## How to Run

1. Extract the project files.
2. Open the folder.
3. Double-click `index.html` or open it in a browser.

## API Note

The assignment shows a `POST` example, but this implementation uses a URL-based `GET` request to the same MyMemory endpoint for better browser compatibility:

`https://api.mymemory.translated.net/get`

## Suggested Submission Items

- GitHub repository link
- README
- Screenshots showing:
  - default translation on load
  - custom translation
  - language swap
  - copy feature
  - listen feature
  - mobile view

## Author

Taizya Nakapende

