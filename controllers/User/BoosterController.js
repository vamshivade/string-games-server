
const catchAsync = require("../../utils/CatchSync")
const boosterTransaction = require("../../models/BoosterTransaction")
const booster = require("../../models/Booster")
const boostersetting = require("../../models/BoosterSettings")
const User = require("../../models/UserModel")
const Wallet = require('../../models/Wallet.js')
const { Cell } = require("@ton/core");

exports.Boosterstatus = catchAsync(async (req, res) => {
    const { Amount, Booster_Id, BoosterStart, boc } = req.body;
    const userId = req.user._id;


    if (req.params.id && BoosterStart) {
        const user = await User.findById(userId);
        const boosterData = await booster.findById(Booster_Id);

        if (!boosterData) {
            return res.status(404).json({
                status: "Fail",
                message: "Booster not found"
            });
        }

        const BoosterEnd = new Date(new Date(BoosterStart).getTime() + boosterData.Timer_InMinutes * 60000);

        const updateBoosterStatus = await boosterTransaction.findOneAndUpdate(
            { User_Id: userId, _id: req.params.id },
            { BoosterStart, BoosterEnd, Status: "Active" },
            { new: true }
        );

        if (!updateBoosterStatus) {
            return res.status(404).json({
                status: "Fail",
                message: "Unable to update activation status"
            });
        }

        const userBoosterEndTime = user.BoosterEndTime ? new Date(user.BoosterEndTime) : BoosterEnd;
        const timeDifference = BoosterEnd - userBoosterEndTime;
        const finalTimestamp = user.BoosterEndTime ? new Date(BoosterEnd.getTime() + timeDifference) : BoosterEnd;

        await User.findByIdAndUpdate(userId, { BoosterEndTime: finalTimestamp });

        const timeUntilEnd = BoosterEnd.getTime() - Date.now();
        setTimeout(async () => {
            await boosterTransaction.findByIdAndUpdate(req.params.id, { Status: "Completed" });
            await User.findByIdAndUpdate(userId, { BoosterEndTime: null });
            console.log(`Booster with ID ${req.params.id} has been marked as Completed.`);
        }, timeUntilEnd);

        return res.status(200).json({
            status: "Success",
            message: "Booster activated successfully."
        });

    } else {

        if (!Amount || !Booster_Id || !boc) {
            return res.status(400).json({ status: "Fail", message: "All fields are required" });
        }


        const cell = Cell.fromBoc(Buffer.from(boc, "base64"))[0];
        const hash = cell.hash().toString("hex");
        if (hash) {
            setTimeout(async () => {
                axios.get(`https://tonapi.io/v2/traces/${hash}`)
                    .then(async (responsedata) => {
                        const transactionData = {
                            User_Id: userId,
                            Amount: Amount,
                            Booster_Id: Booster_Id,
                            TransactionHash: hash
                        };
                        await boosterTransaction.create(transactionData);

                        return res.status(200).json({
                            status: "Success",
                            message: "Activate your booster in your profile."
                        });
                    })
                    .catch((error) => {
                        return res.status(500).json({ status: "Fail", message: "Invalid Transaction, please retry again" });
                    })

            }, 15000)
        } else {
            return res.status(500).json({ status: "Fail", message: "Transaction sent but no hash found." });
        }


    }
});


// exports.Boosterstatus = catchAsync(async (req, res) => {
//     const { Amount, Booster_Id, BoosterStart } = req.body;
//     const userId = req.user._id;


//     if (req.params.id && BoosterStart) {
//         const user = await User.findById(userId);
//         const boosterData = await booster.findById(Booster_Id);

//         if (!boosterData) {
//             return res.status(404).json({
//                 status: "Fail",
//                 message: "Booster not found"
//             });
//         }

//         const BoosterEnd= new Date(new Date(BoosterStart).getTime() + boosterData.Timer_InMinutes * 60000);

//         const updateBoosterStatus = await boosterTransaction.findOneAndUpdate(
//             { User_Id: userId, _id: req.params.id },
//             { BoosterStart, BoosterEnd, Status: "Active" },
//             { new: true }
//         );

//         if (!updateBoosterStatus) {
//             return res.status(404).json({
//                 status: "Fail",
//                 message: "Unable to update activation status"
//             });
//         }

//         const userBoosterEndTime = user.BoosterEndTime ? new Date(user.BoosterEndTime) : BoosterEnd;
//         const timeDifference = BoosterEnd - userBoosterEndTime;
//         const finalTimestamp = user.BoosterEndTime ? new Date(BoosterEnd.getTime() + timeDifference) : BoosterEnd;

//         await User.findByIdAndUpdate(userId, { BoosterEndTime: finalTimestamp });

//         const timeUntilEnd = BoosterEnd.getTime() - Date.now();
//         setTimeout(async () => {
//             await boosterTransaction.findByIdAndUpdate(req.params.id, { Status: "Completed" });
//             await User.findByIdAndUpdate(userId, { BoosterEndTime: null });
//             console.log(`Booster with ID ${req.params.id} has been marked as Completed.`);
//         }, timeUntilEnd);

//         return res.status(200).json({
//             status: "Success",
//             message: "Booster activated successfully."
//         });

//     } else {
//         console.log(req.body, "req.body");
//         if (!Amount || !Booster_Id) {
//             return res.status(400).json({ status: "Fail", message: "All fields are required" });
//         }
//         const boostersettings = await boostersetting.findOne({ Status: "Active" })
//         const connection = new Connection(process.env.SOLANA_RPC_URL);
//         const userWallet = await Wallet.findOne({ user_id: userId });
//         const middleWallet = Keypair.fromSecretKey(bs58.decode(decrypt(userWallet.walletKey)));
//         const mainWalletAddress = new PublicKey(boostersettings.BoosterWalletAddress);

//         const fixedPrivateKeyWallet = Keypair.fromSecretKey(bs58.decode(process.env.Gas_Fee_Wallet_Key))


//         async function transferToken(gasPayerWallet, fromWallet, toAddress, validMintAddress, amount, retries = 3, delay = 5000) {
//             try {


//                 if (!validMintAddress) {
//                     throw new Error("Invalid mint address: Mint address is undefined or empty.");
//                 }


//                 const mintInfo = await getMint(connection, new PublicKey(validMintAddress));
//                 console.log(mintInfo, "mintInfo");

//                 const mint = new PublicKey(validMintAddress);
//                 const usdtAmount = BigInt(parseFloat(amount) * Math.pow(10, mintInfo.decimals));
//                 const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash();
//                 const fromTokenAccount = await getOrCreateAssociatedTokenAccount(
//                     connection,
//                     gasPayerWallet,
//                     mint,
//                     fromWallet.publicKey
//                 );

//                 const toTokenAccount = await getOrCreateAssociatedTokenAccount(
//                     connection,
//                     gasPayerWallet,
//                     mint,
//                     toAddress
//                 );

//                 // Perform the token transfer
//                 const transferSignature = await transfer(
//                     connection,
//                     gasPayerWallet,
//                     fromTokenAccount.address,
//                     toTokenAccount.address,
//                     fromWallet.publicKey,
//                     usdtAmount,
//                     [fromWallet], // Add fromWallet to the signers array
//                     {
//                         recentBlockhash: blockhash,
//                         lastValidBlockHeight: lastValidBlockHeight,
//                         commitment: 'confirmed' // Optional: sets the commitment level
//                     }
//                 );

//                 return transferSignature;

//             } catch (error) {
//                 console.error('Failed to transfer tokens:', error);

//                 if (error instanceof SendTransactionError) {
//                     console.error("SendTransactionError occurred.");
//                     if (error instanceof SendTransactionError && retries > 0) {
//                         console.log(`Retrying... (${retries} attempts left)`);
//                         await new Promise(resolve => setTimeout(resolve, delay)); // Wait before retrying
//                         return transferToken(gasPayerWallet, fromWallet, toAddress, validMintAddress, amount, retries - 1, delay);
//                     } else {
//                         throw new Error('Max retry attempts reached or non-retryable error. Transfer failed.');
//                     }
//                 }


//             }
//         }


//         const confirmTransactionOnSolscan = async (signature) => {



//             const options = {
//                 method: "get",
//                 url: `${process.env.SOlSCAN_API_URL}${signature}`, // Corrected string interpolation
//                 headers: {
//                     "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJjcmVhdGVkQXQiOjE3MzE0MDQzNDI4NTEsImVtYWlsIjoiaW5mb0BzdHJpbmdtZXRhdmVyc2UuY29tIiwiYWN0aW9uIjoidG9rZW4tYXBpIiwiYXBpVmVyc2lvbiI6InYyIiwiaWF0IjoxNzMxNDA0MzQyfQ.SMLho5s-_pTBHYlZj2qV3OEq9Qwy8mh859xApQRcoBs"
//                 }
//             };


//             try {
//                 const response = await axios(options);
//                 if (response && response.data.data.transfers) {
//                     await boosterTransaction.create({
//                         User_Id: userId,
//                         Amount: Amount,
//                         Booster_Id: Booster_Id,
//                         TransactionHash: signature
//                     });
//                 }
//                 return response.data.data.transfers;
//             } catch (err) {
//                 console.error("Error in Solscan API call:", err);
//             }
//         };


//         async function transferSolToken(gasPayerWallet, fromwallet, towallet, amount, retries = 5, delay = 5000) {
//             try {
//                 const feebalance = await connection.getBalance(fromwallet.publicKey);
//                 const gasPayerBalance = await connection.getBalance(gasPayerWallet.publicKey);

//                 console.log("From wallet balance:", feebalance, "Gas payer wallet balance:", gasPayerBalance);
//                 console.log("From wallet:", fromwallet.publicKey.toBase58(), "To wallet:", towallet.toBase58(), "Amount:", amount);

//                 if (gasPayerBalance <= 0) throw new Error("Insufficient balance in gasPayerWallet");

//                 const transaction = new Transaction().add(
//                     SystemProgram.transfer({
//                         fromPubkey: fromwallet.publicKey,
//                         toPubkey: towallet,
//                         lamports: amount,
//                     })
//                 );

//                 transaction.feePayer = gasPayerWallet.publicKey;
//                 const { blockhash } = await connection.getLatestBlockhash();
//                 transaction.recentBlockhash = blockhash;

//                 transaction.partialSign(fromwallet);
//                 transaction.partialSign(gasPayerWallet);

//                 const transactionHash = await sendAndConfirmTransaction(
//                     connection,
//                     transaction,
//                     [fromwallet, gasPayerWallet],
//                     {
//                         commitment: 'confirmed',
//                         preflightCommitment: 'processed'
//                     }
//                 );

//                 console.log("Transaction successful:", transactionHash);
//                 return transactionHash;

//             } catch (error) {
//                 console.error('Failed to transfer SOL tokens:', error);

//                 // Check if the error is an instance of SendTransactionError
//                 if (error instanceof SendTransactionError) {
//                     console.log("SendTransactionError encountered. Fetching transaction logs...");

//                     // Retrieve logs from the error
//                     const logs = error.transactionLogs || [];
//                     console.error("Transaction logs:", logs.join('\n'));

//                     if (retries > 0) {
//                         console.log(`Retrying... (${retries} attempts left)`);
//                         await new Promise(resolve => setTimeout(resolve, delay));
//                         return transferSolToken(gasPayerWallet, fromwallet, towallet, amount, retries - 1, delay);
//                     }
//                 } else {
//                     console.error("Non-retryable error encountered.");
//                 }

//                 throw new Error('Max retry attempts reached or non-retryable error. Transfer failed.');
//             }
//         }
//         const middlewalletsolbal = await connection.getBalance(middleWallet.publicKey);
//         console.log(middlewalletsolbal, "middlewalletsolbal");
//         const tokenAccounts = await connection.getParsedTokenAccountsByOwner(
//             new PublicKey(middleWallet.publicKey),
//             {
//                 programId: new PublicKey(TOKEN_PROGRAM_ID),
//             }
//         );

//         console.log(tokenAccounts, "tokenAccounts");
//         // const tokenListProvider = new TokenListProvider();
//         // const tokenList = await tokenListProvider.resolve();
//         // const tokens = tokenList.getList();
//         // const usdtToken = tokens.find(token => token.symbol === 'USDT');
//         // Iterate through each token account to extract balance and token information
//         if (tokenAccounts && tokenAccounts.value.length > 0) {
//             var middlewallettokenbal = tokenAccounts?.value?.map((accountInfo) => {
//                 const accountData = accountInfo.account.data.parsed;
//                 console.log(accountData, "accountData");

//                 return {
//                     mint: accountData.info.mint,
//                     balance: accountData.info.tokenAmount.uiAmount,

//                 };
//             });
//         } else {
//             console.log("else");

//             var middlewallettokenbal = [{
//                 mint: " ",
//                 balance: 0,
//             }
//             ]
//         }


//         console.log(middlewallettokenbal[0].balance, "middlewallettokenbal[0].balance");

//         if (middlewallettokenbal[0]?.mint !== "So11111111111111111111111111111111111111112" && middlewallettokenbal[0].balance >= Amount) {
//             console.log("iffff");

//             const tokenstransferdata = await transferToken(fixedPrivateKeyWallet, middleWallet, mainWalletAddress, middlewallettokenbal[0].mint, middlewallettokenbal[0].balance);
//             if (!tokenstransferdata) {
//                 return res.status(404).json({
//                     status: "Fail",
//                     message: "Failed to transfer middle wallet balance."
//                 });
//             }
//             const confirmtransaction = await confirmTransactionOnSolscan(tokenstransferdata);

//             if (!confirmtransaction) {
//                 return res.status(404).json({
//                     status: "Fail",
//                     message: "Failed to confirm transaction on solscan."
//                 });
//             }
//             return res.status(200).json({
//                 status: "Success",
//                 message: "You can activate your booster in your profile."
//             });





//         } else if (middlewalletsolbal >= Amount) {
//             console.log("else");

//             const tokenstransferdata = await transferSolToken(fixedPrivateKeyWallet, middleWallet, mainWalletAddress, middlewalletsolbal);
//             if (!tokenstransferdata) {
//                 return res.status(404).json({
//                     status: "Fail",
//                     message: "Failed to transfer middle wallet balance."
//                 });
//             }
//             const confirmtransaction = await confirmTransactionOnSolscan(tokenstransferdata);
//             if (!confirmtransaction) {
//                 return res.status(404).json({
//                     status: "Fail",
//                     message: "Failed to confirm transaction."
//                 });
//             }
//             return res.status(200).json({
//                 status: "Success",
//                 message: "You can activate your booster in your profile."
//             });



//         } else {
//             return res.status(404).json({
//                 status: "Fail",
//                 message: "Insufficient balance or No balances found in your wallet check your hash and retry update balance"
//             });
//         }



//     }


// });



exports.GetUserBoosters = catchAsync(async (req, res) => {
    const { Booster_Id } = req.body;
    const userdata = await User.findById(req.user._id).select('BoosterEndTime')
    //    console.log(userdata.adsRewardEndtime2,"userdata",userdata);
    let Booster

    if (Booster_Id && req.params.id) {
        Booster = await boosterTransaction.findOne({ _id: req.params.id, Booster_Id: Booster_Id, User_Id: req.user._id }).populate('Booster_Id');;
        if (!Booster) {
            return res.status(404).json({
                status: "Fail",
                message: "Unable to Update Booster"
            })
        }


    } else if (Booster_Id) {
        Booster = await boosterTransaction.find({ Booster_Id: Booster_Id, User_Id: req.user._id }).populate('Booster_Id');;
        if (!Booster) {
            return res.status(404).json({
                status: "Fail",
                message: "Unable to Update Booster"
            })
        }
    } else {
        Booster = await boosterTransaction.find({ User_Id: req.user._id }).populate('Booster_Id');;
        if (!Booster) {
            return res.status(404).json({
                status: "Fail",
                message: "Unable to Update Booster"
            })
        }
    }
    return res.status(200).json({
        status: "Success",
        data: Booster,
        BoosterTimedata: userdata,
        message: "Booster data retreived successfully"
    })



})

exports.GetBoosters = catchAsync(async (req, res) => {

    const userdata = await User.findById(req.user._id).select('BoosterEndTime')
    const mint = await boostersetting.findOne({ Status: "Active" })
    if (!mint) {
        return res.status(404).json({
            status: "Fail",
            message: "Unable to Get Booster settings"
        })
    }
    const boosters = await booster.find();
    if (!boosters) {
        return res.status(404).json({
            status: "Fail",
            message: "Unable to Get Boosters"
        })
    }


    return res.status(200).json({
        status: "Success",
        data: boosters,
        BoosterTimedata: userdata,
        mint: mint,
        message: "Booster data retreived successfully"
    })



})





exports.GenerateSolTransferUrl = catchAsync(async (req, res) => {
    try {
        const { boosterSolPrice, Symbol } = req.body;
        if (!boosterSolPrice) {
            return res.status(404).json({
                status: "Fail",
                message: "Booster Sol Price is Required"
            });
        }
        const userbooster = await booster.findById(req.params.id);
        if (!userbooster) {
            return res.status(404).json({
                status: "Fail",
                message: "Unable to get Booster"
            });
        }

        const userwallet = await Wallet.findOne({ user_id: req.user._id });
        if (!userwallet) {
            return res.status(404).json({
                status: "Fail",
                message: "User wallet not found"
            });
        }

        const mintAddress = await boostersetting.findOne({ Status: "Active" });


        if (mintAddress.BoosterMintAddress !== 'So11111111111111111111111111111111111111112') {


            var qrCodeUri = `solana:${userwallet.wallet_id}?amount=${encodeURIComponent(boosterSolPrice)}&spl-token=${encodeURIComponent(mintAddress.BoosterMintAddress)}&network=${"mainnet-beta"}&symbol=${encodeURIComponent(Symbol)}`;



            var phantomUri = `https://phantom.app/ul/v1/send?recipient=${encodeURIComponent(
                userwallet.wallet_id
            )}&amount=${encodeURIComponent(boosterSolPrice)}&spl-token=${encodeURIComponent(mintAddress.BoosterMintAddress)}&network=${encodeURIComponent(
                "mainnet-beta"
            )}&redirect_link=${encodeURIComponent(qrCodeUri)}`;



        } else {

            var qrCodeUri = `solana:${userwallet.wallet_id}?amount=${encodeURIComponent(boosterSolPrice)}&network=${"mainnet-beta"}`;
            var phantomUri = `https://phantom.app/ul/v1/send?recipient=${encodeURIComponent(
                userwallet.wallet_id
            )}&amount=${encodeURIComponent(boosterSolPrice)}&network=${encodeURIComponent(
                "mainnet-beta"
            )}&redirect_link=${encodeURIComponent(qrCodeUri)}`;




        }

        console.log('QR Code URI:', qrCodeUri);
        console.log('Phantom Link URI:', phantomUri);
        return res.status(200).json({
            status: "Success",
            data: {
                qrCodeUri: qrCodeUri,
                phantomUri: phantomUri,
                WalletAdddress: userwallet.wallet_id,
            },
            message: "USDT transfer URLs generated successfully"
        });

    } catch (error) {
        console.error("Error generating USDT transaction URLs:", error);
        return res.status(500).json({
            status: "Error",
            message: "Internal server error while generating URLs"
        });
    }
});

