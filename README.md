# Portfolio

Install Hugo 0.171.0 or newer and Make. Run commands from the project root.

Create a file such as `content/posts/my-post.md`. Its filename sets the URL, and its date controls where it appears in the newest-first list at `/posts/`. Use a timestamp to order posts published on the same day.

```markdown
---
title: My post
date: 2026-12-01T12:00:00-06:00
---

Write your post here.

{{< sidenote 1 >}}An optional margin note.{{< /sidenote >}}
```

The homepage lists the three newest posts without the `featured` tag under Recent Writing. To move a post to Featured, add the following to its front matter. Set `description` to a short preview for either section.

```yaml
tags:
  - featured
```

- Run `make serve` to preview the site, including draft posts. Hugo reloads the preview when you save a Markdown file.
- Run `make build BASE_URL=https://example.com/` to build published posts into `public/`. Set `draft: false` when a post is ready to publish.

For GitHub Pages, select **GitHub Actions** under **Settings → Pages → Build and deployment → Source**. When you push to `main`, the workflow installs Hugo and runs `make build` with the Pages URL.
