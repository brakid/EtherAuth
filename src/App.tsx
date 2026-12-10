import { formatUnits, Contract, getAddress, WebSocketProvider } from 'ethers';
import useBrowserProvider from './useBrowserProvider';
import { useEffect, useMemo, useState } from 'react';
import { configure, createEthersConfig, SiweMessage } from '@signinwithethereum/siwe';

function App() {
    const [ error, setError ] = useState<string>();
    const { provider, signer, address, isLoaded } = useBrowserProvider();
    const contract = useMemo(() => 
        new Contract('0xc00e94Cb662C3520282E6f5717214004A7f26888', [
                "function balanceOf(address owner) view returns (uint256)",
                "function decimals() view returns (uint8)",
                "function symbol() view returns (string)",
                "event Transfer(address indexed from, address indexed to, uint amount)"
        ], new WebSocketProvider('wss://ethereum-rpc.publicnode.com')
    ), []);
    const [cmpBalance, setCmpBalance] = useState<bigint>(0n);
    const [cmpDecimals, setCmpDecimals] = useState<bigint>(0n);

    useEffect(() => {
        async function init() {
            configure(await createEthersConfig(provider!));
            
            setCmpBalance(await contract.balanceOf(address!));
            setCmpDecimals(await contract.decimals());

            const filter = contract.filters.Transfer();

            await contract.on(filter, (event) => {
                const {from, to, amount} = event.args;
                console.log('From', from, 'To', to, 'Amount', amount, 'Event', event);
            });
        }   

        if (isLoaded) {
            init();
        }
    }, [ isLoaded ]);

    if (!isLoaded) {
        return <></>;
    }

    return (
        <>
            { error && <p>{ error }</p> }
            <p>{ formatUnits(cmpBalance, cmpDecimals) } CMP - { cmpBalance > 1000n ? 'sufficient balance' : 'insufficient balance' }</p>
            <button onClick={ async () => {
                setError(undefined);
                try {
                    const { nonce } = await (await fetch('http://localhost:3000/api/nonce', { method: 'POST', body: JSON.stringify({ address: address! }) })).json();
                    const message = {
                        domain: window.location.host,
                        address: getAddress(address!),
                        statement: 'Sign in with Ethereum to the app.',
                        uri: window.location.origin,
                        version: '1',
                        chainId: 1,
                        nonce,
                        issuedAt: new Date().toISOString(),
                    };
                
                    const siweMessage = new SiweMessage(message);
                    const signature = await signer?.signMessage(siweMessage.prepareMessage());

                    const { ok, token } = await (await fetch('http://localhost:3000/api/login', { method: 'POST', body: JSON.stringify({ signature: signature!, message }) })).json();

                    if (!ok) {
                        throw new Error('Not ok status');
                    }

                    const { address: authenticatedAddress } = await (await fetch('http://localhost:3000/api/authenticate', { method: 'POST', body: JSON.stringify({ token }) })).json();

                    console.log(token, authenticatedAddress);   
                } catch (ex) {
                    console.log(ex);
                    setError(JSON.stringify(ex));
                }             
            }}>Login with Ethereum</button>
        </>
    )
}

export default App;