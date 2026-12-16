"""Sentence-embedding features for the SVM classifiers (report §8.4).

`SentenceEmbedder` turns complaint texts into 384-number vectors with a pre-trained multilingual
sentence model, then the SVM classifies those vectors. Only the model name and revision are saved
with a trained classifier; the model itself is loaded from the Hugging Face cache when first needed.
"""
import os

import numpy as np
from sklearn.base import BaseEstimator, TransformerMixin

MODEL = "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2"
REVISION = "e8f8c211226b894fcb81acc59f3b34ba3efd5f42"

_models, _vectors = {}, {}


class SentenceEmbedder(BaseEstimator, TransformerMixin):
    def __init__(self, model=MODEL, revision=REVISION):
        self.model, self.revision = model, revision

    def fit(self, X, y=None):
        return self

    def transform(self, X):
        key = (self.model, self.revision)
        cache = _vectors.setdefault(key, {})
        missing = [t for t in dict.fromkeys(X) if t not in cache]
        if missing:
            if key not in _models:
                os.environ.setdefault("HF_HUB_DISABLE_PROGRESS_BARS", "1")
                from sentence_transformers import SentenceTransformer
                from transformers.utils import logging
                logging.set_verbosity_error()
                logging.disable_progress_bar()
                _models[key] = SentenceTransformer(self.model, revision=self.revision, device="cpu")
            for text, vec in zip(missing, _models[key].encode(missing, normalize_embeddings=True, batch_size=32)):
                cache[text] = vec
        return np.vstack([cache[t] for t in X])
