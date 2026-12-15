import { createReadStream } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const publishDirectory = resolve(process.argv[2] ?? fileURLToPath(new URL('./bin/Release/net10.0-netwasm/publish/', import.meta.url)));
const indexFile = resolve(publishDirectory, 'index.html');
const port = Number(process.argv[3] ?? 5199);
const origin = `http://127.0.0.1:${port}`;
const browserOrigin = process.env.HEGOTA_BROWSER_ORIGIN;
if (browserOrigin) {
    const endpoint = new URL(browserOrigin);
    if (endpoint.protocol !== 'https:' || endpoint.origin !== browserOrigin) {
        throw new Error('HEGOTA_BROWSER_ORIGIN must be an HTTPS origin without a path or trailing slash.');
    }
}
const upstream = 'https://rpc.hegota-devnet-0.ethpandaops.io/';
const methods = new Set([
    'eth_chainId', 'eth_blockNumber', 'eth_getBalance', 'eth_getCode', 'eth_gasPrice', 'eth_maxPriorityFeePerGas',
    'eth_getTransactionCount', 'eth_estimateGas', 'eth_sendRawTransaction', 'eth_getTransactionReceipt', 'eth_call',
    'eth_getStorageAt'
]);
const mediaTypes = new Map([
    ['.html', 'text/html; charset=utf-8'], ['.css', 'text/css; charset=utf-8'],
    ['.mjs', 'text/javascript; charset=utf-8'], ['.js', 'text/javascript; charset=utf-8'],
    ['.json', 'application/json'], ['.wasm', 'application/wasm']
]);

async function sendRpc(request, response) {
    const requestOrigin = request.headers.origin;
    response.setHeader('vary', 'Origin');
    response.setHeader('cache-control', 'no-store');
    if (!requestOrigin || (requestOrigin !== origin && requestOrigin !== browserOrigin)) {
        return response.writeHead(403).end();
    }
    response.setHeader('access-control-allow-origin', requestOrigin);
    if (request.method === 'OPTIONS') {
        if (request.headers['access-control-request-method'] !== 'POST') return response.writeHead(405).end();
        response.setHeader('access-control-allow-methods', 'POST');
        response.setHeader('access-control-allow-headers', 'content-type');
        return response.writeHead(204).end();
    }
    if (request.method !== 'POST') return response.writeHead(405).end();

    let body = '';
    request.setEncoding('utf-8');
    for await (const chunk of request) {
        body += chunk;
        if (body.length > 8192) return response.writeHead(413).end();
    }
    let rpc;
    try {
        rpc = JSON.parse(body);
    } catch {
        return response.writeHead(400).end();
    }
    if (rpc?.jsonrpc !== '2.0' || !methods.has(rpc.method) || !Array.isArray(rpc.params ?? [])) {
        return response.writeHead(400).end();
    }
    if (rpc.method === 'eth_sendRawTransaction' && !/^0x06(?:[0-9a-f]{2})+$/i.test(rpc.params?.[0] ?? '')) {
        return response.writeHead(400).end();
    }

    const reply = await fetch(upstream, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        redirect: 'error',
        body,
        signal: AbortSignal.timeout(15000)
    });
    const contents = await reply.text();
    response.writeHead(reply.status, { 'content-type': 'application/json' }).end(contents);
}

async function serve(request, response) {
    if (request.headers.host !== `127.0.0.1:${port}`) return response.writeHead(403).end();
    const path = decodeURIComponent(new URL(request.url, origin).pathname);
    if (path === '/rpc') return sendRpc(request, response);
    if (request.method !== 'GET' && request.method !== 'HEAD') return response.writeHead(405).end();

    const file = resolve(publishDirectory, `.${path === '/' ? '/index.html' : path}`);
    const mediaType = mediaTypes.get(extname(file));
    if (!file.startsWith(publishDirectory + sep) || !mediaType) return response.writeHead(404).end();
    const item = await stat(file).catch(() => null);
    if (!item?.isFile()) return response.writeHead(404).end();
    if (file === indexFile) {
        const page = (await readFile(file, 'utf8')).replace(
            '<meta name="hegota-rpc" content="">',
            '<meta name="hegota-rpc" content="./rpc">'
        );
        response.writeHead(200, { 'content-type': mediaType, 'content-length': Buffer.byteLength(page) });
        return response.end(request.method === 'HEAD' ? undefined : page);
    }
    response.writeHead(200, { 'content-type': mediaType, 'content-length': item.size });
    if (request.method === 'HEAD') return response.end();
    createReadStream(file).on('error', () => response.destroy()).pipe(response);
}

createServer((request, response) => {
    serve(request, response).catch(error => {
        console.error(error.message);
        if (!response.headersSent) response.writeHead(502);
        response.end();
    });
}).listen(port, '127.0.0.1', () => console.log(`Hegotá notebook running at ${origin}/`));
