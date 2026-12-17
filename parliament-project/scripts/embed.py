"""Embed training and test texts with a small sentence-embedding model (run from the terminal)."""
import os
os.environ["TOKENIZERS_PARALLELISM"] = "false"   # avoids a common macOS crash
os.environ["OMP_NUM_THREADS"] = "2"              # limits memory and CPU use

from pathlib import Path
import numpy as np
import pandas as pd
import torch
from sentence_transformers import SentenceTransformer

torch.set_num_threads(2)
PROCESSED = Path(__file__).resolve().parent.parent / "data" / "processed"

texts = pd.read_csv(PROCESSED / "embedding-texts.csv")["text"].fillna("").tolist()
model = SentenceTransformer("all-MiniLM-L6-v2", device="cpu")
emb = model.encode(texts, batch_size=64, show_progress_bar=True,
                   convert_to_numpy=True, normalize_embeddings=True)
np.save(PROCESSED / "embeddings-minilm.npy", emb.astype("float32"))
print("Saved", emb.shape)