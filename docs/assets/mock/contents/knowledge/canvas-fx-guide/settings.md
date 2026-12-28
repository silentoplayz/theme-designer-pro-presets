# Settings that become sliders

The designer reads the constants at the top of a script:

    const SPEED = 16;           // rise speed in px per second (2-80)
    const FOLLOW_THEME = true;  // take the colors from the theme
    const COLOR_A = '#7aa2ff';  // first color

A number with a range becomes a slider, true and false a switch, a hex color a color picker. Its name becomes the label, and the comment the hint.

CENTER_CALM is special. While the valve Calm Chat Column is off, it counts as 0, so write it as a plain number on a line of its own.
