# Calculator Pro

A responsive scientific calculator built with vanilla HTML, CSS and JavaScript.

## Features

- Arithmetic: addition, subtraction, multiplication and division
- Scientific functions: sine, cosine, tangent (degrees), logarithms, natural log and square root
- Constants: pi, Euler's number and previous answer
- Powers, factorial and percentage
- Keyboard input, backspace and clear
- Recent calculation history
- Dark and light themes
- Responsive layout and accessible button labels

## Run locally

1. Clone or download this repository.
2. Open `index.html` in a modern browser.
3. No dependencies, build tools or installation required.

## Safety and calculation engine

Expressions are evaluated by a small recursive-descent parser. The app does not use JavaScript `eval()` or the `Function` constructor.

Trigonometric functions use degrees. Factorial accepts integers from 0 to 170.

## Files

- `index.html` — accessible calculator structure
- `style.css` — responsive layout, themes and visual styling
- `script.js` — calculator controls, parser and history

## License

No license has been specified yet.