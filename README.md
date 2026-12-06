# Nethereum · Frames and leanSPHINCS

**Your Nethereum flow. A different signer.**

A working, notebook-style tutorial for creating a leanSPHINCS account, getting faucet ETH, sending native frame transactions and interacting with contracts on Daisugi. This repository hosts the published Avalonia WebAssembly application; the desktop application uses the same views, signer and Nethereum services.

**[Open the live demo](https://nethereum.github.io/FramesSphincsDemo/)** · [Nethereum](https://github.com/Nethereum/Nethereum)

## Preview

Start with an account and its matching devnet faucet. Each numbered cell pairs a short explanation with selectable C# code, a run action and nearby output.

![Account-first notebook with devnet selection, Nethereum code and faucet details](docs/images/account-and-faucet.jpg)

## Walkthrough

| Lesson | What you can do |
| --- | --- |
| **01 · Account and faucet** | Check Daisugi, create or restore a local key, predict the account address, save an encrypted backup, request test ETH and refresh the balance. |
| **02 · Transactions** | Keep the familiar account → Web3 → receipt flow. Prepare and review a transfer, then inspect the DEFAULT, VERIFY and SENDER instructions underneath. |
| **03 · Contracts** | Inspect a confirmed public transaction, deploy a counter and call it twice, review and submit inline, then read the counter or an ERC-20 contract. |
| **04 · Nethereum API** | See where the new signer plugs into FrameAccount and how normal contract services, ABI encoding and receipts remain familiar. |
| **05 · Inside SPHINCS** | Follow a toy hash chain, generate a separate learning key, reproduce an official known answer and step through actual public verifier values. Tamper with the inputs and inspect the rejection. |

The run buttons execute compiled sample actions. This is a guided tutorial, rather than an editable C# kernel.

### Get started

1. Open **Account and faucet** and run the devnet check. Daisugi is the supported, checked deployment.
2. Create a network account, or restore an existing backup. Save a new account's encrypted backup before funding it.
3. Copy the **20-byte account address** to the linked Daisugi faucet. The 32-byte public key is a different value. Refresh the balance after receiving test ETH.
4. Continue to **Transactions** or **Contracts**. Preparation signs locally; the separate submit button broadcasts only the reviewed transaction.

You can explore without funding an account: load the confirmed public example in **Contracts**, or run the learning exercises in **Inside SPHINCS**. The public transaction record is checked locally; reading current contract state makes an explicit RPC request.

## The familiar Nethereum flow

The signature scheme is selected at the account boundary. After setup, your application still uses Web3 and generated contract services.

```csharp
var signer = new LeanSphincsExternalSigner(key);
var account = new FrameAccount(predictedAddress, signer, chainId);
var web3 = new Web3(account, rpcUrl);

var token = web3.Eth.ERC20.GetContractService(tokenAddress);
var balance = await token.BalanceOfQueryAsync(account.Address);
```

First-use deployment needs the factory and deployment data shown in the transaction lesson. The network must support native frame transactions, and the account contract must accept this signature format. The notebook reuses Nethereum's existing transaction, signing, ABI, frame-builder and contract-service implementations.

### Contracts, with the review kept inline

The counter example deploys a contract and calls it twice in one signed transaction. Its review shows each frame's mode, purpose, target, flags and gas limits. Confirmed public examples cannot be submitted again.

![Inline contract transaction review with decoded VERIFY, DEFAULT and SENDER frames](docs/images/contract-frames.jpg)

### See the internals, one step at a time

The highlighted component follows actual events from the managed verifier: message positions, FORS commitments, WOTS chains and recovered tree roots. The public key is 32 bytes and a signature is 7,740 bytes. Learning keys are separate from funded network keys.

![SPHINCS verifier walkthrough highlighting the recovered FORS commitment and its actual public value](docs/images/sphincs-internals.jpg)

## Keys, recovery and experimental status

Key generation, signing, verification and backup encryption run locally in WebAssembly. Private seeds and mnemonics are not sent to the hosting server or RPC. Save the encrypted backup and keep its password separately before closing or reloading the app.

The public transaction journal uses this browser origin's local storage and Web Locks. **Resume pending receipt** checks a retained transaction after an interruption. Clearing site data removes that journal; keep key backups separately. Moving the demo to a different hostname creates a different browser storage origin.

This is experimental devnet software using unaudited contracts. Use disposable devnet keys and test ETH. ERC-20 reads, counter deployment and batching are demonstrated; token writes and EIP-7702 remain later lessons. A funded transaction submitted from the browser is still a separate end-to-end validation gate.

## Run locally

This repository contains the already published static files. For example, with Python installed:

```sh
python -m http.server 5187 --bind 127.0.0.1
```

Open http://127.0.0.1:5187/ rather than opening index.html directly. Current browsers with WebAssembly and Web Locks support are required for the full transaction flow. HTTPS is used on Pages; localhost works for local development.

## GitHub Pages

The current Pages source is **main / repository root**. Keep the empty **.nojekyll** file alongside index.html: it disables Jekyll processing so that the **_framework** directory is published. Without it, the HTML may load while the WebAssembly runtime returns 404.

All entry-point imports use relative paths, so the application can live beneath /FramesSphincsDemo/. When updating the release, copy the full published wwwroot output, including _framework and .nojekyll. Preserve this README and docs/images; do not copy private key files or local transaction journals into the hosting repository.

The shared source projects are developed in the Nethereum repository:

- src/demos/Nethereum.LeanSphincs.Demo — shared Avalonia views and sample actions.
- src/demos/Nethereum.LeanSphincs.Demo.Browser — thin WebAssembly host.
- src/demos/Nethereum.LeanSphincs.Demo.Desktop — thin desktop host.

Build the browser release there with:

```sh
dotnet publish src/demos/Nethereum.LeanSphincs.Demo.Browser -c Release
```

Publish output: src/demos/Nethereum.LeanSphincs.Demo.Browser/bin/Release/net10.0-browser/publish/wwwroot.

## License

[MIT](LICENSE). The application uses Nethereum, Avalonia and other dependencies with their respective licenses.
