HUGO ?= hugo
BLOG_SRC ?= blog
PYTHON ?= python3
BASE_URL ?= /

.PHONY: build posts serve

build: posts
	$(HUGO) --panicOnWarning --cleanDestinationDir --baseURL "$(BASE_URL)"

posts:
	$(PYTHON) scripts/build_posts.py --typst "$(BLOG_SRC)"

serve: posts
	$(HUGO) server --renderToMemory --disableFastRender
