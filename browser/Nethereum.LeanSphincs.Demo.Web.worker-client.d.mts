export interface NetWasmWorkerCallOptions {
  signal?: AbortSignal;
}
export interface NetWasmWorkerClient {
  "checkConnection"(rpcUrl: string, options?: NetWasmWorkerCallOptions): Promise<string>;
  "createAccount"(password: string, options?: NetWasmWorkerCallOptions): Promise<string>;
  "inspectLocalTransfer"(batch: boolean, options?: NetWasmWorkerCallOptions): Promise<string>;
  "prepareCounterFrame"(rpcUrl: string, deploy: boolean, options?: NetWasmWorkerCallOptions): Promise<string>;
  "prepareDevnetFrame"(rpcUrl: string, options?: NetWasmWorkerCallOptions): Promise<string>;
  "readBalance"(rpcUrl: string, address: string, options?: NetWasmWorkerCallOptions): Promise<string>;
  "readCounter"(rpcUrl: string, options?: NetWasmWorkerCallOptions): Promise<string>;
  "readDevnetReceipt"(rpcUrl: string, hash: string, options?: NetWasmWorkerCallOptions): Promise<string>;
  "readRegistrationFee"(rpcUrl: string, address: string, options?: NetWasmWorkerCallOptions): Promise<string>;
  "restoreAccount"(json: string, password: string, options?: NetWasmWorkerCallOptions): Promise<string>;
  "signLearningMessage"(seedHex: string, text: string, options?: NetWasmWorkerCallOptions): Promise<string>;
  "submitDevnetFrame"(rpcUrl: string, raw: string, options?: NetWasmWorkerCallOptions): Promise<string>;
  "traceVerification"(publicKey: string, message: string, signature: string, options?: NetWasmWorkerCallOptions): Promise<string>;
  "verify"(publicKey: string, message: string, signature: string, options?: NetWasmWorkerCallOptions): Promise<boolean>;
  dispose(): Promise<void>;
  terminate(): void;
}
export interface NetWasmWorkerStartupOptions { environment?: Record<string, string>; stdout?: (line: string) => void; stderr?: (line: string) => void; onNotification?: (value: { operation: string; arguments: unknown[] }) => void | Promise<void>; }
export declare function createWorker(options?: NetWasmWorkerStartupOptions): Promise<NetWasmWorkerClient>;
/** What the user picked: a File or Blob mounts read-only; a handle mounts read-write. */
export type NetWasmMountSource = Blob | FileSystemFileHandle | FileSystemDirectoryHandle;
/** Mounts a picked file or directory, at an absolute path, in every worker this module creates. */
export declare function mount(guestPath: string, source: NetWasmMountSource): Promise<void>;
export declare function unmount(guestPath: string): Promise<void>;
/** Writes each worker's changes to a handle mount back to what the user picked. */
export declare function sync(guestPath: string): Promise<void>;
