const prefix = 'nethereum:lean-sphincs:daisugi:v1:';
let releaseLock;

export async function acquire() {
    if (!navigator.locks) throw new Error('Transaction recovery requires a browser with Web Locks support. Use a current browser or the desktop demo.');
    if (releaseLock) return false;
    return new Promise((resolve, reject) => {
        navigator.locks.request(prefix + 'send', { ifAvailable: true }, async lock => {
            if (!lock) { resolve(false); return; }
            await new Promise(release => { releaseLock = release; resolve(true); });
            releaseLock = undefined;
        }).catch(reject);
    });
}

export function release() {
    if (releaseLock) releaseLock();
}

export function readPending() {
    return localStorage.getItem(prefix + 'pending');
}

export function savePending(json) {
    localStorage.setItem(prefix + 'pending', json);
}

export function complete(json) {
    const evidence = JSON.parse(json);
    if (!/^0x[0-9a-f]{64}$/i.test(evidence.TransactionHash)) throw new Error('Invalid transaction hash in public evidence.');
    localStorage.setItem(prefix + evidence.TransactionHash, json);
    const pending = readPending();
    if (pending && JSON.parse(pending).TransactionHash === evidence.TransactionHash)
        localStorage.removeItem(prefix + 'pending');
}
