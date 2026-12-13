HUGO ?= hugo
BASE_URL ?= /
TITLE ?= new-post

.PHONY: build serve new-post

build:
	$(HUGO) --panicOnWarning --cleanDestinationDir --baseURL "$(BASE_URL)"

serve:
	$(HUGO) server --buildDrafts --renderToMemory --disableFastRender

new-post:
	$(HUGO) new content/posts/$(TITLE).md
