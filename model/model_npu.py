from __future__ import annotations

import argparse
import hashlib
import json
from datetime import datetime, timezone
from importlib import metadata
from pathlib import Path
import sys
import time

import numpy as np

INPUT_SHAPE = (1, 5, 1, 128, 128)
STEP_SHAPE = (1, 5, 1, 128, 128)
OUTPUT_SHAPE = (1, 20, 1, 128, 128)


def require(condition, message):
    if not condition:
        raise ValueError(message)


def sha256(path: Path):
    h = hashlib.sha256()
    with path.open("rb") as f:
        for block in iter(lambda: f.read(1024 * 1024), b""):
            h.update(block)
    return h.hexdigest()


def input_array(path: Path) -> np.ndarray:
    require(path.is_file(), f"Missing input: {path}")
    obj = np.load(path, allow_pickle=False)
    if isinstance(obj, np.lib.npyio.NpzFile):
        try:
            require("x" in obj.files, "NPZ must contain 'x' array.")
            x = obj["x"]
        finally:
            obj.close()
    else:
        x = obj
    require(x.shape == INPUT_SHAPE, f"Expected {INPUT_SHAPE}; got {x.shape}.")
