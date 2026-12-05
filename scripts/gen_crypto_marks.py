"""Generate the coins' marks in packages/core/src/cryptoMarks.ts.

    npm pack simple-icons@16 somewhere and unpack it, then:
    python scripts/gen_crypto_marks.py <path to simple-icons/icons>

Every mark comes from Simple Icons, whose icons are CC0 unless the set names
another licence for one, which the generated comment then carries. Every mark
is a trademark of its owner, used only to name the coin it refers to, on a tile
that picks exactly that coin, reproduced unmodified apart from its colour, with
no claim of endorsement by or affiliation with any of them.

The machinery is in brand_marks.py, which needs the svgelements package (pip
install svgelements).
"""
import sys
from pathlib import Path

from brand_marks import MarkSet, simple, simple_data, write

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
    ("xrp", "xrp", "XRP"),
]

HEAD = """// The coins' marks, as markup for BrandMark, each with the colour its tile
// lights up in and the ink that holds on it ("Brand tiles"). Written by
// scripts/gen_crypto_marks.py; packages/core/crypto-marks/README.md records
// where they come from.
//
// Every mark is a trademark of its owner, used only to name the coin it refers
// to, on a tile that picks exactly that coin, reproduced unmodified apart from
// its colour, with no claim of endorsement by or affiliation with any of them.

import type { TileMark } from "./picker.ts";
"""

MARKS = MarkSet(ROOT / "packages" / "core" / "crypto-marks")

if SRC is None or not SRC.is_dir():
    raise SystemExit("pass the icons folder of simple-icons@16: python scripts/gen_crypto_marks.py <path>")

data = simple_data(SRC)
entries = {m[0]: simple(*m, SRC, data, MARKS) for m in SIMPLE}
ids = write(OUT, HEAD, entries, "CRYPTO_MARKS", "CryptoMarkId")
print("%s: %d marks from Simple Icons" % (OUT.name, len(ids)))
