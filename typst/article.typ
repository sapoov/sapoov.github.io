#let paper = rgb("#faf4ed")
#let ink = rgb("#111111")
#let muted = rgb("#6e6a86")
#let hair = rgb("#c9c2bb")

#let hairline() = context if target() == "html" {
  html.elem("hr")
} else {
  line(length: 100%, stroke: 0.4pt + hair)
}

/// A continuous article with a wide outer margin for numbered sidenotes.
#let article(
  title: "",
  date: none,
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
      paper: "a4",
      fill: paper,
      margin: (left: 24mm, right: 63mm, top: 24mm, bottom: 23mm),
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
    if author != "" or date != none {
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
    place(right, dx: 53mm, block(width: 47mm, text(size: 9pt, fill: muted, note)))
  }
}

