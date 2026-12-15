# Nethereum · Hegotá frame notebook

A responsive, interactive tutorial for Hegotá devnet‑0. Create a disposable account, get test ETH from the faucet, inspect a frame transaction, and explore contracts and same-address migration. Each lesson pairs a Nethereum example with a runnable action.

[GitHub Pages](https://nethereum.github.io/FramesSphincsDemo/) · [Nethereum source](https://github.com/Nethereum/Nethereum)

![Hegotá frame notebook with lesson navigation, network details and account setup](docs/images/hegota-notebook.png)

## Walkthrough

| Lesson | Try it |
| --- | --- |
| Account and faucet | Create a browser account, save an encrypted backup, and check its funding. |
| Frame transactions | Inspect an unsigned local example, then prepare a signed call and review it before sending. |
| Contracts | Read the registration fee and deploy or increment a counter using the same account. |
| Account migration | Inspect both receipts from a finalized public example of migration to LeanSPHINCS at the original address. |
| Inside LeanSPHINCS | Follow the proof verification steps, flip a signature bit, and run six pinned release vectors. |

The offline lessons make zero RPC requests. Live reads, signing preparation, and transaction submission each require an explicit action. Private keys and encrypted backup creation stay in the browser.

## Run locally

```sh
node serve.mjs .
```

Open [localhost on port 5199](http://127.0.0.1:5199/). The bundled relay uses the official ethPandaOps RPC for Hegotá devnet‑0, chain ID `705632405`. The official URL also works directly with Nethereum clients. [Official RPC](https://rpc.hegota-devnet-0.ethpandaops.io/)

## GitHub Pages

The publishing source is `main` at the repository root. Keep `.nojekyll`, `browser/`, and the notebook's static files together. The offline lessons work on Pages as published.

The custom domain is `framesexample.nethereum.com`. Register it in the repository's Pages settings and set its DNS CNAME to `nethereum.github.io`. Wait for HTTPS to become available before using the custom address. [GitHub Pages custom-domain setup](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site#configuring-a-subdomain)

To enable the live browser cells by default, set the `hegota-rpc` meta tag in `index.html` to the public HTTPS relay URL. The official RPC currently omits browser CORS headers.

To host the relay, set `HEGOTA_BROWSER_ORIGIN` to `https://framesexample.nethereum.com` and run `node serve.mjs .` on a host with HTTPS termination. Use `https://nethereum.github.io` as the allowed origin while the notebook uses its GitHub Pages address. Proxy `/rpc` to `http://127.0.0.1:5199/rpc` with upstream `Host: 127.0.0.1:5199`. If a reverse proxy serves both the notebook and the relay on the custom hostname, use `/rpc` as the meta tag value.

Build updates from the Nethereum source with `dotnet publish src/demos/Nethereum.LeanSphincs.Demo.Web -c Release`. Copy the published browser assets and notebook files, then reapply the Pages relay URL if one is configured.

[MIT license](LICENSE)
