import { randomUUIDv7 } from "node:crypto";

class NonceDatabase {
    private nonces: Map<string, string>;

    public constructor() {
        this.nonces = new Map<string, string>();
    }

    public setNonce(address: string): string {
        if (!address || this.nonces.has(address)) {
            throw new Error('Invalid address');
        }
        const nonce = randomUUIDv7().split('-')[4]!; //returns last 8 bytes which are cryptographically random
        this.nonces.set(`nonce-${address}`, nonce);
        return nonce;
    }

    public getNonce(address: string): string | undefined {
        if (!address) {
            throw new Error('Invalid address');
        }
        const key = `nonce-${address}`;
        if (this.nonces.has(key)) {
            const nonce = this.nonces.get(key)!;
            this.nonces.delete(key);
            return nonce;
        }
        return undefined;
    }
}

export default NonceDatabase;