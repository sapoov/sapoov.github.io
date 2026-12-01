# Portfolio

Use Hugo 0.146.0 or newer. To preview the site, run `hugo server` from the project root, where `hugo.toml` lives, and open the URL Hugo prints. If your terminal is in `layouts/`, run `hugo server --source ..` to point Hugo at the project root.

Create a post with `hugo new content posts/my-post.md`. Edit the `title` and `date` in the Markdown file under `content/posts/`. Hugo renders the post and lists it newest first at `/posts/`.

Run `hugo --baseURL https://example.com/` with your published site URL, then deploy the generated `public/` directory.

For GitHub Pages, select **GitHub Actions** under the repository's **Settings → Pages → Build and deployment → Source**. Commit the site source and the workflow in `.github/workflows/hugo.yml`, then push to `main`. The workflow builds and deploys the site using the Pages URL.
