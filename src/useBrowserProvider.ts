import { BrowserProvider, type Eip1193Provider, type Signer } from 'ethers';
import { useEffect, useState } from 'react';

declare global {
    interface Window {
        ethereum?: Eip1193Provider;
    }
}

async function connectWallet(): Promise<{ provider: BrowserProvider, signer: Signer, address: string }> {
    if (!window.ethereum) {
        throw new Error('No wallet detected. Install MetaMask or another EIP-1193 wallet.');
    }

    const provider = new BrowserProvider(window.ethereum);

    await provider.send('eth_requestAccounts', []);

    const signer = await provider.getSigner();
    const address = await signer.getAddress();

    return { provider, signer, address };
}

function useBrowserProvider(): { provider?: BrowserProvider, signer?: Signer, address?: string, isLoaded: boolean } {
    const [provider, setProvider] = useState<BrowserProvider>();
    const [signer, setSigner] = useState<Signer>();
    const [address, setAddress] = useState<string>();
    const [isLoaded, setLoaded] = useState<boolean>(false);

    useEffect(() => {
        async function init() {
            const { provider, signer, address } = await connectWallet();

            setProvider(provider);
            setSigner(signer);
            setAddress(address);
            setLoaded(true);
        }

        init();

        return () => {
            setProvider(undefined);
            setSigner(undefined);
            setAddress(undefined);
            setLoaded(false);
        }
    }, []);
    return { provider, signer, address, isLoaded };
}

export default useBrowserProvider;