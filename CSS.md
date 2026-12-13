# Custom CSS

The custom CSS allows you to change UI appearance and board & piece graphics. You need to have basic knowledge on CSS in order to use this feature.

### UI Appearance

An example CSS on changing the UI to dark theme:

```css
/* For more details on element styles, please refer to index_head.html which contains full UI appearance CSS */
:root {
  color-scheme: dark;
  --bg: #15171b;
  --surface: #1e2126;
  --surface2: #262a30;
  --border: #2d3138;
  --border2: #3a3f47;
  --text: #ecebe6;
  --muted: #9c9a92;
  --faint: #6b6a64;
  --accent: #4fb6c1;
  --accent-hover: #63c4ce;
  --accent-ink: #0f1c1e;
  --accent-soft: #1d3336;
  --accent-soft2: #26474b;
  --good: #5fb573;
  --bad: #e06a52;
  --warn: #d9a03a;
  --shadow: 0 1px 2px rgba(0, 0, 0, 0.4), 0 8px 24px rgba(0, 0, 0, 0.35);
}
```

### Board Graphics

An example to change board graphics:

```css
/* Change the board image */
cg-board {
    background-image: url('https://example.com/path/to/image.png') !important;
}

/* If you want to provide graphics with different board sizes (width and height), use this syntax */
/* 4x8 board (width 4 height 8 board) */
.board4x8 cg-board {
    background-image: url('path/to/image4x8.jpeg') !important;
}

/* 8x4 board (width 8 height 4 board) */
.board8x4 cg-board {
    background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' version='1.1' width='80px' height='80px'><text font-size='30' x='50%' y='50%' fill='white' class='white' text-anchor='middle' dominant-baseline='central'>O</text></svg>") !important;
}

/* If you want to use different board images for different perspective */
/* First mover's (White's) perspective board */
.orientation-white cg-board {
    background-image: url('board1.avif') !important;
}

/* Second mover's (Black's) perspective 2x4 board */
.board2x4 .orientation-black cg-board {
    background-image: url('board2_2x4.webp') !important;
}
```

### Piece Graphics

An example to change piece graphics:

```css
/* Change second mover's (Black's) piece represented by character "b" */
piece.b-piece.black {
    background-image: url("bB.png") !important;
}

/* Change first mover's (White's) piece represented by character "a", from first mover's perspective */
.orientation-white piece.a-piece.white {
    background-image: url("wA1.png") !important;
}

/* Change both side's piece represented by character "d", on 9x10 board */
.board2x4 piece.d-piece {
    background-image: url("D.png") !important;
}

/* Change second mover's (Black's) piece represented by character "k", from second mover's perspective, on 3x3 board */
.board3x3 .orientation-black piece.k-piece.black {
    background-image: url("bK2_3x3.jpg") !important;
}

/* Change wall square appearance */
piece._-piece {
    background-image: url("barrier.svg") !important;
}
```

