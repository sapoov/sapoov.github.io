# Portfolio

Install Hugo 0.171.0 or newer, Typst 0.15.1 or newer, Python 3, and Make. Run commands from the project root.

Create a file such as `typst/posts/my-post.typ`. Its filename sets the URL, and its date controls where it appears in the newest-first list at `/posts/`.

```typst
#import "../article.typ": article, sidenote

#show: article.with(title: "My post", date: "2026-12-01")

Write your post here.

#sidenote(1)[An optional margin note.]
```

- Run `make serve` to compile the posts and start Hugo's preview server. After editing a Typst file, run `make posts` in a second terminal to refresh the preview.
- Run `make build BASE_URL=https://example.com/` to build into `public/`. The Typst-to-HTML step writes intermediate files under `.build/`.
- Run `typst compile --root typst typst/posts/my-post.typ /tmp/my-post.pdf` to render a paged article.

For GitHub Pages, select **GitHub Actions** under **Settings → Pages → Build and deployment → Source**. When you push to `main`, the workflow installs Hugo and Typst and runs `make build` with the Pages URL.
