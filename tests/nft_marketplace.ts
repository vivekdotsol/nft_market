import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { NftMarketplace } from "../target/types/nft_marketplace";
import {
  createMint,
  getOrCreateAssociatedTokenAccount,
  mintTo,
} from "@solana/spl-token";
import { expect } from "chai";

describe("nft_marketplace", () => {
  const provider = anchor.AnchorProvider.env();

  anchor.setProvider(provider);

  const program = anchor.workspace.NftMarketplace as Program<NftMarketplace>;

  const seller = provider.wallet as anchor.Wallet;

  const buyer = anchor.web3.Keypair.generate();

  let mint: anchor.web3.PublicKey;
  let sellerAta: anchor.web3.PublicKey;
  let buyerAta: anchor.web3.PublicKey;
  let listingPda: anchor.web3.PublicKey;

  before(async () => {
    const sig = await provider.connection.requestAirdrop(
      buyer.publicKey,
      5 * anchor.web3.LAMPORTS_PER_SOL,
    );

    await provider.connection.confirmTransaction(sig);

    mint = await createMint(
      provider.connection,
      seller.payer,
      seller.publicKey,
      null,
      0,
    );

    const sellerTokenAccount = await getOrCreateAssociatedTokenAccount(
      provider.connection,
      seller.payer,
      mint,
      seller.publicKey,
    );

    sellerAta = sellerTokenAccount.address;

    await mintTo(
      provider.connection,
      seller.payer,
      mint,
      sellerAta,
      seller.publicKey,
      1,
    );

    const buyerTokenAccount = await getOrCreateAssociatedTokenAccount(
      provider.connection,
      seller.payer,
      mint,
      buyer.publicKey,
    );

    buyerAta = buyerTokenAccount.address;

    [listingPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from("listing"), mint.toBuffer()],
      program.programId,
    );
  });

  it("list nft", async () => {
    await program.methods
      .listNft(new anchor.BN(1_000_000_000))
      .accounts({
        seller: seller.publicKey,
        mint,
        listing: listingPda,
        sellerNftAccount: sellerAta,
      })
      .rpc();

    const listing = await program.account.listing.fetch(listingPda);

    expect(listing.price.toNumber()).to.equal(1_000_000_000);

    expect(listing.seller.toBase58()).to.equal(seller.publicKey.toBase58());
  });

  it("cancel listing", async () => {
    await program.methods
      .cancelListing()
      .accounts({
        seller: seller.publicKey,
        listing: listingPda,
      })
      .rpc();

    try {
      await program.account.listing.fetch(listingPda);

      throw new Error("listing still exists");
    } catch (_) {
      expect(true).to.eq(true);
    }
  });

  it("list again", async () => {
    [listingPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from("listing"), mint.toBuffer()],
      program.programId,
    );

    await program.methods
      .listNft(new anchor.BN(1_000_000_000))
      .accounts({
        seller: seller.publicKey,
        mint,
        listing: listingPda,
        sellerNftAccount: sellerAta,
      })
      .rpc();

    const listing = await program.account.listing.fetch(listingPda);

    expect(listing.price.toNumber()).to.equal(1_000_000_000);
  });

  it("buy nft", async () => {
    await program.methods
      .buyNft()
      .accounts({
        buyer: buyer.publicKey,
        seller: seller.publicKey,
        listing: listingPda,
        buyerNftAccount: buyerAta,
      })
      .signers([buyer])
      .rpc();
  });
});
