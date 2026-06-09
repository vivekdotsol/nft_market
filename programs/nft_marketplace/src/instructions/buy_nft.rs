use anchor_lang::prelude::*;
use anchor_lang::system_program;
use anchor_spl::token::*;

use crate::constants::*;
use crate::contexts::*;

pub fn handler(ctx: Context<BuyNft>) -> Result<()> {
    let listing = &ctx.accounts.listing;

    let fee = listing.price * MARKETPLACE_FEE_BPS / 10000;

    let seller_amount = listing.price - fee;

    system_program::transfer(
        CpiContext::new(
            ctx.accounts.system_program.to_account_info(),
            system_program::Transfer {
                from: ctx.accounts.buyer.to_account_info(),
                to: ctx.accounts.seller.to_account_info(),
            },
        ),
        seller_amount,
    )?;

    system_program::transfer(
        CpiContext::new(
            ctx.accounts.system_program.to_account_info(),
            system_program::Transfer {
                from: ctx.accounts.buyer.to_account_info(),
                to: ctx.accounts.treasury.to_account_info(),
            },
        ),
        fee,
    )?;

    Ok(())
}
