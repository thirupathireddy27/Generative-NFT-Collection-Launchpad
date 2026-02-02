const hre = require("hardhat");

async function main() {
    const [deployer] = await hre.ethers.getSigners();
    console.log("Deploying contracts with the account:", deployer.address);

    const MyNFT = await hre.ethers.getContractFactory("MyNFT");
    const myNFT = await MyNFT.deploy("GenerativeNFT", "GNFT", "ipfs://QmPlaceholder/");

    // Wait for deployment
    await myNFT.waitForDeployment();
    const address = await myNFT.getAddress();

    console.log(`MyNFT deployed to: ${address}`);

    // Optionally write address to file for frontend
    // Write address to file for frontend
    const fs = require('fs');
    const path = require('path');

    // Ensure directories exist
    // Ensure directories exist
    const frontendUtilsDir = path.join(__dirname, '..', 'frontend', 'utils');
    if (!fs.existsSync(frontendUtilsDir)) {
        fs.mkdirSync(frontendUtilsDir, { recursive: true });
    }

    fs.writeFileSync(
        path.join(frontendUtilsDir, 'contract-address.json'),
        JSON.stringify({ address: address }, null, 2)
    );

    console.log("Contract address saved to frontend/utils/contract-address.json");
}

main()
    .catch((error) => {
        console.error(error);
        process.exitCode = 1;
    });
