import { randomUUIDv7 } from "node:crypto";

class NonceDatabase {
    private nonces: Map<string, [string, number]>;

    public constructor() {
        this.nonces = new Map<string, [string, number]>();
    }

    public setNonce(address: string): string {
        if (!address || this.nonces.has(address)) {
            throw new Error('Invalid address');
        }
        const nonce = randomUUIDv7().split('-')[4]!; //returns last 8 bytes which are cryptographically random
        const ttl = Date.now() + Temporal.Duration.from({ minutes: 5 }).total("milliseconds");
        this.nonces.set(`nonce-${address}`, [ nonce, ttl ]);
        return nonce;
    }

    public getNonce(address: string): string | undefined {
        if (!address) {
            throw new Error('Invalid address');
        }
        const key = `nonce-${address}`;
        if (this.nonces.has(key)) {
            const [ nonce, ttl ] = this.nonces.get(key)!;
            this.nonces.delete(key);
            if (ttl > Date.now()) {
                console.log(nonce, ttl);
                return nonce;
            }
        }
        return undefined;
    }
}

export default NonceDatabase;