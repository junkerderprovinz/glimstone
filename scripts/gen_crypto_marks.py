"""Generate the coins' marks in packages/core/src/cryptoMarks.ts.

    npm pack simple-icons@16 somewhere and unpack it, then:
    python scripts/gen_crypto_marks.py <path to simple-icons/icons>

Two kinds of source. The SIMPLE ones come from Simple Icons, whose icons are
CC0 unless the set names another licence for one, which the generated comment
then carries. The rest are whole SVG files in packages/core/crypto-marks/, each
with its source and licence recorded below and in that folder's README. Every mark
is a trademark of its owner, used only to name the coin it refers to, on a tile
that picks exactly that coin, reproduced unmodified apart from its colour, with
no claim of endorsement by or affiliation with any of them.

The machinery is in brand_marks.py, which needs the svgelements package (pip
install svgelements).
"""
import sys
from pathlib import Path

from brand_marks import MarkSet, local, simple, simple_data, write

ROOT = Path(__file__).parent.parent
SRC = Path(sys.argv[1]) if len(sys.argv) > 1 else None
OUT = ROOT / "packages" / "core" / "src" / "cryptoMarks.ts"

# The coin's id, as CryptoCoin.id names it -> the Simple Icons slug, with what it is.
SIMPLE = [
    ("ada", "cardano", "Cardano"),
    ("bnb", "binance", "BNB"),
    ("btc", "bitcoin", "Bitcoin"),
    ("doge", "dogecoin", "Dogecoin"),
    ("dot", "polkadot", "Polkadot"),
    ("eth", "ethereum", "Ether"),
    ("ltc", "litecoin", "Litecoin"),
    ("sol", "solana", "Solana"),
    ("sui", "sui", "Sui"),
    ("usdt", "tether", "Tether"),
]

# The id -> the file in crypto-marks/, what it is, where it comes from, its licence.
LOCAL = [
    ("usdc", "USD Coin", "cryptocurrency-icons 0.18.1, svg/black/usdc.svg, in Circle's own blue", "CC0-1.0"),
    ("xrp", "XRP", "cryptocurrency-icons 0.18.1, svg/black/xrp.svg, in the colour of its coloured version", "CC0-1.0"),
]

HEAD = """// The coins' marks, as markup for BrandMark, each with the colour its tile
// lights up in and the ink that holds on it ("Brand tiles"). Written by
// scripts/gen_crypto_marks.py; packages/core/crypto-marks/ holds the sources
// and the README that records where each came from.
//
// Every mark is a trademark of its owner, used only to name the coin it refers
// to, on a tile that picks exactly that coin, reproduced unmodified apart from
// its colour, with no claim of endorsement by or affiliation with any of them.

import type { TileMark } from "./picker.ts";
"""

# Ethereum's own #3c3c3d is the grey of a resting tile on the dark theme, so a
# lit Ether tile would look unlit. It takes the blue of the Ether coin in
# cryptocurrency-icons, the colour wallets and exchanges show it in.
MARKS = MarkSet(ROOT / "packages" / "core" / "crypto-marks", tile_colour={"ethereum": ("#627eea", None)})

if SRC is None or not SRC.is_dir():
    raise SystemExit("pass the icons folder of simple-icons@16: python scripts/gen_crypto_marks.py <path>")

data = simple_data(SRC)
entries = {m[0]: simple(*m, SRC, data, MARKS) for m in SIMPLE}
entries.update({m[0]: local(*m, MARKS) for m in LOCAL})
ids = write(OUT, HEAD, entries, "CRYPTO_MARKS", "CryptoMarkId")
print("%s: %d marks (%d from Simple Icons, %d from crypto-marks/)" % (OUT.name, len(ids), len(SIMPLE), len(LOCAL)))
