# The coins' marks, and where they come from

`scripts/gen_crypto_marks.py` turns the files here, and the marks it takes from
Simple Icons, into `src/cryptoMarks.ts`: each mark as markup for `BrandMark`,
with the colour its tile lights up in ("Brand tiles" in the design language). A
coin wears the mark whose id matches its `CryptoCoin.id`, so
`CryptoDonateDialog` draws Bitcoin's mark on the tile of a coin with the id
`btc`.

## Sources and licences

**Simple Icons** (<https://simpleicons.org>), under **CC0 1.0**, which asks for
nothing, and none of these icons names a licence of its own: `ada` (cardano),
`bnb` (binance), `btc` (bitcoin), `doge` (dogecoin), `dot` (polkadot), `eth`
(ethereum), `ltc` (litecoin), `sol` (solana), `sui` (sui) and `usdt` (tether).
Ether's tile lights in `#627eea`, the colour of the Ether coin in
cryptocurrency-icons, since Ethereum's own `#3c3c3d` is the grey of a resting
tile on the dark theme.

**cryptocurrency-icons** (<https://github.com/spothq/cryptocurrency-icons>),
version 0.18.1, under **CC0 1.0** as well: `usdc.svg` is
`svg/black/usdc.svg`, the disc with the dollar sign and its two arcs cut out
of it, in Circle's blue `#2775ca` rather than black, since Simple Icons carries
no mark for USD Coin. `xrp.svg` is `svg/black/xrp.svg`, the disc with the X cut
out of it, in the `#23292f` of the set's coloured version. Simple Icons draws
XRP without its disc, which at tile size reads as a pair of braces.

## Trademarks

Every mark here is a trademark of its owner. It is used the one way a trademark
may be used without permission, to refer to the thing it names: a mark sits on
the tile that picks **that coin**, reproduced unmodified apart from its colour,
and nothing here claims endorsement by or affiliation with any of them.

## Adding one

For a mark Simple Icons carries, add a line to `SIMPLE` in the generator, with
the coin's id as an app names it. For any other, put the file here, add a line
to `LOCAL` with its source and licence, and record it above. A coin without a
mark keeps its ticker alone until one with a clean licence turns up.
