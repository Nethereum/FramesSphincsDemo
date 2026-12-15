import { createWorker } from './browser/Nethereum.LeanSphincs.Demo.Web.worker-client.mjs';

const messageInput = document.querySelector('#learning-message');
const rpcUrl = document.querySelector('#rpc-url');
const accountAddress = document.querySelector('#account-address');
const backupPassword = document.querySelector('#backup-password');
const backupFile = document.querySelector('#restore-backup');
const accountResult = document.querySelector('#account-result');
const connectionResult = document.querySelector('#connection-result');
const balanceResult = document.querySelector('#balance-result');
const transferResult = document.querySelector('#transfer-result');
const batchResult = document.querySelector('#batch-result');
const proofResult = document.querySelector('#proof-result');
const tamperButton = document.querySelector('#tamper-proof');
const counterButton = document.querySelector('#read-counter');
const counterResult = document.querySelector('#counter-result');
const registrationFeeButton = document.querySelector('#read-registration-fee');
const registrationResult = document.querySelector('#registration-result');
const buttons = Array.from(document.querySelectorAll('button'));
const frameLessons = Array.from(document.querySelectorAll('[data-frame-lesson]'), cell => ({
    prepareButtons: Array.from(cell.querySelectorAll('[data-prepare-frame]')),
    sendButton: cell.querySelector('[data-send-frame]'),
    receiptButton: cell.querySelector('[data-check-receipt]'),
    receiptHash: cell.querySelector('[data-receipt-hash]'),
    frameResult: cell.querySelector('[data-frame-result]'),
    sendResult: cell.querySelector('[data-send-result]'),
    receiptResult: cell.querySelector('[data-receipt-result]'),
    draft: undefined
}));

let worker;
let learningSignature;
let tutorialAddress;

const configuredRpc = document.querySelector('meta[name="hegota-rpc"]').content.trim();
rpcUrl.value = configuredRpc
    ? new URL(configuredRpc, location.href).href
    : document.querySelector('#official-rpc').href;
document.querySelector('#rpc-help').hidden = Boolean(configuredRpc);

const linkedReceipt = new URLSearchParams(location.search).get('receipt');
if (linkedReceipt && /^0x[0-9a-f]{64}$/i.test(linkedReceipt)) {
    document.querySelector('#receipt-hash').value = linkedReceipt;
}

rpcUrl.addEventListener('input', () => { connectionResult.hidden = true; });

function toHex(bytes) {
    return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}

function renderRows(result, lines) {
    const list = document.createElement('dl');
    for (const row of lines.split(/\r?\n/)) {
        const [label, ...values] = row.split('\t');
        const term = document.createElement('dt');
        term.textContent = label;
        const description = document.createElement('dd');
        description.textContent = values.join('\t');
        list.append(term, description);
    }
    result.replaceChildren(list);
}

function bind(id, result, action) {
    document.querySelector(id).addEventListener('click', async () => {
        buttons.forEach(button => { button.disabled = true; });
        result.hidden = false;
        result.textContent = 'Running in your browser…';
        try {
            worker ??= await createWorker();
            renderRows(result, await action(worker));
        } catch (error) {
            result.textContent = error instanceof Error ? error.message : String(error);
        } finally {
            buttons.forEach(button => { button.disabled = false; });
            tamperButton.disabled = !learningSignature;
            counterButton.disabled = !tutorialAddress;
            for (const lesson of frameLessons) {
                lesson.prepareButtons.forEach(button => { button.disabled = !tutorialAddress; });
                lesson.sendButton.disabled = !lesson.draft || lesson.draft.accepted;
            }
        }
    });
}

bind('#inspect-transfer', transferResult, worker => worker.inspectLocalTransfer(false));
bind('#inspect-batch', batchResult, worker => worker.inspectLocalTransfer(true));
bind('#check-connection', connectionResult, worker => worker.checkConnection(rpcUrl.value.trim()));
bind('#read-balance', balanceResult, worker => worker.readBalance(rpcUrl.value.trim(), accountAddress.value.trim()));
bind('#read-registration-fee', registrationResult, worker =>
    worker.readRegistrationFee(rpcUrl.value.trim(), registrationFeeButton.dataset.contract));
bind('#read-counter', counterResult, worker => worker.readCounter(rpcUrl.value.trim()));

async function readReceipt(worker, hash) {
    if (!/^0x[0-9a-f]{64}$/i.test(hash)) throw new Error('Enter a 32-byte transaction hash.');
    const result = await worker.readDevnetReceipt(rpcUrl.value.trim(), hash);
    return `Transaction hash\t${hash}\n${result}`;
}

for (const button of document.querySelectorAll('[data-example-receipt]')) {
    const result = document.getElementById(button.getAttribute('aria-controls'));
    bind(`#${button.id}`, result, worker => readReceipt(worker, button.dataset.exampleReceipt));
}

function useAccount(address) {
    tutorialAddress = address;
    accountAddress.value = address;
    balanceResult.hidden = true;
    counterResult.hidden = true;
    for (const lesson of frameLessons) {
        lesson.draft = undefined;
        for (const result of [lesson.frameResult, lesson.sendResult, lesson.receiptResult]) result.hidden = true;
    }
}

function downloadBackup(address, json) {
    const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `hegota-${address}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

bind('#create-account', accountResult, async worker => {
    const password = backupPassword.value;
    backupPassword.value = '';
    const [address, backup] = (await worker.createAccount(password)).split('\n');
    useAccount(address);
    downloadBackup(address, backup);
    return `Tutorial address\t${address}\nNext step\tSave the encrypted backup, then paste this address into the faucet.`;
});

bind('#restore-account', accountResult, async worker => {
    const file = backupFile.files[0];
    if (!file || file.size > 16384) throw new Error('Choose a tutorial keystore file under 16 KB.');
    const password = backupPassword.value;
    backupPassword.value = '';
    const address = await worker.restoreAccount(await file.text(), password);
    useAccount(address);
    return `Restored address\t${address}`;
});

for (const lesson of frameLessons) {
    for (const button of lesson.prepareButtons) {
        bind(`#${button.id}`, lesson.frameResult, async worker => {
            lesson.draft = undefined;
            lesson.sendResult.hidden = true;
            lesson.receiptResult.hidden = true;
            const endpoint = rpcUrl.value.trim();
            const action = button.dataset.prepareFrame;
            const signed = action === 'self' ? await worker.prepareDevnetFrame(endpoint) :
                await worker.prepareCounterFrame(endpoint, action === 'deploy');
            const [raw, hash, signingHash, budget, target] = signed.split('\n');
            for (const other of frameLessons) {
                if (other !== lesson && other.draft && !other.draft.accepted) {
                    other.draft = undefined;
                    other.frameResult.hidden = true;
                }
            }
            lesson.draft = { raw, hash, endpoint, accepted: false };
            lesson.receiptHash.value = hash;
            return `Sender\t${tutorialAddress}\n${action === 'deploy' ? 'Predicted contract' : 'Destination'}\t${target}\nValue\t0 wei\nMaximum fee budget\t${budget} wei\nSigning hash\t${signingHash}\nTransaction hash\t${hash}\nEncoded frame transaction\t${raw}`;
        });
    }

    bind(`#${lesson.sendButton.id}`, lesson.sendResult, async worker => {
        const { hash, raw, endpoint } = lesson.draft;
        if (rpcUrl.value.trim() !== endpoint) throw new Error('The RPC has changed. Prepare the transaction again for this endpoint.');
        try {
            const returnedHash = await worker.submitDevnetFrame(endpoint, raw);
            if (returnedHash.toLowerCase() !== hash.toLowerCase()) throw new Error('The RPC returned a different transaction hash.');
            lesson.draft.accepted = true;
            return `RPC submission\tAccepted for broadcast\nTransaction hash\t${hash}`;
        } catch (error) {
            throw new Error(`${error.message ?? error} Check the receipt for ${hash} before submitting again.`);
        }
    });

    bind(`#${lesson.receiptButton.id}`, lesson.receiptResult, worker => readReceipt(worker, lesson.receiptHash.value.trim()));
}

bind('#sign-message', proofResult, async worker => {
    learningSignature = undefined;
    const seed = crypto.getRandomValues(new Uint8Array(32));
    try {
        const signed = await worker.signLearningMessage(toHex(seed), messageInput.value);
        const [publicKey, message, signature] = signed.split(/\r?\n/);
        const trace = await worker.traceVerification(publicKey, message, signature);
        learningSignature = { publicKey, message, signature };
        return `Public key\t${publicKey}\nSigned message\t${message}\n${trace}`;
    } finally {
        seed.fill(0);
    }
});

bind('#tamper-proof', proofResult, async worker => {
    const { publicKey, message, signature } = learningSignature;
    const lastNibble = (parseInt(signature.at(-1), 16) ^ 1).toString(16);
    return worker.traceVerification(publicKey, message, `${signature.slice(0, -1)}${lastNibble}`);
});

bind('#verify-vectors', proofResult, async worker => {
    const response = await fetch('./released-native-vectors.json');
    if (!response.ok) throw new Error('Could not load the released Hegotá vectors.');
    const bytes = await response.arrayBuffer();
    const checksum = toHex(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)));
    if (checksum !== '867e66f94e83f9dbf0413ddc56688cdb88271f8aa4b9f6db19064f0b1edb62a9') {
        throw new Error('The released Hegotá vector checksum does not match.');
    }

    const vectors = JSON.parse(new TextDecoder().decode(bytes));
    const rows = [];
    for (const vector of vectors) {
        const valid = await worker.verify(vector.publicKey, vector.message, vector.signature);
        if (valid !== vector.valid) throw new Error(`${vector.name} returned an unexpected result.`);
        rows.push(`${vector.name}\t${valid ? 'Accepted as expected' : 'Rejected as expected'}`);
    }
    return rows.join('\n');
});
