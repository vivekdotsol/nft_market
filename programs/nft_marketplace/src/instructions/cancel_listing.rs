use anchor_lang::prelude::*;

use crate::contexts::*;
use crate::errors::*;

pub fn handler(ctx: Context<CancelListing>) -> Result<()> {
    require!(
        ctx.accounts.seller.key() == ctx.accounts.listing.seller,
        MarketplaceError::UnauthorizedSeller
    );

    Ok(())
}
