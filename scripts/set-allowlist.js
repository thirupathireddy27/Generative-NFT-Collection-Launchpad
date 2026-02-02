const hre = require("hardhat");
const fs = require('fs');
const path = require('path');
const { MerkleTree } = require('merkletreejs');
const keccak256 = require('keccak256');
const allowlist = require('../allowlist.json');

async function main() {
    const artifactPath = path.join(__dirname, '../frontend/utils/contract-address.json');
    if (!fs.existsSync(artifactPath)) {
        console.error("Contract address not found. Deploy first.");
        return;
    }
    const { address } = JSON.parse(fs.readFileSync(artifactPath, 'utf8'));

    const MyNFT = await hre.ethers.getContractFactory("MyNFT");
    const myNFT = MyNFT.attach(address);

    console.log(`Setting Sale State to ALLOWLIST on contract: ${address}`);

    // Ensure merkle root is set
    const leafNodes = allowlist.map(addr => keccak256(addr));
    const merkleTree = new MerkleTree(leafNodes, keccak256, { sortPairs: true });
    const root = merkleTree.getHexRoot();

    const rootTx = await myNFT.setMerkleRoot(root);
    await rootTx.wait();
    console.log("Merkle Root updated.");

    // 1 = Allowlist
    const tx = await myNFT.setSaleState(1);
    await tx.wait();

    console.log("Sale state is now ALLOWLIST. Whitelisted users can mint.");
}

main()
    .catch((error) => {
        console.error(error);
        process.exitCode = 1;
    });
