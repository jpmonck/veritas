# Veritas ex omnia

Open source, for the glory of God.

Veritas is a biblical reader, lexicon, and study tool. Anyone may use it, change it, and share it, so that Christ is known and the Church is built up. A church, a seminary, a developer, or a person reading at the kitchen table is welcome to run it.

The live app is at [veritasapp.au](https://www.veritasapp.au). The source is this repository.

## License

The code is [MIT](./LICENSE). You do not need to ask before you use it, change it, or ship it.

Two things stay under their own terms:

- English Bible translations loaded through a publisher API, including the ESV, belong to their publishers. An API key lets your own install display the text. It does not let you republish that text.
- Lexicons and datasets that are still under copyright stay under that copyright. Public-domain sources, including the Clementine Vulgate, may be included here.
- Greek New Testament token and gloss data comes from STEPBible TAGNT (CC BY 4.0), [STEPBible-Data](https://github.com/STEPBible/STEPBible-Data).
- Greek Old Testament quotations in the Corpus stage follow Swete's Septuagint (public domain; the lessons cite the 1909 printing), using the CC BY-NC-SA 4.0 transcription at [LXX-Swete](https://github.com/sleeptillseven/LXX-Swete). It is fetched for the fidelity gate, not redistributed here.

## Run it

```bash
npm install
npm run dev
```

Copy the variables you need into `.env.local`. The full list is in [docs/guides/ENVIRONMENT_VARIABLES.md](./docs/guides/ENVIRONMENT_VARIABLES.md), and the local setup notes are in [docs/setup/LOCAL_DEVELOPMENT_SETUP.md](./docs/setup/LOCAL_DEVELOPMENT_SETUP.md).

## Contribute

Read [CONTRIBUTING.md](./CONTRIBUTING.md). Open a pull request. Small fixes are welcome.

## Documentation

The working notes live in [`docs/`](./docs/README.md). They are the history of how the app was built. The license and this README govern how the project may be used.
