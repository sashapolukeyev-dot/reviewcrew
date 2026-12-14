// Review Crew brand settings. Used only to rebuild styles.css.
// To rebuild: npx tailwindcss@3 -i input.css -o styles.css --minify
module.exports = {
  // Hover styles only on mouse/trackpad, so taps on phones don't leave things stuck "hovered"
  future: { hoverOnlyWhenSupported: true },
  content: ['./*.html', './main.js'],
  theme: {
    extend: {
      colors: {
        navy:    '#1E2B3A', // main text, dark sections
        navy2:   '#2A3A4D', // surfaces on dark sections
        amber:   '#F2A93B', // hard-hat amber: buttons, highlights
        amberdk: '#9A600A', // amber text on light backgrounds
        cream:   '#FBF6EC', // page background
        sand:    '#F1E7D3', // soft blocks
        line:    '#E4D9C4', // borders
        sage:    '#3F6B4E', // checkmarks, "done"
        stone:   '#4F5966', // secondary text
        brick:   '#B4432F'  // "needs attention"
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        sans: ['"Public Sans"', 'system-ui', 'sans-serif']
      }
    }
  }
}
