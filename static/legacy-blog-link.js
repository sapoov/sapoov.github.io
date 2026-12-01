const oldPost = new URLSearchParams(window.location.search).get("post");

if (oldPost !== null) {
    const post = Array.from(document.querySelectorAll("[data-post]"))
        .find((link) => link.dataset.post === oldPost);

    if (post) {
        window.location.replace(post.href);
    }
}
