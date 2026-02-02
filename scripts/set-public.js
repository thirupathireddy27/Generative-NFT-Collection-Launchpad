const hre = require("hardhat");
const fs = require('fs');
const path = require('path');

async function main() {
    const artifactPath = path.join(__dirname, '../frontend/utils/contract-address.json');
    if (!fs.existsSync(artifactPath)) {
        console.error("Contract address not found. Deploy first.");
        return;
    }
    const { address } = JSON.parse(fs.readFileSync(artifactPath, 'utf8'));

    const MyNFT = await hre.ethers.getContractFactory("MyNFT");
    const myNFT = MyNFT.attach(address);

    console.log(`Setting Sale State to PUBLIC on contract: ${address}`);

    // 2 = Public
    const tx = await myNFT.setSaleState(2);
    await tx.wait();

    console.log("Sale state is now PUBLIC. Go mint!");
}

main()
    .catch((error) => {
        console.error(error);
        process.exitCode = 1;
    });
