use crate::state::*;
use anchor_lang::prelude::*;

#[derive(Accounts)]
pub struct CancelListing<'info> {
    #[account(mut)]
    pub seller: Signer<'info>,

    #[account(
        mut,
        close = seller
    )]
    pub listing: Account<'info, Listing>,
}
