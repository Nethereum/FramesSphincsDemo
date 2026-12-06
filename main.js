import { dotnet } from './_framework/dotnet.js';

try {
    const runtime = await dotnet.withDiagnosticTracing(false).create();
    await runtime.runMain(runtime.getConfig().mainAssemblyName, []);
    document.querySelector('.loading')?.remove();
} catch (error) {
    console.error('WebAssembly startup failed', error);
    const message = document.getElementById('startup-error');
    if (message) message.textContent = 'The demo could not start: ' + (error instanceof Error ? error.message : String(error));
}
