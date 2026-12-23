'use strict';

const maxBytes = 5 * 1024 * 1024;
const logName = /^aethos-\d{13}-[0-9a-f]{32}-\d{8}\.jsonl$/;
const encoder = new TextEncoder();
let directory;
let session;
let segment = 0;
let file;
let size = 0;

async function prune() {
    const names = [];
    for await (const [name, entry] of directory.entries()) {
        if (entry.kind === 'file' && logName.test(name)) names.push(name);
    }
    for (const name of names.sort().slice(0, -2)) {
        // An open sync handle locks its file. Another tab may also have removed it.
        await directory.removeEntry(name).catch(() => {});
    }
}

async function openSegment() {
    if (!directory) {
        const root = await navigator.storage.getDirectory();
        const logs = await root.getDirectoryHandle('Logs', { create: true });
        directory = await logs.getDirectoryHandle('client', { create: true });
        session = crypto.randomUUID().replaceAll('-', '');
    }
    const name = `aethos-${Date.now()}-${session}-${String(segment++).padStart(8, '0')}.jsonl`;
    const handle = await directory.getFileHandle(name, { create: true });
    file = await handle.createSyncAccessHandle();
    size = 0;
    await prune().catch(() => {});
}

// The page waits for the flush acknowledgement before sending another batch.
self.onmessage = async ({ data }) => {
    try {
        if (!file) await openSegment();
        for (const entry of data) {
            const line = encoder.encode(JSON.stringify(entry) + '\n');
            if (size + line.length > maxBytes) {
                file.flush();
                file.close();
                await openSegment();
            }
            for (let offset = 0; offset < line.length;) {
                const written = file.write(line.subarray(offset), { at: size });
                if (!written) throw new Error('No progress writing client log');
                offset += written;
                size += written;
            }
        }
        file.flush();
        self.postMessage(null);
    } catch (error) {
        self.postMessage(String(error));
    }
};
