\version "2.24.0"

\header {
  title = "Mary Had a Little Lamb"
}

melody = \relative c' {
  \time 4/4
  \key c \major

  e4 d c d |
  e4 e e2 |
  d4 d d2 |
  e4 g g2 |

  e4 d c d |
  e4 e e4 e |
  d4 d e d |
  c1 |
}

\score {
  \new Staff \melody
  \layout { }
}
