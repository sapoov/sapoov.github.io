---
title: "Exploring Digital Notation & Engraving"
date: 2026-12-16T18:52:25-06:00
tags:
    - music
    - notation
draft: true
---

What I need from a music notation application are the following:

- Simple Input (notes, layout, etc.)
- Clean Output
- Midi Export

With such an application, my use is typically limited to guitar and piano notation 
with possibility for multiple players.

In my search for a notation app to fit this bill, I have tried larger applications
such as *MuseScore*, *Dorico*, *Sibelius*. I have also experimented with *LilyPond*,
which is a text-to-notation program. I would like to expand on *LilyPond* a bit further.

### What LilyPond Does Well

*LilyPond* excels at producing polished, consistent sheet music. It handles much
of the engraving automatically (staff spacing, note spacing, etc). The score 
can look clean without extensive manual adjustment. When the layout needs change, 
its markup language is good about precise control.

Since a score is stored as plain text, it is easy to version control or generate 
with scripts. *LilyPond* can also create MIDI output from the score, which is useful 
for a basic playback or export workflow, though it is not a full-featured MIDI 
sequencer.

A melody can be defined like so:

```lp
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
```

and exported to the following:

{{< pdf src="assets/posts/notation-graphics/example.pdf" title="LilyPond example score" >}}

Note that *LilyPond* can look vastly different using stylesheets.

The text-based format of inputting notes can be easier for some than others. The
learning curve of the program for creating a more complex score could be a deal-breaker.

### How does engraving work anyway?

I was curious about what it took to build an engraving application, and as it turns out,
quite a bit.

- Note selection
- Note placement
- All kinds of layout magic

Looking into the notes themselves, *MuseScore* uses a custom font that is "SMuFL-compliant"
to display musical symbols.

SMuFL (Standard Music Font Layout) compliency allows font creators map the numerous symbols
required in music to a format-independant font.

This led to another question,

### Can I use an SMuFL-compliant font to manually engrave?

Yes, sort of.

The following is a simple SwiftUI implementation for note input using the Leland font:

{{< themed-image light="assets/posts/notation-graphics/notations-light.png" dark="assets/posts/notation-graphics/notations-dark.png" alt="Musical notation entered in a Swift prototype using the Leland font" >}}

source: [github](https://github.com/sapoov/notations-swift-notation-example.git)

This is remarkably simple and does not include accidentals, voices, or chords. However, it is a proof
of concept in custom notation software.

In a future post, I will expand further on this topic.
