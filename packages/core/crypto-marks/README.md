# The coins' marks, and where they come from

`scripts/gen_crypto_marks.py` turns marks it takes from Simple Icons into
`src/cryptoMarks.ts`: each mark as markup for `BrandMark`, with the colour its
tile lights up in ("Brand tiles" in the design language). A coin wears the mark
whose id matches its `CryptoCoin.id`, so `CryptoDonateDialog` draws Bitcoin's
mark on the tile of a coin with the id `btc`.

## Sources and licences

**Simple Icons** (<https://simpleicons.org>) for every mark here: `cardano`,
`binance`, `bitcoin`, `dogecoin`, `polkadot`, `ethereum`, `litecoin`, `solana`,
`sui`, `tether` and `xrp`. The set is **CC0 1.0** and asks for
nothing, and none of these icons names a licence of its own.

## Trademarks

Every mark here is a trademark of its owner. It is used the one way a trademark
may be used without permission, to refer to the thing it names: a mark sits on
the tile that picks **that coin**, reproduced unmodified apart from its colour,
and nothing here claims endorsement by or affiliation with any of them.

## Adding one

Add a line to `SIMPLE` in the generator, with the coin's id as an app names it,
and run it again. A coin Simple Icons does not carry keeps its ticker alone
until a mark with a clean licence turns up.
