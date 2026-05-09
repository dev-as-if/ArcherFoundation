# Certificate PDF assets (optional)

Place **PNG** images here (transparent backgrounds work best). If a file is missing, the generator falls back to simple vector decoration so the PDF still renders.

| Filename | Suggested use |
|----------|----------------|
| `watermark.png` | Optional full-page faint graphic at low opacity (or use text-only — see `CERT_WATERMARK_*` in `.env`) |
| `logo-institute.png` | Top-left institute seal / logo (your real institute artwork, not a placeholder from another brand) |
| `logo-iso.png` | ISO or quality seal (footer left); prefer **transparent** PNG, print resolution |
| `logo-accreditation.png` | Secondary accreditation mark; prefer **transparent** high-res PNG |
| `signature-stamp.png` | Combined stamp + digital signature (footer right); **transparent** PNG avoids a white box on the PDF |
| `border-frame.png` | **Full-page** decorative frame (landscape, ~A4 ratio), drawn behind all content |
| `border-top.png` | Optional **thin** strip along the top only (not a full-page frame) |
| `border-bottom.png` | Optional thin strip along the bottom only |

Override the folder with `CERTIFICATE_ASSETS_DIR` in `.env` (path relative to the **backend** working directory).

Branding text (institute name, addresses, legal lines) can be set via `CERT_*` variables — see `backend/.env.example`.
