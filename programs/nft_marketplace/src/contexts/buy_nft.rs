use anchor_lang::prelude::*;
use anchor_spl::token::*;

use crate::state::*;

#[derive(Accounts)]
pub struct BuyNft<'info> {
    #[account(mut)]
    pub buyer: Signer<'info>,

    #[account(mut)]
    /// CHECK:
    pub seller: AccountInfo<'info>,

    #[account(mut)]
    pub listing: Account<'info, Listing>,

    #[account(mut)]
    pub vault: Account<'info, TokenAccount>,

    #[account(mut)]
    pub buyer_nft_account: Account<'info, TokenAccount>,

    #[account(mut)]
    /// CHECK:
    pub treasury: AccountInfo<'info>,

    pub token_program: Program<'info, Token>,
    pub system_program: Program<'info, System>,
}
