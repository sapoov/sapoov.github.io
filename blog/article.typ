#let paper = rgb("#faf4ed")
#let ink = rgb("#111111")
#let muted = rgb("#6e6a86")
#let hair = rgb("#c9c2bb")

#let text-width = 128mm
#let left-margin = 24mm
#let note-width = 67mm
#let note-gap = 6mm
#let right-margin = note-gap + note-width + 10mm

#let hairline() = context if target() == "html" {
  html.elem("hr")
} else {
  line(length: 100%, stroke: 0.4pt + hair)
}

/// A continuous article with a wide outer margin for numbered sidenotes.
#let article(
  title: "",
  date: none,
  time: none,
  author: "",
  subtitle: none,
  description: "",
  aliases: (),
  legacy-sources: (),
  body,
) = {
  [#metadata((
    title: title,
    date: date,
    time: time,
    author: author,
    subtitle: subtitle,
    description: description,
    aliases: aliases,
    legacy_sources: legacy-sources,
  )) <post>]

  set document(title: title, author: author)

  context if target() == "html" {
    body
  } else {
    set page(
      width: left-margin + text-width + right-margin,
      height: 297mm,
      fill: paper,
      margin: (left: left-margin, right: right-margin, top: 24mm, bottom: 23mm),
      footer: context {
        set text(size: 9pt, fill: muted)
        smallcaps(title)
        h(1fr)
        counter(page).display()
      },
    )
    set text(font: ("ETBookOT", "Libertinus Serif"), size: 11pt, fill: ink)
    set par(leading: 0.62em, justify: false)
    set raw(theme: none)
    show raw: set text(font: "DejaVu Sans Mono", size: 0.85em)
    show heading: set text(style: "italic", weight: "regular")

    block(text(size: 28pt, style: "italic", title))
    if subtitle != none {
      block(text(size: 13pt, fill: muted, subtitle))
    }
    if author != "" or date != none or time != none {
      block(text(size: 9pt, fill: muted, (author, date).filter(
        item => item != none and item != "",
      ).join(" · ")))
    }
    hairline()
    body
  }
}

#let sidenote(number, body) = {
  let note = [#super(str(number)) #body]
  context if target() == "html" {
    html.elem("aside", attrs: (class: "sidenote"), note)
  } else {
    place(right, dx: note-gap + note-width, block(width: note-width, text(size: 9pt, fill: muted, note)))
  }
}

