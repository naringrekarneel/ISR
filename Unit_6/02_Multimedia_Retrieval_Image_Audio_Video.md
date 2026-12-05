# Unit VI • Topic 2: Multimedia Retrieval (Image, Audio & Video Basics)

## 1. Simple Explanation

### ELI5 (Intuitive Level)
Text search is easy because words like `"cat"` are already written down. But what if you want to search inside **millions of photos, songs, and videos** that have no written description?
- **Image Search:** Turn pixels into color palettes, edge shapes, or AI "concept fingerprints" (**CLIP** connects a photo of a dog directly to the word `"dog"`!).
- **Audio Search (like Shazam!):** Turn sound waves into a **time–frequency constellation map** of loud musical peaks so even 5 seconds in a noisy café matches the exact song!
- **Video Search:** Slice a video into scenes (**Shot Boundary Detection**), grab one thumbnail per scene (**Keyframes**), and index visuals + speech transcripts (**ASR**) together!

### Deeper Technical Level
**Multimedia Information Retrieval (MMIR)** indexes and retrieves non-textual media (**images, audio, video**) using either **metadata/text surrogates** (alt-text, tags, speech transcripts) or **Content-Based Retrieval** extracting low-level perceptual features and deep **cross-modal embeddings**.

---

## 2. The Core Challenge: The "Semantic Gap"

- **The Semantic Gap:** The huge divide between **low-level computable pixels/waveforms** (RGB pixel arrays, 44.1 kHz audio samples) and **high-level human meaning** (*"A child laughing at a birthday party"*).
- Two identical red circles might represent a **tomato**, a **sunset**, or a **stop sign** in raw RGB histogram space—solved today by **Deep CNNs / Vision Transformers (ViT)** and **Contrastive Language–Image Pre-training (CLIP)**.

---

## 3. Modality-by-Modality Techniques & Formulas

### A. Image Retrieval (CBIR & Cross-Modal)
1. **Low-Level Visual Descriptors (Classical CBIR):**
   - **Color:** Global/grid **Color Histograms** (HSV/RGB bins); compared via **Histogram Intersection**:
     $$\text{Sim}_{\text{hist}}(H_1, H_2) = \frac{\sum_{i=1}^{B} \min(H_1[i], H_2[i])}{\sum_{i=1}^{B} H_2[i]}$$
   - **Texture:** Gabor filters, Gray-Level Co-occurrence Matrix (**GLCM**).
   - **Shape & Local Keypoints:** Edge histograms, **SIFT / ORB** descriptors (invariant to scale & rotation—great for exact logo/landmark matching!).
2. **Deep & Cross-Modal Image Retrieval:**
   - **CNN / ViT Embeddings:** Extract high-level semantic vectors for Query-by-Example (reverse image search).
   - **CLIP (Contrastive Language–Image Pretraining):** Trains an Image Encoder and a Text Encoder jointly via contrastive loss so **text queries and images live in the exact same vector space** (zero-shot Text-to-Image search via cosine similarity!).

### B. Audio Retrieval
1. **Speech-to-Text (ASR + Text IR):** Transcribe spoken audio/podcasts with ASR (e.g., Whisper), then index transcripts with BM25/Dense search.
2. **Acoustic Feature Extraction:**
   - **Spectrogram (STFT):** Time vs. Frequency vs. Energy representation.
   - **MFCCs (Mel-Frequency Cepstral Coefficients):** Mimics human ear pitch perception; standard features for speaker/genre/speech retrieval.
3. **Audio Fingerprinting (Shazam Algorithm):**
   - Extract high-energy **spectrogram peaks** (`(freq1, freq2, delta_time)` pairs = **combinatorial hashes**).
   - Look up hashes in an inverted index and find a strong diagonal time-offset match—robust to background café noise and compression!

### C. Video Retrieval
Video combines **visual stream + audio stream + motion + subtitles**:
1. **Temporal Segmentation (Shot Boundary Detection):** Detect hard **cuts** (sharp frame histogram/embedding jump) vs. gradual **fades/dissolves**.
2. **Keyframe Extraction:** Pick 1–3 representative frames per shot (shrinks 100,000 frames down to ~200 keyframes for CBIR/CLIP indexing!).
3. **Multimodal Fusion:** Index **Keyframes (Vision)** + **ASR Speech** + **OCR on-screen text** + **Metadata**.

### Summary Comparison Table
| Modality | Classical Features | Modern Neural / Search Approach | Killer Application |
| :--- | :--- | :--- | :--- |
| **Image** | Color Histograms, GLCM, SIFT | ViT + **CLIP Cross-Modal Embeddings** | Reverse image & text-to-photo search |
| **Audio** | Spectrogram peaks, **MFCCs** | Audio Fingerprinting, Whisper ASR + CLAP | Shazam song ID, podcast moment search |
| **Video** | Shot cuts + Keyframes | Multimodal (CLIP frames + ASR + OCR) | YouTube scene/moment retrieval |

---

## 4. Step-by-Step Worked Examples

### Example 1: Color Histogram Intersection (CBIR)
Suppose images are encoded into **3 normalized color bins** `(Red, Green, Blue)` summing to `1.00`:
- **Query Image $Q$:** `[0.50, 0.30, 0.20]`
- **Database Image $I_1$:** `[0.45, 0.35, 0.20]`
- **Database Image $I_2$:** `[0.10, 0.10, 0.80]`

1. **Compute Intersection $\sum \min(Q[i], I_1[i])$:**
   $$\text{Sim}(Q, I_1) = \min(0.50, 0.45) + \min(0.30, 0.35) + \min(0.20, 0.20) = 0.45 + 0.30 + 0.20 = \mathbf{0.95}$$
2. **Compute Intersection $\sum \min(Q[i], I_2[i])$:**
   $$\text{Sim}(Q, I_2) = \min(0.50, 0.10) + \min(0.30, 0.10) + \min(0.20, 0.80) = 0.10 + 0.10 + 0.20 = \mathbf{0.40}$$
3. **Result:** **$I_1$ (`0.95`)** matches Query $Q$ far closer than $I_2$ (`0.40`).

---

## 5. Quick Revision Bullets
- **The Semantic Gap** separates low-level pixels/waveforms from high-level human concepts.
- **CBIR** extracts color histograms, texture (GLCM), and local keypoints (**SIFT**); **CLIP** aligns image and text vectors in one shared embedding space.
- **Audio Retrieval** uses **ASR transcripts** for spoken content, **MFCCs** for timbre/genre, and **spectrogram peak-pair hashing** for noise-robust fingerprinting (Shazam).
- **Video Retrieval** reduces massive video data via **Shot Boundary Detection $\to$ Keyframe Extraction**, fusing visual, ASR, and OCR signals.
- Because embeddings are dense vectors, multimedia search relies heavily on **Vector ANN indexes (HNSW / IVF-PQ)**.

---

## 6. Practice Questions & Complete Solutions

### Conceptual Questions & Answers

**Q1. What is the "Semantic Gap" in Content-Based Image Retrieval (CBIR), and how do models like CLIP bridge it?**
- **Answer:** The **Semantic Gap** is the disconnect between raw mathematical features (RGB histograms, edges) and human semantic meaning—for instance, a red ball and a red apple have nearly identical color histograms despite being unrelated concepts. **CLIP** bridges it by contrastively training a Vision Encoder and Text Encoder together on hundreds of millions of image–caption pairs, mapping both images and text descriptions into the **same semantic embedding space**.

**Q2. Why do Video Retrieval systems perform Shot Boundary Detection and Keyframe Extraction before indexing?**
- **Answer:** A 10-minute 30-fps video contains 18,000 largely redundant frames—running heavy deep models on every frame wastes compute and explodes storage. **Shot Boundary Detection** detects camera transitions, and **Keyframe Extraction** keeps just 1–3 representative frames per shot, cutting visual redundancy by >95% while preserving scene semantics.

**Q3. Why does Shazam-style audio fingerprinting hash *pairs* of spectrogram peaks `(freq1, freq2, Δt)` instead of storing raw audio waveforms?**
- **Answer:** Raw waveforms collapse completely under room echo, background noise, or speaker distortion. Strong local spectrogram **time–frequency peaks** survive noise remarkably well, and hashing `(f1, f2, Δt)` pairs creates compact invariant keys that look up cleanly in an inverted index in milliseconds.

---

### Practical / Problem-Solving Question & Solution

**Q4. In a CLIP Cross-Modal search system, the normalized text vector for `"sunset beach"` is $\vec{t} = (0.8, 0.6)$. Two candidate normalized image vectors are $\vec{v}_A = (0.6, 0.8)$ and $\vec{v}_B = (-0.6, 0.8)$.**
Compute **Cosine Similarity** for both images and explain which image retrieves for `"sunset beach"`.

**Step-by-Step Solution:**
*(Since all vectors are unit-normalized $\|\vec{t}\| = \|\vec{v}_A\| = \|\vec{v}_B\| = 1$, Cosine = Dot product!)*
- **Image A:** $\cos(\vec{t}, \vec{v}_A) = 0.8(0.6) + 0.6(0.8) = 0.48 + 0.48 = \mathbf{0.96}$
- **Image B:** $\cos(\vec{t}, \vec{v}_B) = 0.8(-0.6) + 0.6(0.8) = -0.48 + 0.48 = \mathbf{0.00}$
- **Result:** **Image A (`0.96`)** ranks at the top as a strong semantic match, while Image B (`0.00`) is orthogonal/unrelated.
