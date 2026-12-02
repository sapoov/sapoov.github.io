HUGO ?= hugo
TYPST ?= typst
PYTHON ?= python3
BASE_URL ?= /

.PHONY: build posts serve

build: posts
	$(HUGO) --panicOnWarning --cleanDestinationDir --baseURL "$(BASE_URL)"

posts:
	$(PYTHON) scripts/build_posts.py --typst "$(TYPST)"

serve: posts
	$(HUGO) server --renderToMemory --disableFastRender
