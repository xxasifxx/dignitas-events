# Building dignitas-events publication routes

Use Python 3.12 and the site's usual Node dependencies. Extract the private **dignitas-events-publication.zip** at the repository root. The resulting `publication.local/` contains this site's baseline records, manuscript packs, block renderer, and images.

Run `npm run build:publication -- /absolute/path/to/new-build`. The output contains the host application and its generated routes under `/generated/`. For linked builds, set `PUBLICATION_DIGNITAS_ORIGIN`, `PUBLICATION_EVENTS_ORIGIN`, and `PUBLICATION_STUDIO_ORIGIN` to the corresponding review origins. An unset origin leaves that cross-site reference as text.

To add a manuscript, place its `record.json`, `manuscript.md`, `sources.json`, and `links.tsv` together in a new directory under `publication.local/source/bulk-packs/`. Follow an existing pack for the expected structure. The native compiler validates the composition, evidence, brief fields and related routes before rendering. A build accepts only this site's records. Register new destinations in sibling sites' private `link-targets.json` files when linking across sites.

For local review with the handoff API, install the Python `jsonschema` package and run `python3 publication.local/server.py 4522 /absolute/path/to/new-build` with a free port. The server binds to loopback.
