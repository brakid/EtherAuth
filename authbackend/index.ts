import { verifyMessage, WebSocketProvider } from "ethers";
import { config } from "dotenv";
import { sign, verify } from "jsonwebtoken";
import { configure, createEthersConfig, SiweMessage } from "@signinwithethereum/siwe";
import NonceDatabase from "./nonceDatabase";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

config();
configure(await createEthersConfig(new WebSocketProvider('wss://ethereum-rpc.publicnode.com')));

const jwtSecretKey = process.env.JWT_SECRET_KEY!;
const nonces = new NonceDatabase();
const allowedUris = new Set<string>(['http://localhost:5173']);

interface Message {
    domain: string,
    address: string,
    statement: string,
    uri: string,
    version: string,
    chainId: number,
    nonce: string,
    issuedAt: string,
}

const server = Bun.serve({
    routes: {
        "/api/nonce": {
            POST: async req => {
                try {
                    const { address } = await req.json() as { address: string };
                    const nonce = nonces.setNonce(address);
                    return Response.json({ nonce }, { headers: CORS_HEADERS });
                } catch (ex) {
                    console.log(ex);
                }
                return new Response("Invalid request", { status: 400, headers: CORS_HEADERS });
            },
        },
        "/api/login": {
            POST: async req => {
                try {
                    const { signature, message: rawMessage } = await req.json() as { signature: string, message: Message };
                    
                    const message = new SiweMessage(rawMessage);

                    const recoveredAddress = verifyMessage(message.prepareMessage(), signature);
                    if (nonces.getNonce(recoveredAddress) !== message.nonce) {
                        console.log('Invalid Nonce');
                        return new Response("Unauthorized", { status: 401, headers: CORS_HEADERS });
                    }

                    if (!allowedUris.has(message.uri)) {
                        console.log(`Invalid URI ${message.uri}`);
                        return new Response("Unauthorized", { status: 401, headers: CORS_HEADERS });
                    }

                    const token = sign({ address: recoveredAddress, validUntil: Date.now() + 86_400_000 }, jwtSecretKey, { algorithm: 'HS512' });
                    return Response.json({ ok: true, token }, { headers: CORS_HEADERS });
                } catch (ex) {
                    console.log(ex);
                }
                return new Response("Invalid request", { status: 400, headers: CORS_HEADERS });
            },
        },
        "/api/authenticate": {
            POST: async req => {
                try {
                    const { token } = await req.json() as { token: string };
                    const { address, validUntil } = verify(token, jwtSecretKey, { algorithms: ['HS512'] }) as { address: string, validUntil: number };
                    if ((validUntil > Date.now()) && !!address) {
                        return Response.json({ ok: true, address }, { headers: CORS_HEADERS });
                    }
                } catch (ex) {
                    console.log(ex);
                }
                return new Response("Unauthorized", { status: 401, headers: CORS_HEADERS });
            },
        },
    }
});

console.log(`Server running at ${server.url}`);