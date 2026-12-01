async function showPost() {
    const links = Array.from(document.querySelectorAll("[data-post]"));
    const slug = new URLSearchParams(window.location.search).get("post");
    const link = links.find((entry) => entry.dataset.post === slug);

    if (slug === null) {
        if (window.location.protocol !== "file:") {
            for (const entry of links) {
                const query = new URLSearchParams({ post: entry.dataset.post });
                entry.href = `?${query}`;
            }
        }
        return;
    }

    const content = document.querySelector("#post-content");
    document.querySelector("#post-list").hidden = true;
    document.querySelector("#post").hidden = false;

    if (!link) {
        content.textContent = "Post not found.";
        return;
    }

    document.title = `${link.textContent} · sal p`;
    const source = document.querySelector("#post-source");
    source.href = link.href;
    source.hidden = false;
    content.textContent = "Loading post…";

    try {
        const response = await fetch(source.href);
        if (!response.ok) {
            throw new Error(`Could not fetch post (${response.status}).`);
        }

        const markdown = (await response.text()).replace(/^\uFEFF?---\r?\n[\s\S]*?\r?\n---[ \t]*(?:\r?\n|$)/, "");
        const { default: MarkdownIt } = await import(
            "https://cdn.jsdelivr.net/npm/markdown-it@14.3.3/+esm"
        );
        content.innerHTML = new MarkdownIt({ html: false }).render(markdown);
    } catch {
        content.textContent = "Could not display this post. You can open the Markdown source below.";
    }
}

showPost();
