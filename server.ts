import express, { Request, Response, NextFunction } from "express";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const ALLOWED_INK_COLORS = {
  black: "#000000",
  green: "#15803D",
  blue: "#1D4ED8",
  violet: "#6D28D9",
  white: "#FFFFFF",
  red: "#DC2626",
} as const;

type InkColorKey = keyof typeof ALLOWED_INK_COLORS;
type OrderStatus = "pending" | "approved" | "in_production" | "dispatched" | "rejected";

const VALID_ORDER_STATUSES: OrderStatus[] = [
  "pending",
  "approved",
  "in_production",
  "dispatched",
  "rejected",
];

const DIGITAL_PACK_PRICE_INR = 299;
const STAMP_SIZE_PRICES: Record<string, number> = {
  "3x1-pen": 299,
  "4x1.5-pocket": 249,
  "5x2-office": 349,
  "2x5-vertical": 349,
  "3x3-square": 399,
  "3x3-round": 349,
  "4x4-round": 449,
  "4.5x3-oval": 449,
};

function computeStampPriceInr(stampSizeId?: string, widthCm = 3, heightCm = 1): number {
  if (stampSizeId && stampSizeId in STAMP_SIZE_PRICES) {
    return STAMP_SIZE_PRICES[stampSizeId];
  }
  const safeW = Math.min(12, Math.max(1, Number(widthCm) || 3));
  const safeH = Math.min(12, Math.max(0.8, Number(heightCm) || 1));
  const area = Math.max(2, safeW * safeH);
  return Math.max(249, Math.round((180 + area * 20) / 10) * 10 - 1);
}

function normalizeInkColorId(input?: string): InkColorKey {
  const val = (input || "").toLowerCase().trim();
  if (val in ALLOWED_INK_COLORS) return val as InkColorKey;
  if (val === "voilate" || val === "purple") return "violet";
  return "black";
}

function normalizeDigits(phone: string): string {
  return String(phone || "").replace(/\D/g, "");
}

// Persistent server-side store inside a hidden dot-directory blocked from Vite/static access
const STORE_DIR = path.resolve(process.cwd(), ".signlogo-store");
const ORDERS_FILE = path.join(STORE_DIR, "orders.json");
const ADMIN_AUTH_FILE = path.join(STORE_DIR, "admin-auth.json");

function ensureStoreDir() {
  if (!fs.existsSync(STORE_DIR)) {
    fs.mkdirSync(STORE_DIR, { recursive: true, mode: 0o700 });
  }
}

function atomicWriteJson(targetPath: string, data: unknown) {
  ensureStoreDir();
  const tmpPath = `${targetPath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), { encoding: "utf8", mode: 0o600 });
  fs.renameSync(tmpPath, targetPath);
}

interface StoredAdminAuth {
  salt: string;
  hash: string;
  createdAt: string;
}

function loadAdminAuth(): StoredAdminAuth | null {
  try {
    if (!fs.existsSync(ADMIN_AUTH_FILE)) return null;
    const raw = fs.readFileSync(ADMIN_AUTH_FILE, "utf8");
    const parsed = JSON.parse(raw);
    if (typeof parsed?.salt === "string" && typeof parsed?.hash === "string") {
      return parsed as StoredAdminAuth;
    }
    return null;
  } catch {
    return null;
  }
}

function loadOrders(): any[] {
  try {
    if (!fs.existsSync(ORDERS_FILE)) return [];
    const raw = fs.readFileSync(ORDERS_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveOrders(orders: any[]) {
  atomicWriteJson(ORDERS_FILE, orders);
}

function getEnvAdminPassword(): string {
  const val = (process.env.ADMIN_PASSWORD || "").trim();
  if (!val || val === "MY_ADMIN_PASSWORD") return "";
  return val;
}

// In-memory HMAC signing secret (falls back cleanly when SESSION_SECRET isn't set)
const SESSION_SIGNING_KEY: Buffer = process.env.SESSION_SECRET?.trim()
  ? crypto.createHash("sha256").update(process.env.SESSION_SECRET.trim()).digest()
  : crypto.randomBytes(32);

const TOKEN_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

function issueAdminToken(): { token: string; expiresAt: number } {
  const now = Date.now();
  const expiresAt = now + TOKEN_TTL_MS;
  const payload = {
    sub: "signlogo-admin",
    iat: now,
    exp: expiresAt,
    jti: crypto.randomBytes(8).toString("hex"),
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", SESSION_SIGNING_KEY).update(payloadB64).digest("base64url");
  return { token: `${payloadB64}.${sig}`, expiresAt };
}

function verifyAdminToken(token?: string): boolean {
  if (!token || typeof token !== "string") return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payloadB64, providedSig] = parts;
  if (!payloadB64 || !providedSig) return false;

  const expectedSig = crypto
    .createHmac("sha256", SESSION_SIGNING_KEY)
    .update(payloadB64)
    .digest("base64url");

  const bufA = Buffer.from(providedSig, "utf8");
  const bufB = Buffer.from(expectedSig, "utf8");
  if (bufA.length !== bufB.length || !crypto.timingSafeEqual(bufA, bufB)) {
    return false;
  }

  try {
    const payload = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8"));
    return payload?.sub === "signlogo-admin" && typeof payload?.exp === "number" && payload.exp > Date.now();
  } catch {
    return false;
  }
}

function timingSafeCompareStrings(a: string, b: string): boolean {
  const digestA = crypto.createHash("sha256").update(a, "utf8").digest();
  const digestB = crypto.createHash("sha256").update(b, "utf8").digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

// Simple in-memory login rate limiter per client IP
const loginFailures = new Map<string, { count: number; resetAt: number }>();
const MAX_LOGIN_FAILURES = 6;
const LOCKOUT_WINDOW_MS = 10 * 60 * 1000;

function getClientIp(req: Request): string {
  const fwd = req.headers["x-forwarded-for"];
  if (typeof fwd === "string" && fwd.trim()) {
    return fwd.split(",")[0].trim();
  }
  return req.socket.remoteAddress || "unknown";
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (!verifyAdminToken(token)) {
    return res.status(401).json({ error: "Admin authentication required." });
  }
  next();
}

async function startServer() {
  ensureStoreDir();

  const app = express();
  const PORT = 3000;

  app.set("trust proxy", 1);
  app.use(express.json({ limit: "512kb" }));

  // Defense-in-depth: block any direct HTTP request targeting store/server/env files
  app.use(["/data", "/.signlogo-store", "/server.ts", "/.env", "/.env.example"], (_req, res) => {
    res.status(403).json({ error: "Forbidden" });
  });

  const getGeminiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return null;
    }
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  };

  // Health check
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", service: "SignLogo Studio (signlogo.in)" });
  });

  // Public checkout configuration (no private secrets)
  app.get("/api/config/checkout", (_req, res) => {
    res.json({
      upiId: (process.env.SIGNLOGO_UPI_ID || "signlogo@upi").trim(),
      businessName: "SignLogo (www.signlogo.in)",
      whatsappNumber: normalizeDigits(process.env.SIGNLOGO_WHATSAPP || ""),
    });
  });

  // =========================================================================
  // ADMIN AUTHENTICATION ROUTES
  // =========================================================================
  app.get("/api/admin/status", (req, res) => {
    const envPw = getEnvAdminPassword();
    const saved = loadAdminAuth();
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";

    res.json({
      configured: Boolean(envPw || saved),
      mode: envPw ? "env-configured" : saved ? "claimed" : "setup-required",
      authenticated: verifyAdminToken(token),
    });
  });

  app.post("/api/admin/setup", (req, res) => {
    const envPw = getEnvAdminPassword();
    if (envPw || loadAdminAuth()) {
      return res.status(409).json({
        error: "Admin password is already configured. Please log in instead.",
      });
    }

    const password = typeof req.body?.password === "string" ? req.body.password : "";
    if (password.length < 8 || password.length > 128) {
      return res.status(400).json({
        error: "Admin password must be between 8 and 128 characters.",
      });
    }

    const salt = crypto.randomBytes(16).toString("hex");
    const hash = crypto.scryptSync(password, salt, 64).toString("hex");
    atomicWriteJson(ADMIN_AUTH_FILE, {
      salt,
      hash,
      createdAt: new Date().toISOString(),
    });

    const { token, expiresAt } = issueAdminToken();
    res.status(201).json({ token, expiresAt, mode: "claimed" });
  });

  app.post("/api/admin/login", (req, res) => {
    const ip = getClientIp(req);
    const now = Date.now();
    const failureRecord = loginFailures.get(ip);

    if (failureRecord && failureRecord.resetAt > now && failureRecord.count >= MAX_LOGIN_FAILURES) {
      const retryMins = Math.ceil((failureRecord.resetAt - now) / 60000);
      return res.status(429).json({
        error: `Too many failed login attempts. Try again in ${retryMins} minute(s).`,
      });
    }

    const password = typeof req.body?.password === "string" ? req.body.password : "";
    if (!password) {
      return res.status(400).json({ error: "Please enter the admin password." });
    }

    const envPw = getEnvAdminPassword();
    const saved = loadAdminAuth();

    if (!envPw && !saved) {
      return res.status(409).json({
        error: "Admin password is not configured yet. Complete first-time setup first.",
      });
    }

    let valid = false;
    if (envPw) {
      valid = timingSafeCompareStrings(password, envPw);
    } else if (saved) {
      const derived = crypto.scryptSync(password, saved.salt, 64);
      const expected = Buffer.from(saved.hash, "hex");
      valid = derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
    }

    if (!valid) {
      const current =
        failureRecord && failureRecord.resetAt > now
          ? failureRecord
          : { count: 0, resetAt: now + LOCKOUT_WINDOW_MS };
      current.count += 1;
      loginFailures.set(ip, current);
      return res.status(401).json({ error: "Invalid admin password." });
    }

    loginFailures.delete(ip);
    const { token, expiresAt } = issueAdminToken();
    res.json({ token, expiresAt });
  });

  // =========================================================================
  // ORDER SUBMISSION & VERIFICATION ROUTES
  // =========================================================================
  app.post("/api/orders", (req, res) => {
    try {
      const body = req.body || {};
      const logo = body.logo;
      if (!logo || typeof logo !== "object" || typeof logo.companyName !== "string") {
        return res.status(400).json({ error: "Valid stamp design artwork is required." });
      }

      const orderType = body.orderType === "digital-files" ? "digital-files" : "physical-stamp";
      const quantity =
        orderType === "digital-files"
          ? 1
          : Math.min(50, Math.max(1, Math.floor(Number(body.quantity) || 1)));

      const paymentMethod =
        orderType === "digital-files"
          ? "upi-prepaid"
          : body.paymentMethod === "cod"
          ? "cod"
          : "upi-prepaid";

      const customerName = String(body.customerName || "").trim().slice(0, 80);
      const phone = String(body.phone || "").trim().slice(0, 24);
      const address = String(body.address || "").trim().slice(0, 240);
      const pincode = String(body.pincode || "").trim().slice(0, 12);
      const utrNumber = String(body.utrNumber || "")
        .trim()
        .replace(/[^a-zA-Z0-9_-]/g, "")
        .slice(0, 40);

      if (!customerName || normalizeDigits(phone).length < 7) {
        return res.status(400).json({
          error: "Please enter your full name and a valid mobile/WhatsApp number.",
        });
      }

      if (orderType === "physical-stamp" && (!address || pincode.length < 4)) {
        return res.status(400).json({
          error: "Please enter your delivery address and PIN code.",
        });
      }

      if (paymentMethod === "upi-prepaid" && utrNumber.length < 6) {
        return res.status(400).json({
          error: "Please enter your UPI Transaction ID / UTR reference (min 6 characters) for verification.",
        });
      }

      const clampOffset = (val: unknown) => {
        const n = Number(val);
        if (!Number.isFinite(n)) return 0;
        return Math.max(-600, Math.min(600, Math.round(n * 10) / 10));
      };
      const clampScale = (val: unknown) => {
        const n = Number(val);
        if (!Number.isFinite(n) || n <= 0) return 1;
        return Math.max(0.35, Math.min(2.5, Math.round(n * 100) / 100));
      };

      const sanitizedInk = normalizeInkColorId(logo.inkColorId || logo.primaryColor);
      const sanitizedLogo = {
        ...logo,
        id: String(logo.id || `stamp-${Date.now()}`).slice(0, 80),
        companyName: String(logo.companyName).slice(0, 64),
        slogan: String(logo.slogan || "").slice(0, 80),
        footerText: logo.footerText ? String(logo.footerText).slice(0, 64) : undefined,
        inkColorId: sanitizedInk,
        primaryColor: ALLOWED_INK_COLORS[sanitizedInk],
        backgroundColor: sanitizedInk === "white" ? "#111827" : "#FFFFFF",
        widthCm: Math.min(15, Math.max(1, Number(logo.widthCm) || 3)),
        heightCm: Math.min(15, Math.max(0.8, Number(logo.heightCm) || 1)),
        iconOffsetX: clampOffset(logo.iconOffsetX),
        iconOffsetY: clampOffset(logo.iconOffsetY),
        textOffsetX: clampOffset(logo.textOffsetX),
        textOffsetY: clampOffset(logo.textOffsetY),
        iconScale: clampScale(logo.iconScale),
        textScale: clampScale(logo.textScale),
      };

      const unitPrice = computeStampPriceInr(
        sanitizedLogo.stampSizeId,
        sanitizedLogo.widthCm,
        sanitizedLogo.heightCm
      );
      const serverTotalInr =
        orderType === "physical-stamp" ? unitPrice * quantity : DIGITAL_PACK_PRICE_INR;

      const orders = loadOrders();
      let orderId = `SL-${crypto.randomInt(100000, 999999)}`;
      while (orders.some((o) => o.orderId === orderId)) {
        orderId = `SL-${crypto.randomInt(100000, 999999)}`;
      }

      const nowIso = new Date().toISOString();
      const newOrder = {
        orderId,
        logo: sanitizedLogo,
        orderType,
        quantity,
        totalInr: serverTotalInr,
        paymentMethod,
        utrNumber: paymentMethod === "upi-prepaid" ? utrNumber : undefined,
        // CRITICAL: Never unlock clean 4K/SVG on submission. Owner must approve in Admin Panel.
        status: "pending" as OrderStatus,
        filesUnlocked: false,
        customerName,
        phone,
        address,
        pincode,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      orders.unshift(newOrder);
      saveOrders(orders);

      res.status(201).json({ order: newOrder });
    } catch (err: any) {
      console.error("Create Order Error:", err);
      res.status(500).json({ error: "Failed to save order. Please try again." });
    }
  });

  // Public customer order verification & status lookup (requires matching Order ID + Phone trailing digits)
  app.get("/api/orders/lookup", (req, res) => {
    const orderIdQuery = String(req.query.orderId || "").trim().toUpperCase();
    const phoneQueryDigits = normalizeDigits(String(req.query.phone || ""));

    if (!orderIdQuery || phoneQueryDigits.length < 6) {
      return res.status(400).json({
        error: "Enter both your Order ID (e.g. SL-123456) and at least the last 6 digits of your phone number.",
      });
    }

    const orders = loadOrders();
    const match = orders.find((o) => {
      if (String(o.orderId || "").toUpperCase() !== orderIdQuery) return false;
      const storedDigits = normalizeDigits(o.phone || "");
      return (
        storedDigits.endsWith(phoneQueryDigits) ||
        phoneQueryDigits.endsWith(storedDigits)
      );
    });

    if (!match) {
      return res.status(404).json({
        error: "No matching order found. Please check your Order ID and phone number.",
      });
    }

    res.json({ order: match });
  });

  // =========================================================================
  // PROTECTED ADMIN ORDER MANAGEMENT ROUTES
  // =========================================================================
  app.get("/api/admin/orders", requireAdmin, (req, res) => {
    const statusFilter = String(req.query.status || "all").toLowerCase();
    const orders = loadOrders();

    const counts = {
      all: orders.length,
      pending: 0,
      approved: 0,
      in_production: 0,
      dispatched: 0,
      rejected: 0,
    };

    for (const o of orders) {
      const s = o.status as OrderStatus;
      if (s in counts) {
        counts[s] += 1;
      }
    }

    const filtered =
      statusFilter === "all"
        ? orders
        : orders.filter((o) => String(o.status).toLowerCase() === statusFilter);

    res.json({ orders: filtered, counts });
  });

  app.patch("/api/admin/orders/:orderId", requireAdmin, (req, res) => {
    const targetId = String(req.params.orderId || "").trim().toUpperCase();
    const orders = loadOrders();
    const idx = orders.findIndex((o) => String(o.orderId || "").toUpperCase() === targetId);

    if (idx === -1) {
      return res.status(404).json({ error: "Order not found." });
    }

    const current = orders[idx];
    const requestedStatus = req.body?.status;
    let nextStatus: OrderStatus = current.status;

    if (requestedStatus !== undefined) {
      if (!VALID_ORDER_STATUSES.includes(requestedStatus)) {
        return res.status(400).json({ error: "Invalid order status value." });
      }
      nextStatus = requestedStatus;
    }

    let nextFilesUnlocked = Boolean(current.filesUnlocked);
    if (typeof req.body?.filesUnlocked === "boolean") {
      nextFilesUnlocked = req.body.filesUnlocked;
    } else if (nextStatus === "rejected" || nextStatus === "pending") {
      nextFilesUnlocked = false;
    } else if (
      nextStatus === "approved" ||
      nextStatus === "in_production" ||
      nextStatus === "dispatched"
    ) {
      // Unlock original files automatically upon approval for prepaid & digital orders (or keep admin-controlled for COD)
      if (current.paymentMethod === "upi-prepaid" || current.orderType === "digital-files") {
        nextFilesUnlocked = true;
      }
    }

    const adminNote =
      typeof req.body?.adminNote === "string"
        ? req.body.adminNote.trim().slice(0, 240)
        : current.adminNote;

    const updated = {
      ...current,
      status: nextStatus,
      filesUnlocked: nextFilesUnlocked,
      adminNote,
      updatedAt: new Date().toISOString(),
    };

    orders[idx] = updated;
    saveOrders(orders);

    res.json({ order: updated });
  });

  app.delete("/api/admin/orders/:orderId", requireAdmin, (req, res) => {
    const targetId = String(req.params.orderId || "").trim().toUpperCase();
    const orders = loadOrders();
    const nextOrders = orders.filter((o) => String(o.orderId || "").toUpperCase() !== targetId);

    if (nextOrders.length === orders.length) {
      return res.status(404).json({ error: "Order not found." });
    }

    saveOrders(nextOrders);
    res.json({ deleted: true, orderId: targetId });
  });

  // =========================================================================
  // AI FLASH STAMP & TAGLINE GENERATORS
  // =========================================================================
  app.post("/api/ai/generate-logo-ideas", async (req, res) => {
    try {
      const {
        companyName = "SignLogo",
        industry = "office",
        preferredInk = "black",
        stampSizeLabel = "3 × 1 cm Pen Stamp",
        widthCm = 3,
        heightCm = 1,
        stampShape = "rect",
        sloganHint = "",
      } = req.body;

      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error:
            "GEMINI_API_KEY is not configured in Settings > Secrets. You can still design and customize all flat flash stamps directly in the studio.",
        });
      }

      const normalizedPreferredInk = normalizeInkColorId(preferredInk);

      const prompt = `You are designing custom flash-stamp-ready flat logos for SignLogo (www.signlogo.in).

CRITICAL FLASH STAMP MACHINE CONSTRAINTS:
1. A flash stamp machine exposes ONLY the selected solid artwork/text area and prints in ONE SINGLE INK COLOR.
2. STRICTLY NO shading, NO gradients, NO 3D effects, NO drop shadows, NO halftones, NO multi-color combinations.
3. ALLOWED INK COLORS ONLY (pick 1 single color per concept from this exact list):
   - "black"
   - "green"
   - "blue"
   - "violet"
   - "white" (for dark packaging/kraft surfaces)
   - "red"
   Prefer "${normalizedPreferredInk}" for at least 2 concepts and vary across the remaining allowed colors for the others.
4. Target physical stamp dimensions: ${widthCm} × ${heightCm} cm (${stampSizeLabel}), shape: ${stampShape}.
   - If the stamp is slim like 3×1 cm pen stamp, favor "horizontal" or "text-only" layout with concise slogan text.
   - If square or round (3×3 cm, 4×4 cm), favor "vertical" or "badge" layout with a clear border frame.
5. Allowed iconName values ONLY:
   "None", "Stamp", "Briefcase", "Building2", "FileCheck2", "CheckCircle2", "Shield", "ShieldCheck", "Award", "Stethoscope", "HeartPulse", "Pill", "FlaskConical", "Heart", "Scale", "Landmark", "ScrollText", "Calculator", "BadgeCheck", "Receipt", "ShoppingBag", "Store", "ShoppingCart", "Tag", "Coffee", "Croissant", "Utensils", "ChefHat", "GraduationCap", "BookOpen", "Pencil", "Home", "Compass", "Ruler", "Truck", "Package", "Box", "Globe", "Scissors", "Shirt", "Sparkles", "Crown", "Gem", "Diamond", "Star", "Wrench", "Car", "Cog", "Hammer", "Dumbbell", "Trophy", "Flame", "Camera", "Aperture", "Film", "PenTool", "Cpu", "Code", "Wifi", "Zap", "Leaf", "Sprout", "Trees", "Sun", "Feather", "Hexagon"
6. Allowed fontFamily values ONLY:
   "Plus Jakarta Sans", "Montserrat", "Outfit", "Poppins", "Playfair Display", "Cinzel", "Syne", "Pacifico"
7. Allowed layout values ONLY: "horizontal", "vertical", "badge", "text-only"
8. Allowed borderStyle values ONLY: "none", "single", "double", "dashed"

Brand / Stamp Title: "${companyName}"
Industry / Category: "${industry}"
Extra line / context: "${sloganHint || "Clean official stamp impression"}"

Generate 4 distinct, crisp single-color flat flash stamp concepts.`;

      const interaction = await ai.interactions.create({
        model: "gemini-4-hydrogen",
        input: prompt,
        system_instruction:
          "Return strictly valid JSON matching the schema. Every concept must be 100% flat single-color vector stamp artwork with zero shading and zero 3D effects.",
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              ideas: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    title: { type: "string" },
                    slogan: { type: "string" },
                    iconName: { type: "string" },
                    inkColorId: { type: "string" },
                    fontFamily: { type: "string" },
                    layout: { type: "string" },
                    borderStyle: { type: "string" },
                    conceptReasoning: { type: "string" },
                  },
                  required: [
                    "title",
                    "slogan",
                    "iconName",
                    "inkColorId",
                    "fontFamily",
                    "layout",
                    "borderStyle",
                    "conceptReasoning",
                  ],
                },
              },
            },
            required: ["ideas"],
          },
        },
      });

      const rawText = interaction.output_text?.trim() || "{}";
      const parsed = JSON.parse(rawText);

      const sanitizedIdeas = (Array.isArray(parsed.ideas) ? parsed.ideas : []).map((idea: any) => {
        const inkId = normalizeInkColorId(idea.inkColorId || normalizedPreferredInk);
        const primaryHex = ALLOWED_INK_COLORS[inkId];
        return {
          title: String(idea.title || companyName).slice(0, 48),
          slogan: String(idea.slogan || "").slice(0, 48),
          iconName: String(idea.iconName || "Stamp"),
          inkColorId: inkId,
          primaryColor: primaryHex,
          backgroundColor: inkId === "white" ? "#111827" : "#FFFFFF",
          fontFamily: String(idea.fontFamily || "Plus Jakarta Sans"),
          layout: ["horizontal", "vertical", "badge", "text-only"].includes(idea.layout)
            ? idea.layout
            : "horizontal",
          borderStyle: ["none", "single", "double", "dashed"].includes(idea.borderStyle)
            ? idea.borderStyle
            : "single",
          conceptReasoning: String(
            idea.conceptReasoning || "Single-color flat vector mark ready for flash stamp exposure."
          ),
        };
      });

      res.json({ status: "success", ideas: sanitizedIdeas });
    } catch (err: any) {
      console.error("SignLogo AI Generation Error:", err);
      res.status(500).json({ error: err.message || "Failed to generate flash stamp concepts" });
    }
  });

  app.post("/api/ai/generate-slogans", async (req, res) => {
    try {
      const { companyName = "SignLogo", industry = "office", keywords = "" } = req.body;
      const ai = getGeminiClient();

      if (!ai) {
        return res.status(503).json({
          error: "GEMINI_API_KEY is not configured in Settings > Secrets.",
        });
      }

      const interaction = await ai.interactions.create({
        model: "gemini-4-hydrogen",
        input: `Provide 6 concise, high-readability stamp taglines or second-line subtitles (2 to 4 words max each, suitable for a 3x1 cm or 5x2 cm rubber/flash stamp) for "${companyName}" in category "${industry}". Context: ${keywords}`,
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              slogans: {
                type: "array",
                items: { type: "string" },
              },
            },
            required: ["slogans"],
          },
        },
      });

      const parsed = JSON.parse(interaction.output_text?.trim() || "{}");
      res.json({ slogans: parsed.slogans || [] });
    } catch (err: any) {
      res.status(500).json({ error: err.message || "Failed to generate stamp taglines" });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`SignLogo (signlogo.in) server live on http://0.0.0.0:${PORT}`);
  });
}

startServer();
