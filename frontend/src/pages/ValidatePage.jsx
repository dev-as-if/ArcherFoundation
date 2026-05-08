import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { GlobalWorkerOptions, getDocument } from "pdfjs-dist";
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import MainLayout from "../layouts/MainLayout";
import api from "../services/api";

GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export default function ValidatePage() {
  const [params] = useSearchParams();
  const certificateIdParam = params.get("certificateId");
  const [captcha, setCaptcha] = useState(null);
  const [loadingCaptcha, setLoadingCaptcha] = useState(true);
  const [checkingQr, setCheckingQr] = useState(false);
  const [result, setResult] = useState(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [previewError, setPreviewError] = useState("");
  const canvasRef = useRef(null);
  const [form, setForm] = useState({ registrationNumber: "", fullName: "", dob: "", captchaAnswer: "" });

  const loadCaptcha = useCallback(async () => {
    try {
      setLoadingCaptcha(true);
      const res = await api.get("/auth/captcha");
      setCaptcha(res.data.data);
      return true;
    } catch (error) {
      toast.error(typeof error === "string" ? error : "Could not load captcha. Check API connection.");
      setCaptcha(null);
      return false;
    } finally {
      setLoadingCaptcha(false);
    }
  }, []);

  const validateByQr = useCallback(
    async (certId) => {
      const id = certId?.trim();
      if (!id) return;
      try {
        setCheckingQr(true);
        const res = await api.get("/certificates/validate", { params: { certificateId: id } });
        setResult(res.data.data);
        toast.success("Certificate verified");
      } catch (error) {
        setResult(null);
        toast.error(typeof error === "string" ? error : "Invalid certificate");
      } finally {
        setCheckingQr(false);
      }
    },
    []
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      await loadCaptcha();
      if (!cancelled && certificateIdParam) {
        await validateByQr(certificateIdParam);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [certificateIdParam, loadCaptcha, validateByQr]);

  useEffect(() => {
    const certId = result?.certificateId;
    const canvas = canvasRef.current;
    if (!certId || !canvas) {
      setLoadingPreview(false);
      setPreviewError("");
      return;
    }

    let isCancelled = false;
    let pdfDocument = null;

    (async () => {
      try {
        setLoadingPreview(true);
        setPreviewError("");
        const response = await api.get(`/certificates/preview/${encodeURIComponent(certId)}`, { responseType: "blob" });
        if (isCancelled) return;
        const buffer = await response.data.arrayBuffer();
        const loadingTask = getDocument({ data: buffer });
        pdfDocument = await loadingTask.promise;
        if (isCancelled) return;
        const page = await pdfDocument.getPage(1);
        const viewport = page.getViewport({ scale: 1.5 });
        const context = canvas.getContext("2d");
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        await page.render({ canvasContext: context, viewport }).promise;
      } catch (_error) {
        if (!isCancelled) {
          setPreviewError("Certificate preview is not available right now.");
        }
      } finally {
        if (!isCancelled) setLoadingPreview(false);
      }
    })();

    return () => {
      isCancelled = true;
      pdfDocument?.destroy();
    };
  }, [result?.certificateId]);

  const submitManual = async () => {
    const token = captcha?.token;
    if (!token) {
      toast.error("Captcha not ready yet. Wait a moment and try again.");
      await loadCaptcha();
      return;
    }
    const answer = form.captchaAnswer?.trim();
    if (!answer) {
      toast.error("Enter the captcha answer.");
      return;
    }

    const reg = form.registrationNumber.trim();
    const name = form.fullName.trim();
    const dob = form.dob.trim();

    if (!reg && (!name || !dob)) {
      toast.error("Enter registration number, or full name and date of birth.");
      return;
    }

    try {
      const res = await api.post("/certificates/validate-manual", {
        registrationNumber: reg,
        fullName: name,
        dob,
        captchaToken: token,
        captchaAnswer: answer
      });
      setResult(res.data.data);
      toast.success("Certificate valid");
      await loadCaptcha();
      setForm((f) => ({ ...f, captchaAnswer: "" }));
    } catch (error) {
      setResult(null);
      toast.error(typeof error === "string" ? error : "Validation failed");
      await loadCaptcha();
    }
  };

  return (
    <MainLayout>
      <div className="max-w-3xl mx-auto p-6 space-y-4">
        {(checkingQr || loadingCaptcha) && (
          <p className="text-sm text-slate-400">{checkingQr ? "Checking certificate…" : "Loading…"}</p>
        )}
        <div className="glass p-6 rounded-xl space-y-3">
          <h2 className="text-2xl font-semibold">Certificate Validation</h2>
          <p className="text-sm text-slate-400">
            Scan QR or validate manually below. Solve the math captcha — results are verified securely on the server.
          </p>
          <input
            className="w-full p-2 rounded bg-slate-900 border border-white/10"
            placeholder="Registration Number"
            value={form.registrationNumber}
            onChange={(e) => setForm((v) => ({ ...v, registrationNumber: e.target.value }))}
          />
          <p className="text-center text-slate-300">OR</p>
          <input
            className="w-full p-2 rounded bg-slate-900 border border-white/10"
            placeholder="Full Name (exact as on certificate)"
            value={form.fullName}
            onChange={(e) => setForm((v) => ({ ...v, fullName: e.target.value }))}
          />
          <input
            type="date"
            className="w-full p-2 rounded bg-slate-900 border border-white/10 cursor-pointer"
            value={form.dob}
            onChange={(e) => setForm((v) => ({ ...v, dob: e.target.value }))}
            onFocus={(e) => e.currentTarget.showPicker?.()}
          />
          <label className="text-sm font-medium text-slate-300">Captcha</label>
          <p className="text-sm text-white">{loadingCaptcha ? "Loading captcha…" : captcha?.question ?? "—"}</p>
          <input
            className="w-full p-2 rounded bg-slate-900 border border-white/10"
            placeholder="Captcha answer"
            value={form.captchaAnswer}
            onChange={(e) => setForm((v) => ({ ...v, captchaAnswer: e.target.value }))}
          />
          <button
            type="button"
            disabled={loadingCaptcha || !captcha?.token}
            onClick={submitManual}
            className="bg-indigo-500 rounded px-4 py-2 disabled:opacity-40 disabled:pointer-events-none"
          >
            Validate
          </button>
        </div>

        {result && (
          <div className="glass p-6 rounded-xl space-y-4">
            <p className="text-emerald-400 font-semibold">Status: Valid</p>
            <p>{result.fullName}</p>
            <p>{result.registrationNumber}</p>
            <p>{result.courseName}</p>
            <p>Certificate ID: {result.certificateId}</p>
            <div className="rounded-lg bg-slate-950/40 border border-white/10 p-3 overflow-auto">
              {loadingPreview && <p className="text-sm text-slate-400">Loading certificate preview...</p>}
              {previewError && <p className="text-sm text-amber-300">{previewError}</p>}
              <canvas ref={canvasRef} className={loadingPreview || previewError ? "hidden" : "mx-auto rounded"} />
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
}
